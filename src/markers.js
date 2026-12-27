import { scheduleUrlSync } from './url.js';
import { savePrefs } from './prefs.js';
import { groupHasMyTeam, isMyTeam } from './myteam.js';
import { announce } from './ui.js';
import { MLB_TEAMS, TEAM_BY_ID } from './teams.js';
import { REGULAR_GAME_TYPES, state, dom, view } from './state.js';
import { formatDisplayDate, formatLocalFirstPitch, teamKey, teamLogoUrl, getTeamAccentColor, getLevelCode, html, raw, setHtml, clearHtml } from './utils.js';
import { cacheKey } from './api.js';
import { getLoadedSchedulesForEnabledLevels, getVisibleGamesForDate, isTeamSelected, isGameMatchingFilter, isPostponedOrCancelled, isLiveGame, isFinalGame, isRemoteInternationalCoords, detectDayPhase, isUnplacedGame } from './schedule.js';
import { updateFocusedTeamLegend } from './scrubber.js';
import { getEffectiveMarkerScale } from './map.js';
import { openDetailDrawer, closeDetailDrawer, renderDetailDrawerContent, renderGamesListContent, renderScheduleTableView, renderCalendarView } from './detail.js';
import { updateSidebarDailyStatuses } from './sidebar.js';

export function buildLogoImgHtml(teamId, abbr, sizeClass = 'marker-logo-img', { lazy = false, sportId = 1, logo = '' } = {}) {
  const label = abbr || 'TM';
  const resolvedLogo = logo || state.levelCache.get(cacheKey(state.season, sportId))?.teams?.[teamId]?.logo || '';
  const url = teamLogoUrl(teamId, sportId, resolvedLogo);
  if (!url) {
    return html`<span class="marker-logo-fallback">${label}</span>`;
  }
  // Broken images are swapped for the text fallback by a delegated listener (see installLogoFallback).
  return html`
    <img
      class="${sizeClass}"
      data-team-logo
      ${lazy ? raw('loading="lazy"') : ''}
      src="${url}"
      alt="${label}"
    /><span class="marker-logo-fallback" style="display:none;">${label}</span>
  `;
}

export function formatVenueCityLine(venue) {
  if (!venue) return '';
  const locParts = [
    venue.city,
    venue.state,
    venue.country && venue.country !== 'USA' ? venue.country : ''
  ].filter(Boolean);
  const cityStr = locParts.join(', ');
  if (venue.name && cityStr) return `${venue.name} · ${cityStr}`;
  return venue.name || cityStr || '';
}

// Pin-spreading strength by zoom. Anchors match the old stepped values (z<=4, z5-6, z>=7),
// blended linearly in between so fractional zoom changes layout gradually.
const DEOVERLAP_STOPS = [
  [4, { boxScale: 0.28, pad: 2, maxDisp: 20 }],
  [5, { boxScale: 0.56, pad: 4, maxDisp: 44 }],
  [6, { boxScale: 0.56, pad: 4, maxDisp: 44 }],
  [7, { boxScale: 1.0, pad: 6, maxDisp: 120 }]
];

export function deoverlapParamsForZoom(zoom) {
  const first = DEOVERLAP_STOPS[0];
  const last = DEOVERLAP_STOPS[DEOVERLAP_STOPS.length - 1];
  if (!Number.isFinite(zoom) || zoom <= first[0]) return { ...first[1] };
  if (zoom >= last[0]) return { ...last[1] };
  for (let i = 1; i < DEOVERLAP_STOPS.length; i++) {
    const [z1, b] = DEOVERLAP_STOPS[i];
    if (zoom <= z1) {
      const [z0, a] = DEOVERLAP_STOPS[i - 1];
      const t = (zoom - z0) / (z1 - z0);
      const mix = k => a[k] + (b[k] - a[k]) * t;
      return { boxScale: mix('boxScale'), pad: mix('pad'), maxDisp: mix('maxDisp') };
    }
  }
  return { ...last[1] };
}

