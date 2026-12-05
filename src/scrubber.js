import { SPEED_INTERVALS_MS, state, dom, REGULAR_GAME_TYPES, POSTSEASON_TYPES } from './state.js';
import { getVisibleGamesForDate, isGameMatchingFilter, isPostponedOrCancelled, isFinalGame } from './schedule.js';
import { TEAM_BY_ID } from './teams.js';
import { parseYMD, formatShortDate, getTodayYMD, getTeamHomeAwayColors, html, setHtml, clearHtml } from './utils.js';
import { cacheKey } from './api.js';
import { renderCurrentDate } from './markers.js';

// --------------------------------------------------------------------------
// 10. Timelapse Playback Engine
// --------------------------------------------------------------------------
export function startTimelapse() {
  if (state.activeDates.length <= 1) return;
  if (state.selectedDateIndex >= state.activeDates.length - 1) {
    setDateByIndex(0);
  }
  state.isPlaying = true;
  updatePlayButtonUI();
  scheduleNextTimelapseTick();
}

export function scheduleNextTimelapseTick() {
  if (!state.isPlaying) return;
  clearTimeout(state.playTimerId);
  const delay = SPEED_INTERVALS_MS[state.playSpeed] || 900;
  state.playTimerId = setTimeout(() => {
    if (!state.isPlaying) return;
    if (state.selectedDateIndex < state.activeDates.length - 1) {
      setDateByIndex(state.selectedDateIndex + 1);
      scheduleNextTimelapseTick();
    } else {
      stopTimelapse();
    }
  }, delay);
}

export function stopTimelapse() {
  state.isPlaying = false;
  clearTimeout(state.playTimerId);
  state.playTimerId = null;
  updatePlayButtonUI();
}

export function toggleTimelapse() {
  if (state.isPlaying) stopTimelapse();
  else startTimelapse();
}

