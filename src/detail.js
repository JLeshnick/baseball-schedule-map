import { state, dom, view } from './state.js';
import { LEVELS, TEAM_BY_ID, getLevelSource } from './teams.js';
import { formatDisplayDate, formatShortDate, formatLocalFirstPitch, getTodayYMD, formatYMD, parseYMD, getLevelCode, getLevelLabel, getTeamHomepageUrl, getTeamAccentColor, getTeamHomeAwayColors, html, raw, setHtml } from './utils.js';
import { getCachedGameDetail, fetchGameDetails, cacheKey } from './api.js';
import { renderTimelineDecorations, setDateByYMD, getSingleFocusedTeam } from './scrubber.js';
import { getVisibleGamesForDate, isGameMatchingFilter, isPostponedOrCancelled, isSuspendedGame, isDelayedGame, isLiveGame, isFinalGame, isNeutralSiteGame, isUnplacedGame, gameTypeLabel } from './schedule.js';
import { buildLogoImgHtml, renderCurrentDate } from './markers.js';
import { STAR_ICON_SVG, bindStarButtons } from './myteam.js';

// --------------------------------------------------------------------------
// 8. Right-Docked Ballpark Detail Drawer
// --------------------------------------------------------------------------
let returnFocusEl = null;

export function openDetailDrawer(group) {
  closeGamesListDrawer();
  const wasOpen = !dom.detailDrawer.classList.contains('hidden');
  if (!wasOpen) returnFocusEl = document.activeElement;
  state.activeVenueKey = group.key;
  renderDetailDrawerContent(group);
  dom.detailDrawer.classList.remove('hidden');
  dom.detailDrawer.parentElement?.classList.add('has-detail-open');
  // Move focus into the drawer so keyboard / screen-reader users land on the new content
  dom.detailDrawer.focus({ preventScroll: true });

  // Zoom closer & center the selected ballpark in the visible map area (accounting for the open drawer)
  if (view.map && group.venue?.lat != null && group.venue?.lng != null) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const curZoom = view.map.getZoom();
    const isMobile = window.innerWidth <= 680;
    const targetZoom = Math.max(curZoom, isMobile ? 7.5 : 6.5);
    const targetPt = view.map.project([group.venue.lat, group.venue.lng], targetZoom);

    if (isMobile) {
      const mapSize = view.map.getSize();
      const drawerH = dom.detailDrawer.offsetHeight || Math.round(mapSize.y * 0.42);
      // Shift map center downward in screen space so the ballpark sits centered ABOVE the bottom sheet
      targetPt.y += drawerH * 0.5;
    } else {
      // Shift map center right in screen space so the ballpark sits centered LEFT of the 380px right drawer
      targetPt.x += 190;
    }

    const centeredLatLng = view.map.unproject(targetPt, targetZoom);
    if (reduced) {
      view.map.setView(centeredLatLng, targetZoom, { animate: false });
    } else {
      view.map.flyTo(centeredLatLng, targetZoom, { duration: 0.45 });
    }
  }

  document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
    .forEach(el => el.classList.remove('is-selected'));
  const activeEl = document.querySelector(`[data-venue-key="${CSS.escape(group.key)}"]`);
  if (activeEl) activeEl.classList.add('is-selected');

  if (group.type === 'game' && group.entries?.length) {
    const pks = group.entries
      .filter(e => getLevelSource(e.game.sp).supportsDetailHydration)
      .map(e => e.game.pk)
      .filter(Boolean);
    if (pks.length > 0) {
      fetchGameDetails(pks)
        .then(() => {
          if (state.activeVenueKey === group.key) renderDetailDrawerContent(group);
        })
        .catch(() => {
          // On-demand enrichment is best-effort
        });
    }
  }
}

export function refreshActiveDrawerDetails() {
  if (!state.activeVenueKey || dom.detailDrawer?.classList.contains('hidden')) return;
  const active = state.currentRenderedVenues.find(v => v.key === state.activeVenueKey);
  if (!active || active.type !== 'game' || !active.entries?.length) return;
  const pks = active.entries
    .filter(e => getLevelSource(e.game.sp).supportsDetailHydration)
    .map(e => e.game.pk)
    .filter(Boolean);
  if (pks.length === 0) return;
  fetchGameDetails(pks)
    .then(() => {
      if (state.activeVenueKey === active.key) renderDetailDrawerContent(active);
    })
    .catch(() => {
      // Best-effort refresh
    });
}

export function closeDetailDrawer() {
  if (!state.activeVenueKey && dom.detailDrawer.classList.contains('hidden')) return;
  state.activeVenueKey = null;
  const hadFocusInside = dom.detailDrawer.contains(document.activeElement) || document.activeElement === dom.detailDrawer;
  dom.detailDrawer.classList.add('hidden');
  dom.detailDrawer.parentElement?.classList.remove('has-detail-open');
  if (hadFocusInside && returnFocusEl && document.contains(returnFocusEl)) {
    returnFocusEl.focus({ preventScroll: true });
  }
  returnFocusEl = null;
  document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
    .forEach(el => el.classList.remove('is-selected'));
}