export function computeDeoverlappedPositions(items) {
  if (!view.map || items.length === 0) return [];

  const zoom = view.map.getZoom();

  // Scale separation & displacement cap by zoom level:
  // - Far zoom (<= 4): allow natural city overlap; only nudge coincident parks into a tight stack
  // - Mid zoom (5-6): moderate fan-out capped tightly to land
  // - Close zoom (>= 7): full separation for dense metro / Spring Training clusters
  // Interpolated so fractional (smooth) zoom doesn't make the layout jump at z4/z6 boundaries
  const { boxScale, pad, maxDisp } = deoverlapParamsForZoom(zoom);
  const leaderThreshold = 2;

  const scale = getEffectiveMarkerScale();
  let maxDim = 24;
  const nodes = items.map((item, idx) => {
    const origin = view.map.latLngToLayerPoint([item.lat, item.lng]);
    const w = item.w * boxScale * scale;
    const h = item.h * boxScale * scale;
    if (w > maxDim) maxDim = w;
    if (h > maxDim) maxDim = h;
    return {
      idx,
      ox: origin.x,
      oy: origin.y,
      x: origin.x,
      y: origin.y,
      w,
      h
    };
  });

  const resolvePair = (a, b, i, j) => {
    const minDx = (a.w + b.w) * 0.5 + pad;
    const minDy = (a.h + b.h) * 0.5 + pad;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx < minDx && absDy < minDy) {
      const overlapX = minDx - absDx;
      const overlapY = minDy - absDy;

      let pushX = 0;
      let pushY = 0;

      if (absDx < 0.01 && absDy < 0.01) {
        // Coincident coordinates: deterministic compact stack offset
        const angle = (i * 2.39996) + (j * 1.15);
        pushX = Math.cos(angle) * minDx * 0.55;
        pushY = Math.sin(angle) * minDy * 0.55;
      } else if (overlapX < overlapY) {
        pushX = (dx >= 0 ? 1 : -1) * overlapX * 0.52;
      } else {
        pushY = (dy >= 0 ? 1 : -1) * overlapY * 0.52;
      }

      a.x -= pushX;
      a.y -= pushY;
      b.x += pushX;
      b.y += pushY;
    }
  };

  const ITERATIONS = zoom <= 4.5 ? 14 : (nodes.length > 60 ? 22 : 34);
  const useGrid = nodes.length > 32;
  const cellSize = Math.max(24, maxDim + pad + 4);

  for (let iter = 0; iter < ITERATIONS; iter++) {
    for (const n of nodes) {
      n.x += (n.ox - n.x) * 0.1;
      n.y += (n.oy - n.y) * 0.1;
    }

    if (useGrid) {
      const grid = new Map();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const cx = Math.floor(n.x / cellSize);
        const cy = Math.floor(n.y / cellSize);
        const key = `${cx},${cy}`;
        let bucket = grid.get(key);
        if (!bucket) {
          bucket = [];
          grid.set(key, bucket);
        }
        bucket.push(i);
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const cx = Math.floor(a.x / cellSize);
        const cy = Math.floor(a.y / cellSize);
        for (let ox = -1; ox <= 1; ox++) {
          for (let oy = -1; oy <= 1; oy++) {
            const bucket = grid.get(`${cx + ox},${cy + oy}`);
            if (!bucket) continue;
            for (const j of bucket) {
              if (j > i) resolvePair(a, nodes[j], i, j);
            }
          }
        }
      }
    } else {
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          resolvePair(a, nodes[j], i, j);
        }
      }
    }

    // Clamp max pixel displacement so markers never drift into the ocean
    for (const n of nodes) {
      const vx = n.x - n.ox;
      const vy = n.y - n.oy;
      const dist = Math.hypot(vx, vy);
      if (dist > maxDisp) {
        const ratio = maxDisp / dist;
        n.x = n.ox + vx * ratio;
        n.y = n.oy + vy * ratio;
      }
    }
  }

  return nodes.map(n => {
    const dist = Math.hypot(n.x - n.ox, n.y - n.oy);
    const displaced = dist > leaderThreshold;
    const latLng = displaced
      ? view.map.layerPointToLatLng(L.point(n.x, n.y))
      : L.latLng(items[n.idx].lat, items[n.idx].lng);
    return {
      lat: latLng.lat,
      lng: latLng.lng,
      showLeader: displaced
    };
  });
}

export function haversineMiles(lat1, lng1, lat2, lng2) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildRouteLatLngs(a, b) {
  const rawDLng = b.lng - a.lng;
  const unwrappedBLng = rawDLng > 180 ? b.lng - 360 : (rawDLng < -180 ? b.lng + 360 : b.lng);
  const dx = unwrappedBLng - a.lng;
  const dy = b.lat - a.lat;
  const dist = Math.hypot(dx, dy);

  if (dist < 0.25) {
    return [[[a.lat, a.lng], [b.lat, b.lng]]];
  }

  // Quadratic Bézier arc curving subtly to the right of travel so out-and-back legs never overlap
  const mx = (a.lng + unwrappedBLng) * 0.5;
  const my = (a.lat + b.lat) * 0.5;
  const height = Math.min(dist * 0.14, 7.5);
  const cx = mx + (-dy / dist) * height;
  const cy = Math.max(-85, Math.min(85, my + (dx / dist) * height));

  const STEPS = 16;
  const pts = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const inv = 1 - t;
    const lng = inv * inv * a.lng + 2 * inv * t * cx + t * t * unwrappedBLng;
    const lat = inv * inv * a.lat + 2 * inv * t * cy + t * t * b.lat;
    pts.push([lat, lng]);
  }

  const normalizeLng = lng => (lng > 180 ? lng - 360 : (lng < -180 ? lng + 360 : lng));
  const segments = [[]];

  for (let i = 0; i < pts.length; i++) {
    const [lat, lng] = pts[i];
    if (i > 0) {
      const [prevLat, prevLng] = pts[i - 1];
      const prevCross = prevLng > 180 ? 1 : (prevLng < -180 ? -1 : 0);
      const curCross = lng > 180 ? 1 : (lng < -180 ? -1 : 0);
      if (prevCross !== curCross) {
        const boundary = (prevCross === 1 || curCross === 1) ? 180 : -180;
        const frac = (boundary - prevLng) / (lng - prevLng);
        const crossLat = prevLat + frac * (lat - prevLat);
        segments[segments.length - 1].push([crossLat, boundary]);
        segments.push([[crossLat, -boundary]]);
      }
    }
    segments[segments.length - 1].push([lat, normalizeLng(lng)]);
  }

  return segments.filter(seg => seg.length >= 2);
}