export function setPlaySpeed(speed) {
  state.playSpeed = Number(speed);
  dom.speedBtns.forEach(btn => {
    const on = Number(btn.dataset.speed) === state.playSpeed;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  if (state.isPlaying) scheduleNextTimelapseTick();
}

export function updatePlayButtonUI() {
  dom.btnPlayPause.classList.toggle('is-playing', state.isPlaying);
  dom.playIcon.classList.toggle('hidden', state.isPlaying);
  dom.pauseIcon.classList.toggle('hidden', !state.isPlaying);
  dom.playPauseLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
}

export function jumpToNextGameDay() {
  if (state.activeDates.length === 0) return;

  const findFrom = (start, end) => {
    for (let i = start; i < end; i++) {
      const games = getVisibleGamesForDate(state.activeDates[i]);
      if (games.some(isGameMatchingFilter)) return i;
    }
    return -1;
  };

  let nextIdx = findFrom(state.selectedDateIndex + 1, state.activeDates.length);
  if (nextIdx === -1) nextIdx = findFrom(0, state.selectedDateIndex);
  if (nextIdx !== -1) setDateByIndex(nextIdx);
}

export function computeSpecialDates(dates) {
  const mapSpecial = new Map();
  if (!dates || dates.length === 0) return mapSpecial;

  const addSpecial = (ymd, label, kind) => {
    if (!ymd || !dates.includes(ymd)) return;
    const existing = mapSpecial.get(ymd);
    if (existing) {
      if (!existing.label.includes(label)) {
        existing.label = `${existing.label} · ${label}`;
      }
    } else {
      mapSpecial.set(ymd, { label, kind });
    }
  };

  // Calendar & baseball holidays
  for (const ymd of dates) {
    const d = parseYMD(ymd);
    const m = d.getMonth();
    const day = d.getDate();
    const dow = d.getDay();

    if (m === 3 && day === 15) addSpecial(ymd, 'Jackie Robinson Day', 'holiday');
    if (m === 4 && day >= 25 && dow === 1) addSpecial(ymd, 'Memorial Day', 'holiday');
    if (m === 6 && day === 4) addSpecial(ymd, 'Independence Day', 'holiday');
    if (m === 8 && day <= 7 && dow === 1) addSpecial(ymd, 'Labor Day', 'holiday');
  }

  // Schedule-driven milestones (Opening Day, All-Star Game, Postseason, Peak Day)
  let openingDay = null;
  let firstPostseason = null;
  let firstWorldSeries = null;
  let peakDate = null;
  let peakCount = 0;

  for (const ymd of dates) {
    const games = getVisibleGamesForDate(ymd);
    const regCount = games.filter(g => g.gt === 'R').length;
    if (!openingDay && regCount >= 5) openingDay = ymd;
    if (games.some(g => g.gt === 'A')) addSpecial(ymd, 'All-Star Game', 'peak');
    if (!firstPostseason && games.some(g => POSTSEASON_TYPES.has(g.gt))) firstPostseason = ymd;
    if (!firstWorldSeries && games.some(g => g.gt === 'W')) firstWorldSeries = ymd;

    const matched = games.filter(isGameMatchingFilter).length;
    if (matched > peakCount) {
      peakCount = matched;
      peakDate = ymd;
    }
  }

  if (openingDay) addSpecial(openingDay, 'Opening Day', 'holiday');
  if (firstPostseason) addSpecial(firstPostseason, 'Postseason starts', 'postseason');
  if (firstWorldSeries) addSpecial(firstWorldSeries, 'World Series Game 1', 'postseason');
  if (peakDate && peakCount > 0) {
    addSpecial(peakDate, `Busiest day (${peakCount} games)`, 'peak');
  }

  return mapSpecial;
}

export function getSingleFocusedTeam() {
  if (state.fullSeasonRouteTeamKey) {
    const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
    return { sportId: Number(spStr), teamId: Number(idStr) };
  }
  if (
    state.selectedOrgs.size === 1 &&
    state.milbOverrides.size === 0 &&
    state.enabledLevels.size === 1 &&
    state.enabledLevels.has(1)
  ) {
    const onlyId = Array.from(state.selectedOrgs)[0];
    return { sportId: 1, teamId: onlyId };
  }
  return null;
}

let timelineSeriesCache = { key: '', counts: null, specialDatesMap: null };

function getTimelineSeriesKey(dates) {
  const levels = Array.from(state.enabledLevels).sort((a, b) => a - b).join(',');
  const orgs = Array.from(state.selectedOrgs).sort((a, b) => a - b).join(',');
  const milb = Array.from(state.milbOverrides.entries()).sort(([a], [b]) => a - b).map(([k, v]) => `${k}:${v}`).join(',');
  return `${state.season}|${levels}|${state.includeFullCalendar}|${state.dayNightFilter}|${orgs}|${milb}|${state.fullSeasonRouteTeamKey}|${dates[0]}-${dates[dates.length - 1]}|${state.lastUpdatedAt || 0}`;
}

export function renderTimelineDecorations() {
  if (!dom.scrubberHistogram || !dom.scrubberTicks) return;

  const dates = state.activeDates;
  const canvas = dom.scrubberHistogram;
  const ctx = canvas.getContext('2d');

  if (!dates || dates.length <= 1) {
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    clearHtml(dom.scrubberTicks);
    if (dom.timelineLegend) dom.timelineLegend.classList.add('hidden');
    state.specialDatesMap = new Map();
    return;
  }

  const focused = getSingleFocusedTeam();
  const isDark = state.theme === 'dark';
  const seriesKey = getTimelineSeriesKey(dates);
  if (timelineSeriesCache.key !== seriesKey) {
    timelineSeriesCache = {
      key: seriesKey,
      counts: focused ? null : dates.map(d => getVisibleGamesForDate(d).filter(isGameMatchingFilter).length),
      specialDatesMap: computeSpecialDates(dates)
    };
  }

  // Draw crisp DPR-scaled bar histogram aligned with the 20px baseball thumb track
  const rect = canvas.getBoundingClientRect();
  const cssWidth = Math.max(120, Math.round(rect.width || canvas.parentElement?.clientWidth || 400));
  const cssHeight = 16;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;

  const inset = 10;
  const usableW = Math.max(10, cssWidth - inset * 2);
  const step = usableW / (dates.length - 1);
  const barW = Math.max(1.5, Math.min(5, step * 0.72));

  if (focused && ctx) {
    // Single-team Home (primary team color) / Away (secondary team color) / Off (blank) shading
    const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
    const teamMeta = sched?.teams?.[focused.teamId] || TEAM_BY_ID.get(focused.teamId);
    const colors = getTeamHomeAwayColors(focused.teamId, teamMeta?.parentOrgId);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    for (let idx = 0; idx < dates.length; idx++) {
      const d = dates[idx];
      const games = (sched?.gamesByDate?.[d] || []).filter(g =>
        (state.includeFullCalendar || REGULAR_GAME_TYPES.has(g.gt)) &&
        !isPostponedOrCancelled(g) &&
        (g.home.id === focused.teamId || g.away.id === focused.teamId)
      );
      if (games.length === 0) continue; // Off-day = blank

      const isHome = games.some(g => g.home.id === focused.teamId);
      const barH = games.length > 1 ? cssHeight : 11;
      const x = inset + idx * step - barW * 0.5;
      const y = cssHeight - barH;

      ctx.fillStyle = isHome ? colors.home : colors.away;
      ctx.fillRect(x, y, barW, barH);
    }

    if (dom.legendSwatchHome) dom.legendSwatchHome.style.backgroundColor = colors.home;
    if (dom.legendSwatchAway) dom.legendSwatchAway.style.backgroundColor = colors.away;
    updateFocusedTeamLegend(focused);
  } else {
    if (dom.timelineLegend) dom.timelineLegend.classList.add('hidden');

    const counts = timelineSeriesCache.counts || dates.map(d => getVisibleGamesForDate(d).filter(isGameMatchingFilter).length);
    const maxCount = Math.max(1, ...counts);
    const nonZero = counts.filter(c => c > 0);
    const minNonZero = nonZero.length > 0 ? Math.min(...nonZero) : 0;

    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      for (let idx = 0; idx < counts.length; idx++) {
        const count = counts[idx];
        const x = inset + idx * step - barW * 0.5;

        if (count === 0) {
          ctx.fillStyle = isDark ? 'rgba(63, 63, 70, 0.55)' : 'rgba(212, 212, 216, 0.8)';
          ctx.fillRect(x, cssHeight - 1.5, barW, 1.5);
          continue;
        }

        const norm = maxCount > minNonZero
          ? (count - minNonZero) / (maxCount - minNonZero)
          : count / maxCount;
        const curved = Math.pow(Math.max(0, Math.min(1, norm)), 1.35);
        const barH = Math.max(3, Math.round(3 + curved * (cssHeight - 3)));
        const y = cssHeight - barH;

        if (norm >= 0.88) {
          ctx.fillStyle = isDark ? '#4ade80' : '#15803d';
        } else if (norm >= 0.55) {
          ctx.fillStyle = isDark ? 'rgba(34, 197, 94, 0.72)' : 'rgba(22, 163, 74, 0.72)';
        } else if (norm >= 0.25) {
          ctx.fillStyle = isDark ? 'rgba(34, 197, 94, 0.38)' : 'rgba(22, 163, 74, 0.4)';
        } else {
          ctx.fillStyle = isDark ? 'rgba(161, 161, 170, 0.42)' : 'rgba(113, 113, 122, 0.38)';
        }

        ctx.fillRect(x, y, barW, barH);
      }
    }
  }

  // Render clickable special-day tick marks aligned with the 20px baseball thumb
  state.specialDatesMap = timelineSeriesCache.specialDatesMap;
  const maxIdx = dates.length - 1;
  const ticksHtml = [];

  for (const [ymd, info] of state.specialDatesMap.entries()) {
    const idx = dates.indexOf(ymd);
    if (idx === -1) continue;
    const frac = idx / maxIdx;
    const leftExpr = `calc(10px + (100% - 20px) * ${frac.toFixed(5)})`;
    const cls = info.kind === 'peak'
      ? 'tick-peak'
      : (info.kind === 'postseason' ? 'tick-postseason' : 'tick-holiday');

    ticksHtml.push(
      html`<button type="button" class="scrubber-tick ${cls}" style="left: ${leftExpr}" data-date="${ymd}" title="${`${formatShortDate(ymd)} · ${info.label}`}" aria-label="${`${formatShortDate(ymd)}: ${info.label}`}"></button>`
    );
  }

  setHtml(dom.scrubberTicks, html`${ticksHtml}`);
  dom.scrubberTicks.querySelectorAll('.scrubber-tick').forEach(btn => {
    btn.addEventListener('click', () => {
      stopTimelapse();
      setDateByYMD(btn.dataset.date);
    });
  });
}

export function updateFocusedTeamLegend(focusedOverride) {
  if (!dom.timelineLegend) return;
  const focused = focusedOverride || getSingleFocusedTeam();
  if (!focused || !state.selectedDate) {
    dom.timelineLegend.classList.add('hidden');
    return;
  }

  const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
  if (!sched) {
    dom.timelineLegend.classList.add('hidden');
    return;
  }

  let homeSoFar = 0;
  let awaySoFar = 0;
  let springHome = 0;
  let springAway = 0;
  let postHome = 0;
  let postAway = 0;
  let totalRegGames = 0;
  let playedRegToday = false;
  let playedSpringToday = false;
  let playedPostToday = false;
  let latestRecord = '';
  const todayYMD = getTodayYMD();

  for (const d of state.activeDates) {
    const games = (sched.gamesByDate?.[d] || []).filter(g =>
      !isPostponedOrCancelled(g) &&
      (g.home.id === focused.teamId || g.away.id === focused.teamId)
    );
    for (const g of games) {
      if (g.gt === 'R') totalRegGames += 1;
      if (d > state.selectedDate) continue;

      const isHome = g.home.id === focused.teamId;
      if (g.gt === 'R') {
        if (isHome) homeSoFar += 1;
        else awaySoFar += 1;
        if (d === state.selectedDate) playedRegToday = true;
        if (isFinalGame(g)) {
          const rec = isHome ? g.home.rec : g.away.rec;
          if (rec && rec !== '0-0') latestRecord = rec;
        }
      } else if (state.includeFullCalendar) {
        if (POSTSEASON_TYPES.has(g.gt)) {
          if (isHome) postHome += 1;
          else postAway += 1;
          if (d === state.selectedDate) playedPostToday = true;
        } else if (g.gt === 'S' || g.gt === 'E') {
          if (isHome) springHome += 1;
          else springAway += 1;
          if (d === state.selectedDate) playedSpringToday = true;
        }
      }
    }
  }

  const totalRegSoFar = homeSoFar + awaySoFar;
  const totalSpring = springHome + springAway;
  const totalPost = postHome + postAway;
  const denom = totalRegGames > 0 ? totalRegGames : 162;

  const inPostseason = totalPost > 0 && (playedPostToday || totalRegSoFar >= totalRegGames);
  const inSpring = !inPostseason && totalRegSoFar === 0 && totalSpring > 0;

  if (dom.legendHomeCount) {
    const hCount = inPostseason ? postHome : (inSpring ? springHome : homeSoFar);
    dom.legendHomeCount.textContent = `Home (${hCount})`;
  }
  if (dom.legendAwayCount) {
    const aCount = inPostseason ? postAway : (inSpring ? springAway : awaySoFar);
    dom.legendAwayCount.textContent = `Away (${aCount})`;
  }
  if (dom.legendGameProgress) {
    let progressText = '';
    if (inPostseason) {
      progressText = playedPostToday ? `Postseason Game ${totalPost}` : `${totalPost} postseason games`;
    } else if (inSpring) {
      progressText = playedSpringToday ? `Spring Game ${totalSpring}` : `${totalSpring} spring games`;
    } else if (totalRegSoFar === 0) {
      progressText = `0 of ${denom}`;
    } else if (playedRegToday) {
      progressText = `Game ${totalRegSoFar} of ${denom}`;
    } else {
      const verb = state.selectedDate > todayYMD ? 'scheduled' : 'played';
      progressText = `${totalRegSoFar} of ${denom} ${verb}`;
    }
    if (latestRecord && !inSpring) {
      const parts = latestRecord.split('-');
      const formattedRec = parts.length === 2 ? `${parts[0]}W-${parts[1]}L` : latestRecord;
      progressText += ` · Record: ${formattedRec}`;
    }
    dom.legendGameProgress.textContent = progressText;
  }
  dom.timelineLegend.classList.remove('hidden');
}

export function setDateByIndex(index) {
  if (state.activeDates.length === 0) return;
  const clamped = Math.max(0, Math.min(state.activeDates.length - 1, index));
  state.selectedDateIndex = clamped;
  state.selectedDate = state.activeDates[clamped];
  renderCurrentDate();
}

export function setDateByYMD(ymd) {
  if (!ymd || state.activeDates.length === 0) return;
  const exactIdx = state.activeDates.indexOf(ymd);
  if (exactIdx !== -1) {
    setDateByIndex(exactIdx);
    return;
  }
  if (ymd < state.activeDates[0]) setDateByIndex(0);
  else setDateByIndex(state.activeDates.length - 1);
}