export function renderDetailDrawerContent(group) {
  const v = group.venue;
  dom.detailVenueName.textContent = v.name;
  const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
  dom.detailVenueLocation.textContent = locParts.length > 0 ? `· ${locParts.join(', ')}` : '';
  dom.detailVenueLocation.title = v.approx === 'campus' ? 'Approximate location (school campus)' : '';
  if (v.approx === 'campus') dom.detailVenueLocation.textContent += ' · approx. location';

  if (group.type === 'offday') {
    const levelText = getLevelLabel(group.team.sportId);
    const affNote = group.team.sportId !== 1 && group.team.parentOrgAbbr
      ? ` · ${group.team.parentOrgAbbr} affiliate`
      : '';
    const offUrl = getTeamHomepageUrl(group.team.id, group.team.parentOrgId);
    const offNameHtml = offUrl
      ? html`<a class="team-homepage-link" href="${offUrl}" target="_blank" rel="noopener" title="Open team homepage">${group.team.name}</a>`
      : html`<strong>${group.team.name}</strong>`;
    setHtml(dom.detailBadges, html`
      <span class="detail-badge badge-level">${getLevelCode(group.team.sportId)}</span>
      <span class="detail-badge">Off day</span>
    `);
    setHtml(dom.detailBody, html`
      <div class="offday-card">
        <div class="matchup-logo-disc">
          ${buildLogoImgHtml(group.team.id, group.team.abbr, '', { sportId: group.team.sportId })}
        </div>
        <div>
          <span class="offday-name-row">${offNameHtml}<button type="button" class="team-star-btn" data-star-key="${group.team.sportId}_${group.team.id}" data-star-name="${group.team.name}">${STAR_ICON_SVG}</button></span>
          <p>${levelText + affNote}</p>
          <p>No game scheduled on ${formatDisplayDate(state.selectedDate)}</p>
        </div>
      </div>
    `);
    bindStarButtons(dom.detailBody);
    return;
  }

  const games = group.entries.map(e => e.game);
  const primary = games[0];
  const badges = [];

  badges.push(html`<span class="detail-badge badge-level">${getLevelCode(primary.sp)}</span>`);
  if (primary.league && primary.sp !== 1) {
    badges.push(html`<span class="detail-badge">${primary.league}</span>`);
  }
  const isTrueDoubleheader = games.length > 1 && (
    games.some(g => g.dh) ||
    new Set(games.map(g => `${g.sp}_${g.home.id}_${g.away.id}`)).size === 1
  );
  if (games.length > 1) {
    const label = isTrueDoubleheader ? `Doubleheader · ${games.length} games` : `${games.length} games at venue`;
    badges.push(html`<span class="detail-badge badge-dh">${label}</span>`);
  }
  if (games.some(isNeutralSiteGame)) {
    badges.push(html`<span class="detail-badge">Neutral site</span>`);
  }
  const primaryType = gameTypeLabel(primary.gt);
  if (primary.gt !== 'R') {
    badges.push(html`<span class="detail-badge">${primaryType}</span>`);
  }
  setHtml(dom.detailBadges, html`${badges}`);

  setHtml(dom.detailBody, html`${games.map((g, idx) => {
    const postponed = isPostponedOrCancelled(g);
    const suspended = isSuspendedGame(g);
    const delayed = isDelayedGame(g);
    const live = isLiveGame(g);
    const final = isFinalGame(g);
    const showScore = (live || final || suspended || delayed) && g.away.score !== null && g.home.score !== null;

    let statusClass = '';
    let statusLabel = g.dst || 'Scheduled';
    if (postponed || suspended || delayed) statusClass = 'st-postponed';
    else if (live) {
      statusClass = 'st-live';
      statusLabel = g.dst === 'In Progress' ? 'Live' : g.dst;
    }

    const firstPitch = formatLocalFirstPitch(g);
    const gameHeaderLeft = isTrueDoubleheader
      ? `Game ${g.gnum || idx + 1} · ${firstPitch}`
      : (games.length > 1 ? `${getLevelCode(g.sp)} · ${firstPitch}` : firstPitch);

    const awayLoser = final && g.home.win && !g.away.win;
    const homeLoser = final && g.away.win && !g.home.win;

    const awayMetaParts = ['Away'];
    if (g.sp !== 1 && g.away.parentOrgAbbr) awayMetaParts.push(`${g.away.parentOrgAbbr} affiliate`);
    if (g.away.rec) awayMetaParts.push(g.away.rec);

    const homeMetaParts = ['Home'];
    if (g.sp !== 1 && g.home.parentOrgAbbr) homeMetaParts.push(`${g.home.parentOrgAbbr} affiliate`);
    if (g.home.rec) homeMetaParts.push(g.home.rec);

    const notes = [];
    if (g.sgn > 0 && g.gis > 1) {
      notes.push(`Game ${g.sgn} of ${g.gis}`);
    }
    if (g.desc && g.desc !== primaryType && !g.desc.toLowerCase().includes('regular season')) {
      notes.push(g.desc);
    }
    if (postponed && g.reason) {
      notes.push(`Reason: ${g.reason}`);
    }
    if (g.rescheduleDate) {
      notes.push(`Rescheduled to ${formatDisplayDate(g.rescheduleDate.slice(0, 10))}`);
    } else if (g.rescheduledFrom) {
      notes.push(`Makeup from ${formatDisplayDate(g.rescheduledFrom.slice(0, 10))}`);
    }

    const awayRouteKey = `${g.sp}_${g.away.id}`;
    const homeRouteKey = `${g.sp}_${g.home.id}`;
    const awayTracing = state.fullSeasonRouteTeamKey === awayRouteKey;
    const homeTracing = state.fullSeasonRouteTeamKey === homeRouteKey;

    const detail = getCachedGameDetail(g.pk);
    if (final && detail?.linescore?.inningsCount > 9) {
      statusLabel = `Final/${detail.linescore.inningsCount}`;
    }

    const awayUrl = getTeamHomepageUrl(g.away.id, g.away.parentOrgId);
    const homeUrl = getTeamHomepageUrl(g.home.id, g.home.parentOrgId);
    const awayNameHtml = awayUrl
      ? html`<a class="matchup-team-name team-homepage-link" href="${awayUrl}" target="_blank" rel="noopener" title="Open team homepage">${g.away.name}</a>`
      : html`<span class="matchup-team-name">${g.away.name}</span>`;
    const homeNameHtml = homeUrl
      ? html`<a class="matchup-team-name team-homepage-link" href="${homeUrl}" target="_blank" rel="noopener" title="Open team homepage">${g.home.name}</a>`
      : html`<span class="matchup-team-name">${g.home.name}</span>`;
    const homeSlug = g.sp === 1 ? TEAM_BY_ID.get(g.home.id)?.slug : '';
    const ticketUrl = !final && !postponed && homeSlug
      ? `https://www.mlb.com/${homeSlug}/tickets/single-game-tickets`
      : '';

    let liveBarHtml = '';
    if (live && detail?.linescore?.currentInningOrdinal) {
      const ls = detail.linescore;
      const halfArrow = ls.inningState === 'Top' ? '▲' : (ls.inningState === 'Bottom' ? '▼' : ls.inningState);
      const outsText = ls.outs != null ? `${ls.outs} ${ls.outs === 1 ? 'out' : 'outs'}` : '';
      const diamondSvg = raw(
        `<svg class="base-diamond" viewBox="0 0 24 24" aria-hidden="true">` +
        `<polygon points="12,3 15.5,6.5 12,10 8.5,6.5" class="${ls.second ? 'base-on' : 'base-off'}"/>` +
        `<polygon points="17.5,8.5 21,12 17.5,15.5 14,12" class="${ls.first ? 'base-on' : 'base-off'}"/>` +
        `<polygon points="6.5,8.5 10,12 6.5,15.5 3,12" class="${ls.third ? 'base-on' : 'base-off'}"/>` +
        `</svg>`
      );
      liveBarHtml = html`
        <div class="live-linescore-bar">
          <span>${halfArrow} ${ls.currentInningOrdinal}${outsText ? ` · ${outsText}` : ''}</span>
          ${diamondSvg}
        </div>
      `;
    }

    const extraInfo = [];
    if (!live && !final && detail && (detail.awayPitcher || detail.homePitcher)) {
      extraInfo.push(`SP: ${detail.awayPitcher || 'TBD'} vs ${detail.homePitcher || 'TBD'}`);
    }
    if (final && detail?.decisions?.winner) {
      const decParts = [`W: ${detail.decisions.winner}`];
      if (detail.decisions.loser) decParts.push(`L: ${detail.decisions.loser}`);
      if (detail.decisions.save) decParts.push(`S: ${detail.decisions.save}`);
      extraInfo.push(decParts.join(' · '));
    }
    if (detail?.broadcasts?.length) {
      extraInfo.push(`TV: ${detail.broadcasts.join(', ')}`);
    }

    const src = getLevelSource(g.sp);
    const gameLinkUrl = src.gameUrl ? src.gameUrl(g) : '';
    const gameLinkLabel = src.gameUrlLabel || 'Gameday';

    return html`
      <article class="matchup-card">
        <div class="matchup-card-top">
          <span class="matchup-time">${gameHeaderLeft}</span>
          <span class="game-status-text ${statusClass}">${statusLabel}</span>
        </div>

        ${liveBarHtml}

        <div class="matchup-teams">
          <div class="matchup-team-row ${awayLoser ? 'is-loser' : ''}">
            <div class="matchup-team-left">
              <span class="matchup-logo-disc">
                ${buildLogoImgHtml(g.away.id, g.away.abbr, '', { sportId: g.sp })}
              </span>
              <div class="matchup-team-info">
                ${awayNameHtml}
                <span class="matchup-team-meta">${awayMetaParts.join(' · ')}</span>
              </div>
            </div>
            <div class="matchup-team-actions">
              <button type="button" class="team-star-btn" data-star-key="${awayRouteKey}" data-star-name="${g.away.name}">${STAR_ICON_SVG}</button>
              <button type="button" class="trace-team-btn ${awayTracing ? 'is-active' : ''}" data-trace-key="${awayRouteKey}" title="Focus map &amp; timeline on this team's full season">${awayTracing ? 'Show all' : 'Season map'}</button>
              <span class="matchup-team-score">${showScore ? g.away.score : ''}</span>
            </div>
          </div>

          <div class="matchup-team-row ${homeLoser ? 'is-loser' : ''}">
            <div class="matchup-team-left">
              <span class="matchup-logo-disc">
                ${buildLogoImgHtml(g.home.id, g.home.abbr, '', { sportId: g.sp })}
              </span>
              <div class="matchup-team-info">
                ${homeNameHtml}
                <span class="matchup-team-meta">${homeMetaParts.join(' · ')}</span>
              </div>
            </div>
            <div class="matchup-team-actions">
              <button type="button" class="team-star-btn" data-star-key="${homeRouteKey}" data-star-name="${g.home.name}">${STAR_ICON_SVG}</button>
              <button type="button" class="trace-team-btn ${homeTracing ? 'is-active' : ''}" data-trace-key="${homeRouteKey}" title="Focus map &amp; timeline on this team's full season">${homeTracing ? 'Show all' : 'Season map'}</button>
              <span class="matchup-team-score">${showScore ? g.home.score : ''}</span>
            </div>
          </div>
        </div>

        ${extraInfo.length > 0 ? html`<div class="matchup-note">${extraInfo.join(' · ')}</div>` : ''}
        ${notes.length > 0 ? html`<div class="matchup-note">${notes.join(' · ')}</div>` : ''}

        <div class="matchup-card-footer">
          ${ticketUrl ? html`<a class="gameday-link" href="${ticketUrl}" target="_blank" rel="noopener">Tickets ↗</a>` : ''}
          ${gameLinkUrl ? html`<a class="gameday-link" href="${gameLinkUrl}" target="_blank" rel="noopener">${gameLinkLabel} ↗</a>` : ''}
        </div>
      </article>
    `;
  })}`);

  bindStarButtons(dom.detailBody);

  dom.detailBody.querySelectorAll('.trace-team-btn[data-trace-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.traceKey;
      const next = state.fullSeasonRouteTeamKey === key ? '' : key;
      state.fullSeasonRouteTeamKey = next;
      if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = next;
      renderTimelineDecorations();
      renderCurrentDate();
    });
  });
}

/** Swipe the bottom-sheet handle (mobile) down to dismiss the drawer. */
export function bindDrawerSwipe() {
  const grab = dom.detailGrab;
  if (!grab) return;
  let startY = null;
  let dy = 0;

  grab.addEventListener('pointerdown', e => {
    startY = e.clientY;
    dy = 0;
    dom.detailDrawer.style.transition = 'none';
    grab.setPointerCapture(e.pointerId);
  });
  grab.addEventListener('pointermove', e => {
    if (startY === null) return;
    dy = Math.max(0, e.clientY - startY);
    dom.detailDrawer.style.transform = `translateY(${dy}px)`;
  });
  const end = () => {
    if (startY === null) return;
    startY = null;
    dom.detailDrawer.style.transition = '';
    dom.detailDrawer.style.transform = '';
    if (dy > 80) closeDetailDrawer();
  };
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
}

// --------------------------------------------------------------------------
// 8b. Toggleable "Games Today" List Drawer
// --------------------------------------------------------------------------
export function openGamesListDrawer() {
  if (!dom.gamesListDrawer) return;
  closeDetailDrawer();
  renderGamesListContent();
  dom.gamesListDrawer.classList.remove('hidden');
  dom.gamesListDrawer.parentElement?.classList.add('has-detail-open');
  dom.btnGamesList?.setAttribute('aria-expanded', 'true');
  dom.gamesListDrawer.focus({ preventScroll: true });
}

export function closeGamesListDrawer() {
  if (!dom.gamesListDrawer || dom.gamesListDrawer.classList.contains('hidden')) return;
  dom.gamesListDrawer.classList.add('hidden');
  if (dom.detailDrawer?.classList.contains('hidden')) {
    dom.gamesListDrawer.parentElement?.classList.remove('has-detail-open');
  }
  dom.btnGamesList?.setAttribute('aria-expanded', 'false');
}

export function toggleGamesListDrawer() {
  if (!dom.gamesListDrawer) return;
  if (dom.gamesListDrawer.classList.contains('hidden')) openGamesListDrawer();
  else closeGamesListDrawer();
}

export function renderGamesListContent() {
  if (!dom.gamesListDrawer || !dom.gamesListBody) return;
  const rows = [];
  for (const grp of state.currentRenderedVenues) {
    if (grp.type !== 'game') continue;
    for (const entry of grp.entries) {
      if (entry.dimmed) continue;
      rows.push({ grp, g: entry.game });
    }
  }
  for (const g of state.currentUnplacedGames) rows.push({ grp: null, g });

  const rank = g => {
    if (isLiveGame(g)) return 0;
    if (!isFinalGame(g) && !isPostponedOrCancelled(g)) return 1;
    if (isFinalGame(g)) return 2;
    return 3;
  };
  rows.sort((a, b) => rank(a.g) - rank(b.g) || a.g.sp - b.g.sp || (a.g.dt || '').localeCompare(b.g.dt || ''));

  if (dom.gamesListTitle) {
    dom.gamesListTitle.textContent = `${rows.length} ${rows.length === 1 ? 'game' : 'games'}`;
  }
  if (dom.gamesListSub) {
    dom.gamesListSub.textContent = state.selectedDate ? formatDisplayDate(state.selectedDate) : '';
  }

  if (rows.length === 0) {
    setHtml(dom.gamesListBody, html`<div class="empty-sidebar-note"><p>No matching games on this date.</p></div>`);
    return;
  }

  const showLevel = state.enabledLevels.size > 1;
  setHtml(dom.gamesListBody, html`${rows.map(({ grp, g }) => {
    const live = isLiveGame(g);
    const final = isFinalGame(g);
    const ppd = isPostponedOrCancelled(g);
    const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
    const statusText = ppd ? 'PPD' : (live ? 'Live' : (final ? 'Final' : formatLocalFirstPitch(g)));
    const statusCls = live ? 'st-live' : (ppd ? 'st-postponed' : '');
    const scoreText = showScore ? `${g.away.score}–${g.home.score}` : '@';

    // Unknown-site neutral games: the event name is the most useful label; dashed border marks "off-map"
    const placeLabel = grp ? (grp.venue.city || grp.venue.name) : g.venue.name;
    return html`
      <button type="button" class="games-list-row ${grp ? '' : 'is-unplaced'}" data-venue-key="${grp ? grp.key : ''}" ${grp ? '' : html`disabled title="${g.venue.name} — neutral site, location unknown (not on map)"`}>
        <span class="games-list-matchup">
          ${showLevel ? html`<span class="detail-badge badge-level">${getLevelCode(g.sp)}</span>` : ''}
          <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.away.id, g.away.abbr, 'team-mini-logo', { sportId: g.sp })}</span>
          <span class="games-list-abbr">${g.away.abbr}</span>
          <span class="games-list-score">${scoreText}</span>
          <span class="games-list-abbr">${g.home.abbr}</span>
          <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.home.id, g.home.abbr, 'team-mini-logo', { sportId: g.sp })}</span>
        </span>
        <span class="games-list-meta">
          <span class="game-status-text ${statusCls}">${statusText}</span>
          <span class="games-list-venue">${placeLabel}</span>
        </span>
      </button>
    `;
  })}`);

  dom.gamesListBody.querySelectorAll('.games-list-row:not(.is-unplaced)').forEach(btn => {
    btn.addEventListener('click', () => {
      const grp = state.currentRenderedVenues.find(v => v.key === btn.dataset.venueKey);
      if (!grp) return;
      closeGamesListDrawer();
      if (state.viewMode !== 'map') {
        setViewMode('map');
      }
      if (view.map && grp.venue?.lat != null && grp.venue?.lng != null) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const targetZoom = Math.max(view.map.getZoom(), 6);
        if (reduced) view.map.setView([grp.venue.lat, grp.venue.lng], targetZoom, { animate: false });
        else view.map.flyTo([grp.venue.lat, grp.venue.lng], targetZoom, { duration: 0.55 });
      }
      openDetailDrawer(grp);
    });
  });

  if (dom.btnGamesOpenMap) {
    dom.btnGamesOpenMap.classList.toggle('hidden', state.viewMode === 'map');
  }
}

// --------------------------------------------------------------------------
// 8c. Full-Stage Schedule Table View (Grouped by Day & League)
// --------------------------------------------------------------------------
export function setViewMode(mode) {
  const next = mode === 'table' || mode === 'calendar' ? mode : 'map';
  state.viewMode = next;
  const isTable = next === 'table';
  const isCalendar = next === 'calendar';

  if (dom.scheduleTableView) {
    dom.scheduleTableView.classList.toggle('hidden', !isTable);
  }
  if (dom.scheduleCalendarView) {
    dom.scheduleCalendarView.classList.toggle('hidden', !isCalendar);
  }
  dom.scheduleTableView?.parentElement?.classList.toggle('is-table-mode', isTable || isCalendar);
  document.getElementById('app-shell')?.classList.toggle('is-calendar-mode', isCalendar);

  document.querySelectorAll('.view-mode-btn').forEach(btn => {
    const active = btn.dataset.viewMode === next;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (isTable) {
    closeDetailDrawer();
    closeGamesListDrawer();
    renderScheduleTableView();
  } else if (isCalendar) {
    closeDetailDrawer();
    closeGamesListDrawer();
    syncCalendarMonthToSelected();
    renderCalendarView();
  } else if (view.map) {
    setTimeout(() => view.map.invalidateSize({ pan: false }), 60);
  }
}

export function setTableDays(days) {
  const next = days === 'all' ? 'all' : Number(days);
  if (next !== 'all' && ![1, 7, 14].includes(next)) return;
  state.tableDays = next;
  state.tableRenderLimit = 250;
  document.querySelectorAll('.table-days-btn').forEach(btn => {
    const active = String(btn.dataset.days) === String(next);
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  if (state.viewMode === 'table') {
    renderScheduleTableView();
  }
}

function gameMatchesTableSearch(g, ymd, displayDateLower, queryTokens) {
  if (queryTokens.length === 0) return true;
  const v = g.venue;
  const hay = [
    displayDateLower,
    ymd,
    g.away.name,
    g.away.abbr,
    g.home.name,
    g.home.abbr,
    v.name,
    v.city,
    v.state,
    v.country,
    getLevelCode(g.sp),
    getLevelLabel(g.sp),
    g.dst
  ].filter(Boolean).join(' ').toLowerCase();
  return queryTokens.every(tok => hay.includes(tok));
}

export function renderScheduleTableView() {
  if (!dom.scheduleTableView || !dom.scheduleTableBody) return;

  if (!state.selectedDate || state.activeDates.length === 0) {
    if (dom.scheduleTableSummary) dom.scheduleTableSummary.textContent = 'No games scheduled';
    setHtml(dom.scheduleTableBody, html`<div class="empty-sidebar-note"><p>No games available for the selected league in ${state.season}.</p></div>`);
    return;
  }

  const isFullSeason = state.tableDays === 'all';
  const startIdx = Math.max(0, state.selectedDateIndex);
  const windowDates = isFullSeason
    ? state.activeDates
    : state.activeDates.slice(startIdx, startIdx + state.tableDays);
  const multiLeague = state.enabledLevels.size > 1;
  const levelOrder = new Map(LEVELS.map((l, idx) => [l.id, idx]));
  const queryTokens = (state.tableSearchQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);

  const rank = g => {
    if (isLiveGame(g)) return 0;
    if (!isFinalGame(g) && !isPostponedOrCancelled(g)) return 1;
    if (isFinalGame(g)) return 2;
    return 3;
  };

  let totalMatchedGames = 0;
  let renderedGames = 0;
  const maxRender = state.tableRenderLimit || 250;
  const dayBlocks = [];

  for (const ymd of windowDates) {
    const rawMatching = getVisibleGamesForDate(ymd).filter(isGameMatchingFilter);
    if (rawMatching.length === 0) continue;

    const displayDate = formatDisplayDate(ymd);
    const displayDateLower = displayDate.toLowerCase();
    const matching = queryTokens.length > 0
      ? rawMatching.filter(g => gameMatchesTableSearch(g, ymd, displayDateLower, queryTokens))
      : rawMatching;
    if (matching.length === 0) continue;

    totalMatchedGames += matching.length;
    if (renderedGames >= maxRender) continue;

    const remaining = maxRender - renderedGames;
    const slice = matching.length > remaining ? matching.slice(0, remaining) : matching;
    renderedGames += slice.length;

    const renderRows = list => {
      list.sort((a, b) => rank(a) - rank(b) || (a.dt || '').localeCompare(b.dt || ''));
      return list.map(g => {
        const live = isLiveGame(g);
        const final = isFinalGame(g);
        const ppd = isPostponedOrCancelled(g);
        const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
        const statusText = ppd ? 'PPD' : (live ? 'Live' : (final ? 'Final' : formatLocalFirstPitch(g)));
        const statusCls = live ? 'st-live' : (ppd ? 'st-postponed' : '');
        const v = g.venue;
        const unplaced = isUnplacedGame(g);
        const venueKey = unplaced ? '' : `v-${v.id}-${v.lat.toFixed(3)}-${v.lng.toFixed(3)}`;
        const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
        const venueSub = unplaced ? 'Neutral site · location unknown' : locParts.join(', ');

        return html`
          <button type="button" class="schedule-table-row ${unplaced ? 'is-unplaced' : ''}" data-date="${ymd}" data-venue-key="${venueKey}" data-lat="${unplaced ? '' : v.lat}" data-lng="${unplaced ? '' : v.lng}">
            <span class="st-col-status">
              <span class="game-status-text ${statusCls}">${statusText}</span>
            </span>
            <span class="st-col-matchup">
              <span class="st-team ${final && g.home.win && !g.away.win ? 'is-loser' : ''}">
                <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.away.id, g.away.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
                <span class="st-team-name">${g.away.name}</span>
                ${showScore ? html`<span class="st-score">${g.away.score}</span>` : ''}
              </span>
              <span class="st-at">@</span>
              <span class="st-team ${final && g.away.win && !g.home.win ? 'is-loser' : ''}">
                <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.home.id, g.home.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
                <span class="st-team-name">${g.home.name}</span>
                ${showScore ? html`<span class="st-score">${g.home.score}</span>` : ''}
              </span>
            </span>
            <span class="st-col-venue">
              <span class="st-venue-name">${v.name}</span>
              ${venueSub ? html`<span class="st-venue-city">${venueSub}</span>` : ''}
            </span>
            <span class="st-col-action">${unplaced ? 'Day ↗' : 'Map ↗'}</span>
          </button>
        `;
      });
    };

    let dayContent;
    if (multiLeague) {
      const byLevel = new Map();
      for (const g of slice) {
        if (!byLevel.has(g.sp)) byLevel.set(g.sp, []);
        byLevel.get(g.sp).push(g);
      }
      const sortedLevels = Array.from(byLevel.entries()).sort(
        ([a], [b]) => (levelOrder.get(a) ?? 99) - (levelOrder.get(b) ?? 99)
      );
      const tableChevronSvg = raw(
        `<svg class="collapse-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>`
      );
      dayContent = sortedLevels.map(([sp, list]) => html`
        <details class="table-league-group" open>
          <summary class="table-league-header">
            ${tableChevronSvg}
            <span class="detail-badge badge-level">${getLevelCode(sp)}</span>
            <span class="table-league-name">${getLevelLabel(sp)}</span>
            <span class="table-league-count">${list.length}</span>
          </summary>
          <div class="table-rows">${renderRows(list)}</div>
        </details>
      `);
    } else {
      dayContent = html`<div class="table-rows">${renderRows(slice)}</div>`;
    }

    const dayChevronSvg = raw(
      `<svg class="collapse-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>`
    );

    dayBlocks.push(html`
      <details class="table-day-group" open>
        <summary class="table-day-header">
          <span class="table-day-title">
            ${dayChevronSvg}
            <span>${displayDate}</span>
          </span>
          <span class="table-day-count">${matching.length} ${matching.length === 1 ? 'game' : 'games'}</span>
        </summary>
        <div class="table-day-content">${dayContent}</div>
      </details>
    `);
  }

  if (dom.scheduleTableSummary) {
    const first = windowDates[0];
    const last = windowDates[windowDates.length - 1];
    const rangeLabel = isFullSeason
      ? `${state.season} season`
      : (first === last ? formatShortDate(first) : `${formatShortDate(first)} – ${formatShortDate(last)}`);
    dom.scheduleTableSummary.textContent = `${rangeLabel} · ${totalMatchedGames.toLocaleString()} ${totalMatchedGames === 1 ? 'game' : 'games'}`;
  }

  if (dayBlocks.length === 0) {
    const msg = queryTokens.length > 0
      ? `No games matching "${state.tableSearchQuery.trim()}" in this range.`
      : 'No matching games in this date range.';
    setHtml(dom.scheduleTableBody, html`<div class="empty-sidebar-note"><p>${msg}</p></div>`);
    return;
  }

  const moreFooter = totalMatchedGames > renderedGames
    ? html`
        <div class="table-load-more">
          <span class="table-load-more-note">Showing ${renderedGames.toLocaleString()} of ${totalMatchedGames.toLocaleString()} games</span>
          <button type="button" id="btn-table-load-more" class="btn btn-secondary btn-sm">Load more games</button>
        </div>
      `
    : '';

  setHtml(dom.scheduleTableBody, html`${dayBlocks}${moreFooter}`);

  if (dom.btnTableToggleCollapse) {
    dom.btnTableToggleCollapse.textContent = 'Collapse all';
    dom.btnTableToggleCollapse.dataset.collapsed = 'false';
  }

  const loadMoreBtn = document.getElementById('btn-table-load-more');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      state.tableRenderLimit = (state.tableRenderLimit || 250) + 250;
      renderScheduleTableView();
    });
  }

  dom.scheduleTableBody.querySelectorAll('.schedule-table-row').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetDate = btn.dataset.date;
      const venueKey = btn.dataset.venueKey;
      const lat = btn.dataset.lat ? Number(btn.dataset.lat) : NaN;
      const lng = btn.dataset.lng ? Number(btn.dataset.lng) : NaN;

      setViewMode('map');
      if (targetDate && targetDate !== state.selectedDate) {
        setDateByYMD(targetDate);
      }
      const grp = venueKey ? state.currentRenderedVenues.find(v => v.key === venueKey) : null;
      if (view.map && Number.isFinite(lat) && Number.isFinite(lng)) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const targetZoom = Math.max(view.map.getZoom(), 6);
        if (reduced) view.map.setView([lat, lng], targetZoom, { animate: false });
        else view.map.flyTo([lat, lng], targetZoom, { duration: 0.55 });
      }
      if (grp) openDetailDrawer(grp);
    });
  });
}