export function renderFullSeasonSingleTeamRoute(teamKey) {
  const [spStr, idStr] = teamKey.split('_');
  const sportId = Number(spStr);
  const teamId = Number(idStr);
  const sched = state.levelCache.get(cacheKey(state.season, sportId));
  if (!sched || state.activeDates.length === 0) {
    dom.fullRouteMeta.classList.add('hidden');
    return;
  }

  const teamInfo = sched.teams?.[teamId] || TEAM_BY_ID.get(teamId);
  const color = getTeamAccentColor(teamId, teamInfo?.parentOrgId);
  const stops = [];

  for (const d of state.activeDates) {
    const games = sched.gamesByDate?.[d] || [];
    for (const g of games) {
      if (!state.includeFullCalendar && !REGULAR_GAME_TYPES.has(g.gt)) continue;
      if (isPostponedOrCancelled(g) || isUnplacedGame(g)) continue;
      if (g.away.id !== teamId && g.home.id !== teamId) continue;

      const last = stops[stops.length - 1];
      if (!last || String(last.venueId) !== String(g.venue.id)) {
        stops.push({
          date: d,
          venueId: g.venue.id,
          lat: g.venue.lat,
          lng: g.venue.lng
        });
      }
      break;
    }
  }

  if (stops.length < 2) {
    dom.fullRouteMeta.textContent = 'Not enough games to trace route';
    dom.fullRouteMeta.classList.remove('hidden');
    return;
  }

  const casingColor = (state.theme === 'dark' || state.mapStyle === 'satellite') ? '#09090b' : '#ffffff';

  let totalMiles = 0;
  for (let k = 0; k < stops.length - 1; k++) {
    const a = stops[k];
    const b = stops[k + 1];
    totalMiles += haversineMiles(a.lat, a.lng, b.lat, b.lng);
    const isCompleted = b.date <= state.selectedDate;

    for (const seg of buildRouteLatLngs(a, b)) {
      L.polyline(
        seg,
        {
          color: casingColor,
          weight: isCompleted ? 5.2 : 3.4,
          opacity: isCompleted ? 0.78 : 0.45,
          dashArray: isCompleted ? null : '5 6',
          lineCap: 'round',
          interactive: false
        }
      ).addTo(view.travelLayer);

      L.polyline(
        seg,
        {
          color,
          weight: isCompleted ? 3.0 : 1.9,
          opacity: isCompleted ? 0.95 : 0.6,
          dashArray: isCompleted ? null : '5 6',
          lineCap: 'round',
          interactive: false
        }
      ).addTo(view.travelLayer);
    }
  }

  for (let k = 0; k < stops.length; k++) {
    const stop = stops[k];
    const isCompleted = stop.date <= state.selectedDate;
    L.circleMarker([stop.lat, stop.lng], {
      radius: isCompleted ? 4 : 3,
      color: casingColor,
      weight: 1.5,
      opacity: isCompleted ? 0.9 : 0.55,
      fillColor: color,
      fillOpacity: isCompleted ? 0.95 : 0.6,
      interactive: false
    }).addTo(view.travelLayer);
  }

  const trips = stops.length - 1;
  const metaText = `${trips} ${trips === 1 ? 'trip' : 'trips'} · ~${Math.round(totalMiles).toLocaleString()} mi`;
  dom.fullRouteMeta.textContent = metaText;
  dom.fullRouteMeta.classList.remove('hidden');
  if (dom.statusTracingText && teamInfo?.name) {
    dom.statusTracingText.textContent = `Tracing: ${teamInfo.name} · ${metaText}`;
  }
}

export function renderTravelRoutes() {
  if (!view.travelLayer) return;
  view.travelLayer.clearLayers();

  if (state.fullSeasonRouteTeamKey) {
    if (!state.selectedDate || state.activeDates.length === 0) return;
    renderFullSeasonSingleTeamRoute(state.fullSeasonRouteTeamKey);
    return;
  }

  if (dom.fullRouteMeta) dom.fullRouteMeta.classList.add('hidden');
  if (!state.showTravelRoutes || !state.selectedDate || state.activeDates.length === 0) return;

  const endIdx = state.selectedDateIndex;
  const startIdx = Math.max(0, endIdx - 28);
  const schedules = getLoadedSchedulesForEnabledLevels();
  if (schedules.length === 0) return;

  // Collect chronological venue stops per active team up to selectedDate
  const teamTrails = new Map(); // `${sportId}_${teamId}` -> { color, stops: [{ lat, lng, venueId }] }

  for (let i = startIdx; i <= endIdx; i++) {
    const d = state.activeDates[i];
    for (const sched of schedules) {
      const games = sched.gamesByDate?.[d] || [];
      for (const g of games) {
        if (!state.includeFullCalendar && !REGULAR_GAME_TYPES.has(g.gt)) continue;
        if (isPostponedOrCancelled(g) || isUnplacedGame(g)) continue;

        for (const side of [g.away, g.home]) {
          if (!isTeamSelected(side.id, g.sp, side.parentOrgId)) continue;
          const key = `${g.sp}_${side.id}`;
          if (!teamTrails.has(key)) {
            teamTrails.set(key, {
              color: getTeamAccentColor(side.id, side.parentOrgId),
              stops: []
            });
          }
          const trail = teamTrails.get(key);
          const last = trail.stops[trail.stops.length - 1];
          // Record whenever the team travels to a different ballpark
          if (!last || String(last.venueId) !== String(g.venue.id)) {
            trail.stops.push({
              venueId: g.venue.id,
              lat: g.venue.lat,
              lng: g.venue.lng
            });
          }
        }
      }
    }
  }

  const activeTrailCount = Array.from(teamTrails.values()).filter(t => t.stops.length > 1).length;
  if (activeTrailCount === 0) return;

  // Keep paths subtle when many teams are shown, richer when focused on 1-8 teams
  const maxOpacity = activeTrailCount <= 4 ? 0.85 : (activeTrailCount <= 10 ? 0.58 : 0.32);
  const minOpacity = activeTrailCount <= 4 ? 0.25 : 0.12;
  const weight = activeTrailCount <= 6 ? 2.5 : 1.6;
  const casingColor = (state.theme === 'dark' || state.mapStyle === 'satellite') ? '#09090b' : '#ffffff';

  for (const trail of teamTrails.values()) {
    const recent = trail.stops.slice(-8); // Last 8 ballpark stops
    if (recent.length < 2) continue;

    const legCount = recent.length - 1;
    for (let k = 0; k < legCount; k++) {
      const a = recent[k];
      const b = recent[k + 1];
      const progress = (k + 1) / legCount; // 0..1 (newest leg = 1)
      const opacity = minOpacity + (maxOpacity - minOpacity) * progress;

      for (const seg of buildRouteLatLngs(a, b)) {
        if (activeTrailCount <= 8) {
          L.polyline(
            seg,
            {
              color: casingColor,
              weight: weight + 2,
              opacity: opacity * 0.7,
              dashArray: k === legCount - 1 ? null : '4 5',
              lineCap: 'round',
              interactive: false
            }
          ).addTo(view.travelLayer);
        }
        L.polyline(
          seg,
          {
            color: trail.color,
            weight,
            opacity,
            dashArray: k === legCount - 1 ? null : '4 5',
            lineCap: 'round',
            interactive: false
          }
        ).addTo(view.travelLayer);
      }

      // Faint breadcrumb dot at previous ballpark stops
      if (activeTrailCount <= 10) {
        L.circleMarker([a.lat, a.lng], {
          radius: 2.5,
          color: trail.color,
          weight: 1,
          opacity: opacity * 0.9,
          fillColor: trail.color,
          fillOpacity: opacity * 0.7,
          interactive: false
        }).addTo(view.travelLayer);
      }
    }
  }
}

export function renderCurrentDate() {
  if (!state.selectedDate) {
    state.currentRenderedVenues = [];
    state.currentUnplacedGames = [];
    state.lastRenderPayload = [];
    if (state.viewMode === 'map') {
      renderTravelRoutes();
      renderMapMarkers([], { animate: false });
    }
    closeDetailDrawer();
    if (dom.gamesListDrawer && !dom.gamesListDrawer.classList.contains('hidden')) {
      renderGamesListContent();
    }
    if (state.viewMode === 'table') {
      renderScheduleTableView();
    } else if (state.viewMode === 'calendar') {
      renderCalendarView();
    }
    dom.selectedDateLabel.textContent = state.loadingLevels.size > 0
      ? 'Loading schedule'
      : `No ${state.season} games found`;
    dom.gamesCountLabel.textContent = '0 games';
    dom.btnPrevDay.disabled = true;
    dom.btnNextDay.disabled = true;
    dom.phaseBadge.className = 'phase-tag hidden';
    dom.specialDayTag.classList.add('hidden');
    if (state.loadingLevels.size === 0) {
      dom.statusEmptyText.textContent = `No games available for the selected league in ${state.season}`;
      dom.btnJumpNextGame.classList.add('hidden');
      dom.statusEmpty.classList.remove('hidden');
    } else {
      dom.statusEmpty.classList.add('hidden');
    }
    updateOutOfViewChips();
    return;
  }

  const ymd = state.selectedDate;
  const allDayGames = getVisibleGamesForDate(ymd);

  // Sync scrubber UI
  dom.dateSlider.value = String(state.selectedDateIndex);
  dom.datePicker.value = ymd;
  dom.selectedDateLabel.textContent = formatDisplayDate(ymd);
  dom.btnPrevDay.disabled = state.selectedDateIndex <= 0;
  dom.btnNextDay.disabled = state.selectedDateIndex >= state.activeDates.length - 1;

  // Phase & special-day label (hide generic "Regular season" and avoid duplicate labels like All-Star Game)
  const phase = detectDayPhase(ymd, allDayGames);
  const special = state.specialDatesMap.get(ymd);
  const phaseDuplicatesSpecial = Boolean(
    special && phase.label && special.label.toLowerCase().includes(phase.label.toLowerCase())
  );
  if (phase.label === 'Regular season' || phaseDuplicatesSpecial) {
    dom.phaseBadge.className = 'phase-tag hidden';
  } else {
    dom.phaseBadge.textContent = phase.label;
    dom.phaseBadge.className = `phase-tag ${phase.className}`.trim();
  }

  if (special) {
    dom.specialDayTag.textContent = special.label;
    dom.specialDayTag.classList.remove('hidden');
  } else {
    dom.specialDayTag.classList.add('hidden');
  }

  // Filter games
  const allUnfiltered =
    state.selectedOrgs.size === MLB_TEAMS.length &&
    state.milbOverrides.size === 0;

  const matchedGames = [];
  const displayEntries = [];

  for (const game of allDayGames) {
    if (isGameMatchingFilter(game)) {
      matchedGames.push(game);
      displayEntries.push({ game, dimmed: false });
    } else if (state.dimUnselected && !state.fullSeasonRouteTeamKey) {
      displayEntries.push({ game, dimmed: true });
    }
  }

  // Quiet mono count readout
  const totalCount = allDayGames.length;
  const matchedCount = matchedGames.length;
  const ppdCount = allDayGames.filter(isPostponedOrCancelled).length;
  const levelNote = state.enabledLevels.size > 2
    ? ` · ${state.enabledLevels.size} leagues`
    : (state.enabledLevels.size === 2
      ? ` · ${Array.from(state.enabledLevels).map(getLevelCode).join(', ')}`
      : '');

  let countText;
  if (totalCount === 0) {
    countText = '0 games';
  } else if (allUnfiltered) {
    countText = `${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
  } else {
    countText = `${matchedCount} of ${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
  }
  if (ppdCount > 0 && allUnfiltered) {
    countText += ` · ${ppdCount} PPD`;
  }
  dom.gamesCountLabel.textContent = countText + levelNote;

  // Empty / All-Star break banner
  if (totalCount === 0) {
    dom.statusEmptyText.textContent = phase.label === 'All-Star break'
      ? 'All-Star break — no games scheduled today'
      : 'No games scheduled on this date';
    dom.btnJumpNextGame.classList.remove('hidden');
    dom.statusEmpty.classList.remove('hidden');
  } else if (matchedCount === 0 && !state.dimUnselected) {
    const noSelection = state.selectedOrgs.size === 0 && !Array.from(state.milbOverrides.values()).some(Boolean);
    dom.statusEmptyText.textContent = noSelection
      ? 'No teams selected in filter'
      : 'No selected teams play on this date';
    dom.btnJumpNextGame.classList.toggle('hidden', noSelection);
    dom.statusEmpty.classList.remove('hidden');
  } else {
    dom.statusEmpty.classList.add('hidden');
  }

  // Assistive tech: slider reads a real date; count changes are announced politely (debounced)
  dom.dateSlider.setAttribute('aria-valuetext', formatDisplayDate(ymd));
  if (!state.isPlaying) announce(`${formatDisplayDate(ymd)}: ${countText}`);

  if (dom.statusTracing) {
    if (state.fullSeasonRouteTeamKey) {
      const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
      const sp = Number(spStr);
      const tid = Number(idStr);
      const sched = state.levelCache.get(cacheKey(state.season, sp));
      const teamName = sched?.teams?.[tid]?.name || TEAM_BY_ID.get(tid)?.name || `Team ${tid}`;
      if (dom.statusTracingText) dom.statusTracingText.textContent = `Tracing: ${teamName}`;
      dom.statusTracing.classList.remove('hidden');
    } else {
      dom.statusTracing.classList.add('hidden');
    }
  }

  // Update sidebar status tags & cumulative single-team progress
  updateSidebarDailyStatuses(allDayGames);
  updateFocusedTeamLegend();

  // Group games by venue (handles doubleheaders & shared venues)
  const venueGroups = new Map();
  const occupiedVenueIds = new Set();
  const activeTeamIdsToday = new Set();

  for (const g of allDayGames) {
    activeTeamIdsToday.add(teamKey(g.sp, g.away.id));
    activeTeamIdsToday.add(teamKey(g.sp, g.home.id));
  }

  const unplacedGames = [];
  for (const entry of displayEntries) {
    if (isUnplacedGame(entry.game)) {
      if (!entry.dimmed) unplacedGames.push(entry.game);
      continue;
    }
    const v = entry.game.venue;
    const venueKey = `v-${v.id}-${v.lat.toFixed(3)}-${v.lng.toFixed(3)}`;
    occupiedVenueIds.add(String(v.id));

    if (!venueGroups.has(venueKey)) {
      venueGroups.set(venueKey, {
        key: venueKey,
        type: 'game',
        venue: v,
        entries: [],
        allDimmed: true
      });
    }
    const grp = venueGroups.get(venueKey);
    grp.entries.push(entry);
    if (!entry.dimmed) grp.allDimmed = false;
  }

  state.currentUnplacedGames = unplacedGames;
  const unplacedCount = unplacedGames.length;
  if (unplacedCount > 0) {
    dom.gamesCountLabel.textContent += ` · ${unplacedCount} off-map`;
    dom.gamesCountLabel.title = `${unplacedCount} neutral-site ${unplacedCount === 1 ? 'game has' : 'games have'} no known location — see the games list or Table`;
  } else {
    dom.gamesCountLabel.removeAttribute('title');
  }

  // Build marker items for de-overlapping layout
  state.currentRenderedVenues = [];
  const markerSpecs = [];
  let activeDrawerGroup = null;

  // 1. Off-day teams at home parks (for all enabled levels)
  if (state.showOffDayTeams || state.fullSeasonRouteTeamKey) {
    const routeParts = state.fullSeasonRouteTeamKey
      ? state.fullSeasonRouteTeamKey.split('_').map(Number)
      : null;
    for (const sched of getLoadedSchedulesForEnabledLevels()) {
      if (routeParts && sched.sportId !== routeParts[0]) continue;
      const candidates = sched.sportId === 1
        ? MLB_TEAMS.map(t => ({
            id: t.id,
            name: t.name,
            abbr: t.abbr,
            sportId: 1,
            parentOrgId: t.id,
            parentOrgAbbr: t.abbr,
            color: t.color,
            venue: sched.homeVenues?.[t.id] || { id: `fallback-${t.id}`, ...t.venue }
          }))
        : Object.values(sched.teams || {}).map(t => ({
            id: t.id,
            name: t.name,
            abbr: t.abbr,
            sportId: sched.sportId,
            parentOrgId: t.parentOrgId,
            parentOrgAbbr: t.parentOrgAbbr,
            color: getTeamAccentColor(t.id, t.parentOrgId),
            venue: sched.homeVenues?.[t.id] || null
          }));

      for (const team of candidates) {
        if (routeParts && team.id !== routeParts[1]) continue;
        if (!team.venue) continue;
        if (!routeParts && !isTeamSelected(team.id, team.sportId, team.parentOrgId)) continue;
        if (activeTeamIdsToday.has(teamKey(team.sportId, team.id))) continue;
        if (occupiedVenueIds.has(String(team.venue.id))) continue;

        const offKey = `off-${team.sportId}-${team.id}`;
        const offGroup = {
          key: offKey,
          type: 'offday',
          team,
          venue: team.venue
        };

        if (state.activeVenueKey === offKey) activeDrawerGroup = offGroup;

        markerSpecs.push({
          kind: 'offday',
          group: offGroup,
          lat: team.venue.lat,
          lng: team.venue.lng,
          w: 38,
          h: 38
        });
      }
    }
  }

  // 2. Active Game Markers
  const showLevelTagOnMarkers = Array.from(state.enabledLevels).some(id => id !== 1);

  for (const grp of venueGroups.values()) {
    const games = grp.entries.map(e => e.game);
    games.sort((a, b) => (a.sp - b.sp) || (a.gnum - b.gnum) || a.dt.localeCompare(b.dt));
    const isMilb = games[0].sp !== 1;

    if (state.activeVenueKey === grp.key) activeDrawerGroup = grp;
    if (!grp.allDimmed) state.currentRenderedVenues.push(grp);

    markerSpecs.push({
      kind: 'game',
      group: grp,
      games,
      isMilb,
      showLevelTagOnMarkers,
      lat: grp.venue.lat,
      lng: grp.venue.lng,
      w: isMilb ? 56 : 68,
      h: isMilb ? 34 : 38
    });
  }

  state.lastRenderPayload = markerSpecs;
  const mapVisible = state.viewMode === 'map';
  if (mapVisible) {
    renderTravelRoutes();
    const shouldAnimate = !state.isScrubbing && !(state.isPlaying && state.playSpeed > 1);
    renderMapMarkers(markerSpecs, { animate: shouldAnimate });
  }

  if (state.activeVenueKey) {
    if (activeDrawerGroup) renderDetailDrawerContent(activeDrawerGroup);
    else closeDetailDrawer();
  }

  if (dom.gamesListDrawer && !dom.gamesListDrawer.classList.contains('hidden')) {
    renderGamesListContent();
  }
  if (state.viewMode === 'table') {
    renderScheduleTableView();
  } else if (state.viewMode === 'calendar') {
    renderCalendarView();
  }

  if (mapVisible) updateOutOfViewChips();
  scheduleUrlSync();
  savePrefs(state); // every filter change ends in a render, so this is the single persistence point
}

export function getLeaderColor(spec, defaultColor) {
  if (spec.kind === 'game' && !spec.group.allDimmed && spec.games?.[0]) {
    const primary = spec.games[0];
    return getTeamAccentColor(primary.home.id, primary.home.parentOrgId);
  }
  return defaultColor;
}

export function createLeaderForRecord(spec, pos, defaultColor) {
  if (!pos.showLeader) return { leaderLine: null, anchorDot: null };
  const color = getLeaderColor(spec, defaultColor);
  const dimmed = spec.kind === 'offday' || spec.group?.allDimmed;

  const leaderLine = L.polyline(
    [[spec.lat, spec.lng], [pos.lat, pos.lng]],
    {
      color,
      weight: dimmed ? 1 : 1.5,
      opacity: dimmed ? 0.35 : 0.72,
      interactive: false
    }
  ).addTo(view.leaderLayer);

  const anchorDot = L.circleMarker([spec.lat, spec.lng], {
    radius: dimmed ? 2.5 : 3.2,
    color,
    weight: 1.25,
    fillColor: state.theme === 'dark' ? '#09090b' : '#ffffff',
    fillOpacity: 0.95,
    interactive: false
  }).addTo(view.leaderLayer);

  return { leaderLine, anchorDot };
}

export function repositionExistingMarkers() {
  if (!view.map || !view.leaderLayer || view.activeMarkerRecords.length === 0) return;
  const specs = view.activeMarkerRecords.map(r => r.spec);
  const positions = computeDeoverlappedPositions(specs);
  const defaultColor = state.theme === 'dark' ? '#71717a' : '#a1a1aa';

  view.activeMarkerRecords.forEach((record, idx) => {
    const pos = positions[idx] || { lat: record.spec.lat, lng: record.spec.lng, showLeader: false };
    record.marker.setLatLng([pos.lat, pos.lng]);

    if (pos.showLeader) {
      if (record.leaderLine && record.anchorDot) {
        const color = getLeaderColor(record.spec, defaultColor);
        record.leaderLine.setLatLngs([[record.spec.lat, record.spec.lng], [pos.lat, pos.lng]]);
        record.leaderLine.setStyle({ color });
        record.anchorDot.setStyle({
          color,
          fillColor: state.theme === 'dark' ? '#09090b' : '#ffffff'
        });
      } else {
        const created = createLeaderForRecord(record.spec, pos, defaultColor);
        record.leaderLine = created.leaderLine;
        record.anchorDot = created.anchorDot;
      }
    } else {
      if (record.leaderLine) {
        view.leaderLayer.removeLayer(record.leaderLine);
        record.leaderLine = null;
      }
      if (record.anchorDot) {
        view.leaderLayer.removeLayer(record.anchorDot);
        record.anchorDot = null;
      }
    }
  });
}

function wireMarkerInteractions(marker, group, ariaLabel) {
  marker._group = group;
  marker.on('click', e => {
    L.DomEvent.stopPropagation(e);
    openDetailDrawer(marker._group);
  });

  marker.addTo(view.markerLayer);
  const el = marker.getElement();
  if (!el) return;
  el.setAttribute('aria-label', ariaLabel);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      openDetailDrawer(marker._group);
    }
  });
}