// --------------------------------------------------------------------------
// 8d. Full-Stage Month Calendar View (Single-Team Pocket Schedule + Multi-League Overview)
// --------------------------------------------------------------------------
export function syncCalendarMonthToSelected() {
  if (state.selectedDate) {
    const d = parseYMD(state.selectedDate);
    state.calendarYear = d.getFullYear();
    state.calendarMonth = d.getMonth();
  } else {
    state.calendarYear = state.season;
    state.calendarMonth = 3; // April fallback
  }
}

export function stepCalendarMonth(delta) {
  if (state.calendarYear == null || state.calendarMonth == null) {
    syncCalendarMonthToSelected();
  }
  const next = new Date(state.calendarYear, state.calendarMonth + delta, 1, 12);
  state.calendarYear = next.getFullYear();
  state.calendarMonth = next.getMonth();
  renderCalendarView();
}

export function setCalendarYearMonth(year, month) {
  state.calendarYear = year;
  state.calendarMonth = month;
  renderCalendarView();
}

export function renderCalendarView() {
  if (!dom.scheduleCalendarView || !dom.calendarGrid) return;

  if (state.calendarYear == null || state.calendarMonth == null) {
    syncCalendarMonthToSelected();
  }

  // Keep calendar anchored to the selected season if user switched seasons
  if (state.selectedDate) {
    const selYear = Number(state.selectedDate.slice(0, 4));
    if (Math.abs(state.calendarYear - selYear) > 1) {
      syncCalendarMonthToSelected();
    }
  }

  const year = state.calendarYear;
  const month = state.calendarMonth;
  const monthStart = new Date(year, month, 1, 12);
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(monthStart);

  if (dom.calendarMonthTitle) dom.calendarMonthTitle.textContent = monthLabel;

  // Render quick month pills for all months present in activeDates
  if (dom.calendarMonthPills) {
    const monthKeys = [];
    const seen = new Set();
    for (const ymd of state.activeDates) {
      const ym = ymd.slice(0, 7);
      if (!seen.has(ym)) {
        seen.add(ym);
        const [y, m] = ym.split('-').map(Number);
        const shortM = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(y, m - 1, 1, 12));
        monthKeys.push({ y, m: m - 1, label: shortM });
      }
    }
    setHtml(dom.calendarMonthPills, html`${monthKeys.map(item => html`
      <button
        type="button"
        class="cal-month-pill ${item.y === year && item.m === month ? 'active' : ''}"
        data-cal-year="${item.y}"
        data-cal-month="${item.m}"
      >${item.label}</button>
    `)}`);
    dom.calendarMonthPills.querySelectorAll('.cal-month-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        setCalendarYearMonth(Number(btn.dataset.calYear), Number(btn.dataset.calMonth));
      });
    });
  }

  const focused = getSingleFocusedTeam();
  let focusedColors = null;
  let focusedTeamName = '';
  if (focused) {
    const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
    const teamMeta = sched?.teams?.[focused.teamId] || TEAM_BY_ID.get(focused.teamId);
    focusedTeamName = teamMeta?.name || '';
    focusedColors = getTeamHomeAwayColors(focused.teamId, teamMeta?.parentOrgId);
  }

  const todayYMD = getTodayYMD();
  const firstDow = monthStart.getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
  const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;
  const gridStart = new Date(year, month, 1 - firstDow, 12);

  const levelOrder = new Map(LEVELS.map((l, idx) => [l.id, idx]));
  const multiLeague = state.enabledLevels.size > 1;
  let monthGameCount = 0;
  let monthHomeCount = 0;
  let monthAwayCount = 0;

  const cells = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i, 12);
    const ymd = formatYMD(cellDate);
    const inMonth = cellDate.getMonth() === month;
    const isSelected = ymd === state.selectedDate;
    const isToday = ymd === todayYMD;
    const special = state.specialDatesMap.get(ymd);

    const matching = inMonth ? getVisibleGamesForDate(ymd).filter(isGameMatchingFilter) : [];
    if (inMonth) monthGameCount += matching.length;

    let bodyHtml = '';
    let cellStyle = '';
    let cellExtraClass = '';

    if (inMonth && focused) {
      const teamGames = matching.filter(g => g.sp === focused.sportId && (g.home.id === focused.teamId || g.away.id === focused.teamId));
      if (teamGames.length > 0) {
        const g = teamGames[0];
        const isHome = g.home.id === focused.teamId;
        if (isHome) monthHomeCount += teamGames.length;
        else monthAwayCount += teamGames.length;

        const opp = isHome ? g.away : g.home;
        const ppd = isPostponedOrCancelled(g);
        const final = isFinalGame(g);
        const live = isLiveGame(g);
        const teamSide = isHome ? g.home : g.away;
        const oppSide = isHome ? g.away : g.home;
        const accent = isHome ? focusedColors.home : focusedColors.away;
        cellStyle = `--cal-accent: ${accent}`;
        cellExtraClass = isHome ? 'cal-is-home' : 'cal-is-away';

        let subLine = formatLocalFirstPitch(g);
        if (ppd) subLine = 'PPD';
        else if (final && teamSide.score !== null && oppSide.score !== null) {
          subLine = `${teamSide.win ? 'W' : 'L'} ${teamSide.score}–${oppSide.score}`;
        } else if (live && teamSide.score !== null && oppSide.score !== null) {
          subLine = `Live ${teamSide.score}–${oppSide.score}`;
        }

        bodyHtml = html`
          <div class="cal-team-card">
            <span class="cal-team-top">
              <span class="cal-ha-tag">${isHome ? 'vs' : '@'}</span>
              <span class="team-mini-logo-wrap">${buildLogoImgHtml(opp.id, opp.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
              <span class="cal-opp-abbr">${opp.abbr}</span>
              ${teamGames.length > 1 ? html`<span class="cal-dh-tag">${teamGames.length}x</span>` : ''}
            </span>
            <span class="cal-team-sub ${live ? 'st-live' : (ppd ? 'st-postponed' : '')}">${subLine}</span>
          </div>
        `;
      } else {
        bodyHtml = html`<span class="cal-off-label">Off</span>`;
      }
    } else if (inMonth) {
      if (matching.length > 0 && matching.length <= 5) {
        bodyHtml = html`
          <div class="cal-bars-list">
            ${matching.map(g => {
              const homeMeta = state.levelCache.get(cacheKey(state.season, g.sp))?.teams?.[g.home.id];
              const barColor = getTeamAccentColor(g.home.id, g.home.parentOrgId, homeMeta?.color);
              const live = isLiveGame(g);
              const final = isFinalGame(g);
              const ppd = isPostponedOrCancelled(g);
              const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
              const right = ppd
                ? 'PPD'
                : (showScore ? `${g.away.score}–${g.home.score}` : formatLocalFirstPitch(g, { showZone: false }));
              return html`
                <span class="cal-game-bar" style="--bar-color: ${barColor}">
                  <span class="cal-bar-teams">${g.away.abbr}@${g.home.abbr}</span>
                  <span class="cal-bar-meta ${live ? 'st-live' : (ppd ? 'st-postponed' : '')}">${right}</span>
                </span>
              `;
            })}
          </div>
        `;
      } else if (matching.length > 5) {
        const anyLive = matching.some(isLiveGame);
        let badgesHtml = '';
        if (multiLeague) {
          const counts = new Map();
          for (const g of matching) counts.set(g.sp, (counts.get(g.sp) || 0) + 1);
          const sorted = Array.from(counts.entries())
            .sort(([a], [b]) => (levelOrder.get(a) ?? 99) - (levelOrder.get(b) ?? 99))
            .slice(0, 3);
          badgesHtml = html`
            <span class="cal-league-pills">
              ${sorted.map(([sp, cnt]) => html`<span class="cal-lg-chip">${cnt} ${getLevelCode(sp)}</span>`)}
            </span>
          `;
        }
        bodyHtml = html`
          <div class="cal-multi-body">
            <span class="cal-game-count">
              ${anyLive ? html`<span class="cal-live-dot" aria-label="Live games"></span>` : ''}
              ${matching.length} games
            </span>
            ${badgesHtml}
          </div>
        `;
      } else {
        bodyHtml = html`<span class="cal-off-label">Off</span>`;
      }
    }

    const classes = ['cal-cell'];
    if (!inMonth) classes.push('is-outside');
    if (isSelected) classes.push('is-selected');
    if (isToday) classes.push('is-today');
    if (cellExtraClass) classes.push(cellExtraClass);

    cells.push(html`
      <button
        type="button"
        class="${classes.join(' ')}"
        style="${cellStyle}"
        data-cal-date="${ymd}"
        ${!inMonth ? raw('tabindex="-1"') : ''}
      >
        <span class="cal-cell-head">
          <span class="cal-day-num">${cellDate.getDate()}</span>
          ${special && inMonth ? html`<span class="cal-special-tag" title="${special.label}">${special.label}</span>` : ''}
        </span>
        ${bodyHtml}
      </button>
    `);
  }

  const showFilterTip = !focused && (
    (state.enabledLevels.has(1) && state.selectedOrgs.size > 5) ||
    (!state.enabledLevels.has(1) && monthGameCount > 120)
  );
  if (dom.calendarFilterTip) {
    dom.calendarFilterTip.classList.toggle('hidden', !showFilterTip);
  }

  if (dom.calendarSummary) {
    if (focused && focusedTeamName) {
      dom.calendarSummary.textContent = `${focusedTeamName} · ${monthHomeCount} Home · ${monthAwayCount} Away`;
    } else {
      dom.calendarSummary.textContent = `${monthGameCount.toLocaleString()} ${monthGameCount === 1 ? 'game' : 'games'} in ${monthLabel}`;
    }
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  setHtml(dom.calendarGrid, html`
    <div class="cal-weekdays" aria-hidden="true">
      ${weekdays.map(d => html`<span>${d}</span>`)}
    </div>
    <div class="cal-days">
      ${cells}
    </div>
  `);

  dom.calendarGrid.querySelectorAll('.cal-cell:not(.is-outside)').forEach(btn => {
    btn.addEventListener('click', () => {
      const ymd = btn.dataset.calDate;
      if (!ymd) return;
      setDateByYMD(ymd);
      openGamesListDrawer();
    });
  });
}