function computeSpecSignature(spec) {
  if (spec.kind === 'offday') {
    const isSelected = state.activeVenueKey === spec.group.key;
    return `off|${spec.group.team.id}|${isSelected}|${isMyTeam(spec.group.team.sportId, spec.group.team.id)}`;
  }
  const { group: grp, games, isMilb, showLevelTagOnMarkers } = spec;
  const isSelected = state.activeVenueKey === grp.key;
  const gameSig = games
    .map(g => `${g.pk}:${g.sc}:${g.abs}:${g.away.score ?? ''}-${g.home.score ?? ''}`)
    .join(',');
  return `game|${isMilb}|${grp.allDimmed}|${isSelected}|${showLevelTagOnMarkers}|${groupHasMyTeam(games)}|${gameSig}`;
}

export function renderMapMarkers(markerSpecs, { animate = true } = {}) {
  if (!view.map || !view.markerLayer || !view.leaderLayer) return;

  if (view.haloLayer) view.haloLayer.clearLayers();
  view.leaderLayer.clearLayers();

  if (!markerSpecs || markerSpecs.length === 0) {
    view.markerLayer.clearLayers();
    view.activeMarkerRecords = [];
    return;
  }

  const prevByKey = new Map(view.activeMarkerRecords.map(r => [r.spec.group.key, r]));
  const nextKeys = new Set(markerSpecs.map(s => s.group.key));

  // Remove markers that are no longer present
  for (const [k, rec] of prevByKey.entries()) {
    if (!nextKeys.has(k)) {
      view.markerLayer.removeLayer(rec.marker);
      prevByKey.delete(k);
    }
  }

  view.activeMarkerRecords = [];

  const positions = computeDeoverlappedPositions(markerSpecs);
  const lineColor = state.theme === 'dark' ? '#71717a' : '#a1a1aa';

  // Compute longitude bounds for a subtle west-to-east bounce stagger
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const s of markerSpecs) {
    if (s.lng < minLng) minLng = s.lng;
    if (s.lng > maxLng) maxLng = s.lng;
  }
  const lngSpan = Math.max(1, maxLng - minLng);

  markerSpecs.forEach((spec, idx) => {
    const pos = positions[idx] || { lat: spec.lat, lng: spec.lng, showLeader: false };
    const enterDelayMs = animate
      ? Math.round(((spec.lng - minLng) / lngSpan) * 110)
      : 0;

    const leaderRefs = createLeaderForRecord(spec, pos, lineColor);
    const sig = computeSpecSignature(spec);
    const existing = prevByKey.get(spec.group.key);

    if (spec.kind === 'offday') {
      const offGroup = spec.group;
      const team = offGroup.team;
      const isSelected = state.activeVenueKey === offGroup.key;
      const zOffset = isSelected ? 500 : -200;

      if (existing && existing.sig === sig) {
        existing.marker._group = offGroup;
        existing.marker.setLatLng([pos.lat, pos.lng]);
        existing.marker.setZIndexOffset(zOffset);
        view.activeMarkerRecords.push({
          spec,
          sig,
          marker: existing.marker,
          leaderLine: leaderRefs.leaderLine,
          anchorDot: leaderRefs.anchorDot
        });
        return;
      }
      if (existing) view.markerLayer.removeLayer(existing.marker);

      const enterCls = animate ? 'is-entering' : '';

      const iconHtml = html`
        <div class="mlb-offday-marker ${isSelected ? 'is-selected' : ''} ${isMyTeam(team.sportId, team.id) ? 'is-my-team' : ''} ${enterCls}" style="--enter-delay: ${enterDelayMs}ms" data-venue-key="${offGroup.key}">
          <div class="offday-logo-disc">
            ${buildLogoImgHtml(team.id, team.abbr, 'marker-logo-img', { sportId: team.sportId })}
          </div>
          <span class="offday-tag">${team.sportId === 1 ? 'OFF' : `${getLevelCode(team.sportId)} OFF`}</span>
        </div>
      `;

      const marker = L.marker([pos.lat, pos.lng], {
        icon: L.divIcon({
          className: 'mlb-div-icon',
          html: iconHtml.value,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        }),
        zIndexOffset: zOffset
      });

      marker.bindTooltip(
        html`<div class="mlb-tooltip-title">${team.name} · Off day</div>
         <div class="mlb-tooltip-sub">${formatVenueCityLine(team.venue)}</div>`.value,
        { direction: 'top', offset: [0, -38], className: 'mlb-tooltip' }
      );

      wireMarkerInteractions(
        marker,
        offGroup,
        `${team.name}, off day, ${formatVenueCityLine(team.venue)}`
      );
      view.activeMarkerRecords.push({
        spec,
        sig,
        marker,
        leaderLine: leaderRefs.leaderLine,
        anchorDot: leaderRefs.anchorDot
      });
      return;
    }

    // Game marker
    const { group: grp, games, isMilb, showLevelTagOnMarkers } = spec;
    const primary = games[0];
    const isDoubleheader = games.length > 1;
    const allPostponed = games.every(isPostponedOrCancelled);
    const anyLive = games.some(isLiveGame);
    const isSelected = state.activeVenueKey === grp.key;

    const homeMeta = state.levelCache.get(cacheKey(state.season, primary.sp))?.teams?.[primary.home.id];
    const homeColor = getTeamAccentColor(primary.home.id, primary.home.parentOrgId, homeMeta?.color);
    const baseZ = isMilb ? 100 : 250;
    const zOffset = isSelected ? 1000 : (grp.allDimmed ? 10 : (groupHasMyTeam(games) ? 800 : (anyLive ? baseZ + 200 : baseZ)));

    // Subtle stadium ground halo on the field at the ballpark coordinates
    if (view.haloLayer && !grp.allDimmed) {
      L.circleMarker([grp.venue.lat, grp.venue.lng], {
        radius: isMilb ? 7 : 10,
        color: anyLive ? '#22c55e' : homeColor,
        weight: anyLive ? 1.5 : 1,
        opacity: anyLive ? 0.65 : 0.3,
        fillColor: anyLive ? '#22c55e' : homeColor,
        fillOpacity: anyLive ? 0.16 : 0.08,
        interactive: false
      }).addTo(view.haloLayer);
    }

    if (existing && existing.sig === sig) {
      existing.marker._group = grp;
      existing.marker.setLatLng([pos.lat, pos.lng]);
      existing.marker.setZIndexOffset(zOffset);
      view.activeMarkerRecords.push({
        spec,
        sig,
        marker: existing.marker,
        leaderLine: leaderRefs.leaderLine,
        anchorDot: leaderRefs.anchorDot
      });
      return;
    }
    if (existing) view.markerLayer.removeLayer(existing.marker);

    const classes = ['mlb-marker'];
    if (isMilb) classes.push('is-milb');
    if (grp.allDimmed) classes.push('is-dimmed');
    if (allPostponed) classes.push('is-postponed');
    if (isSelected) classes.push('is-selected');
    if (groupHasMyTeam(games)) classes.push('is-my-team');
    if (animate) classes.push('is-entering');

    const badgeHtml = [];
    if (isDoubleheader && allPostponed) {
      badgeHtml.push(html`<span class="marker-badge marker-badge-ppd" title="Postponed (${games.length} games)">${games.length}x PPD</span>`);
    } else if (isDoubleheader) {
      badgeHtml.push(html`<span class="marker-badge marker-badge-dh" title="Doubleheader (${games.length} games)">${games.length}x</span>`);
    } else if (allPostponed) {
      badgeHtml.push(html`<span class="marker-badge marker-badge-ppd" title="Postponed">PPD</span>`);
    }
    if (showLevelTagOnMarkers && isMilb) {
      badgeHtml.push(html`<span class="marker-badge marker-badge-level">${getLevelCode(primary.sp)}</span>`);
    }
    if (anyLive) {
      badgeHtml.push(html`<span class="marker-live-dot" title="Game in progress"></span>`);
    }

    const iconHtml = html`
      <div class="${classes.join(' ')}" style="--home-color: ${homeColor}; --enter-delay: ${enterDelayMs}ms" data-venue-key="${grp.key}">
        <span class="marker-logo-disc">
          ${buildLogoImgHtml(primary.away.id, primary.away.abbr, 'marker-logo-img', { sportId: primary.sp })}
        </span>
        <span class="marker-at">@</span>
        <span class="marker-logo-disc">
          ${buildLogoImgHtml(primary.home.id, primary.home.abbr, 'marker-logo-img', { sportId: primary.sp })}
        </span>
        ${badgeHtml}
      </div>
    `;

    const marker = L.marker([pos.lat, pos.lng], {
      icon: L.divIcon({
        className: 'mlb-div-icon',
        html: iconHtml.value,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      }),
      zIndexOffset: zOffset
    });

    const tooltipLines = games.map(g => {
      const prefix = showLevelTagOnMarkers ? `[${getLevelCode(g.sp)}] ` : '';
      const scorePart = (isFinalGame(g) || isLiveGame(g)) && g.away.score !== null && g.home.score !== null
        ? `${g.away.abbr} ${g.away.score}-${g.home.score} ${g.home.abbr}`
        : `${g.away.abbr} @ ${g.home.abbr}`;
      const statusPart = isPostponedOrCancelled(g)
        ? g.dst
        : isFinalGame(g)
          ? 'Final'
          : isLiveGame(g)
            ? 'Live'
            : formatLocalFirstPitch(g);
      return html`<div class="mlb-tooltip-title">${prefix + scorePart} · ${statusPart}</div>`;
    });

    marker.bindTooltip(
      html`${tooltipLines}<div class="mlb-tooltip-sub">${formatVenueCityLine(grp.venue)}</div>`.value,
      { direction: 'top', offset: [0, -38], className: 'mlb-tooltip' }
    );

    wireMarkerInteractions(
      marker,
      grp,
      `${primary.away.name} at ${primary.home.name}${games.length > 1 ? `, ${games.length} games` : ''}, ${formatVenueCityLine(grp.venue)}`
    );
    view.activeMarkerRecords.push({
      spec,
      sig,
      marker,
      leaderLine: leaderRefs.leaderLine,
      anchorDot: leaderRefs.anchorDot
    });
  });
}

export function updateOutOfViewChips() {
  if (!view.map || state.currentRenderedVenues.length === 0) {
    dom.outOfViewBar.classList.add('hidden');
    clearHtml(dom.outOfViewBar);
    return;
  }

  const bounds = view.map.getBounds();
  const remoteOffscreen = state.currentRenderedVenues.filter(grp => {
    const primary = grp.entries?.[0]?.game;
    if (!primary || primary.sp !== 1) return false;
    const { lat, lng } = grp.venue;
    return isRemoteInternationalCoords(lat, lng) && !bounds.contains([lat, lng]);
  });

  if (remoteOffscreen.length === 0) {
    dom.outOfViewBar.classList.add('hidden');
    clearHtml(dom.outOfViewBar);
    return;
  }

  const pinSvg = raw(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`);

  setHtml(dom.outOfViewBar, html`${remoteOffscreen.map(grp => {
    const g = grp.entries[0].game;
    const city = grp.venue.city || grp.venue.name;
    return html`
      <button type="button" class="out-of-view-chip" data-lat="${grp.venue.lat}" data-lng="${grp.venue.lng}" data-key="${grp.key}">
        ${pinSvg}
        <span>${g.away.abbr} @ ${g.home.abbr} in ${city}</span>
      </button>
    `;
  })}`);

  dom.outOfViewBar.classList.remove('hidden');

  dom.outOfViewBar.querySelectorAll('.out-of-view-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const lat = Number(btn.dataset.lat);
      const lng = Number(btn.dataset.lng);
      const key = btn.dataset.key;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        view.map.setView([lat, lng], 6, { animate: false });
      } else {
        view.map.flyTo([lat, lng], 6, { duration: 0.8 });
      }
      const found = state.currentRenderedVenues.find(v => v.key === key);
      if (found) openDetailDrawer(found);
    });
  });
}
