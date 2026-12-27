import { MLB_TEAMS, TEAM_BY_ID } from './teams.js';
import { POSTSEASON_TYPES, SPRING_TYPES, state, REGULAR_GAME_TYPES, dom } from './state.js';
import { parseYMD, getTodayYMD, buildDateRange, formatShortDate, getLevelCode, getLevelLabel, teamKey, getBallparkLocalHour } from './utils.js';
import { cacheKey, fetchLevelSchedule } from './api.js';
import { renderTimelineDecorations, stopTimelapse } from './scrubber.js';
import { renderCurrentDate } from './markers.js';
import { syncLevelControlsUI, rebuildMilbSidebarList } from './sidebar.js';
import { showLoading, hideLoading, showError, hideError, updateStaleBanner, showToast } from './ui.js';
import { populateFullSeasonRouteSelect } from './events.js';
import { getMyTeamDefaultDate } from './myteam.js';

// --------------------------------------------------------------------------
// 6. Filtering, Game Status & Phase Helpers
// --------------------------------------------------------------------------
export function isTeamSelected(teamId, sportId, parentOrgId) {
  if (sportId === 1) {
    return state.selectedOrgs.has(teamId);
  }
  const composite = teamKey(sportId, teamId);
  if (state.milbOverrides.has(composite)) {
    return state.milbOverrides.get(composite);
  }
  if (state.milbOverrides.has(teamId)) {
    return state.milbOverrides.get(teamId);
  }
  if (parentOrgId && TEAM_BY_ID.has(parentOrgId)) {
    return state.selectedOrgs.has(parentOrgId);
  }
  return state.selectedOrgs.size > 0;
}

export function isDayGame(game) {
  if (game?.dn === 'day') return true;
  if (game?.dn === 'night') return false;
  // Fallback when the API has no dayNight flag: before 5 PM at the ballpark (not in the viewer's zone)
  const hour = getBallparkLocalHour(game);
  return hour === null ? null : hour < 17;
}

export function isGameMatchingFilter(game) {
  if (state.dayNightFilter && state.dayNightFilter !== 'all') {
    const day = isDayGame(game);
    if (day !== null) {
      if (state.dayNightFilter === 'day' && !day) return false;
      if (state.dayNightFilter === 'night' && day) return false;
    }
  }

  // When viewing a single team's full-season route, focus pins on that team alone
  if (state.fullSeasonRouteTeamKey) {
    const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
    const sp = Number(spStr);
    const tid = Number(idStr);
    return game.sp === sp && (game.away.id === tid || game.home.id === tid);
  }

  const allOrgsAndNoOverrides =
    state.selectedOrgs.size === MLB_TEAMS.length &&
    state.milbOverrides.size === 0;

  if (allOrgsAndNoOverrides) return true;
  if (game.gt === 'A' && state.selectedOrgs.size > 0) return true;

  return (
    isTeamSelected(game.away.id, game.sp, game.away.parentOrgId) ||
    isTeamSelected(game.home.id, game.sp, game.home.parentOrgId)
  );
}

export function isPostponedOrCancelled(game) {
  const code = game.sc;
  const dst = (game.dst || '').toLowerCase();
  return (
    code === 'DR' ||
    code === 'DI' ||
    code === 'CR' ||
    code === 'CI' ||
    dst.includes('postponed') ||
    dst.includes('cancelled') ||
    dst.includes('canceled')
  );
}

export function isSuspendedGame(game) {
  const code = game.sc;
  const dst = (game.dst || '').toLowerCase();
  return code === 'UR' || code === 'UI' || code === 'TR' || code === 'SR' || dst.includes('suspended');
}

export function isDelayedGame(game) {
  const code = game.sc;
  const dst = (game.dst || '').toLowerCase();
  return code === 'IR' || code === 'PR' || code === 'IW' || code === 'PW' || dst.includes('delayed') || dst.includes('delay');
}

export function isLiveGame(game) {
  return game.abs === 'Live' && !isPostponedOrCancelled(game) && !isSuspendedGame(game);
}

export function isFinalGame(game) {
  return game.abs === 'Final' && !isPostponedOrCancelled(game);
}

/** Game is at a neutral site whose location we don't know: list it, but don't pin it on the map. */
export function isUnplacedGame(game) {
  return game?.venue?.approx === 'neutral';
}

export function isNeutralSiteGame(game) {
  if (game.gt === 'A' || game.neutral) return true;
  if (SPRING_TYPES.has(game.gt)) return false;
  const sched = state.levelCache.get(cacheKey(state.season, game.sp));
  const expected = sched?.homeVenues?.[game.home.id];
  if (!expected) return false;
  return String(expected.id) !== String(game.venue.id);
}

export function isRemoteInternationalCoords(lat, lng) {
  return lat < 23.5 || lat > 50.5 || lng < -126.5 || lng > -64.5;
}

export function detectDayPhase(ymd, games) {
  if (games.some(g => g.gt === 'A')) {
    return { label: 'All-Star Game', className: '' };
  }
  if (games.some(g => POSTSEASON_TYPES.has(g.gt))) {
    return { label: 'Postseason', className: 'phase-postseason' };
  }
  if (games.some(g => g.gt === 'R')) {
    return { label: 'Regular season', className: '' };
  }
  if (games.some(g => SPRING_TYPES.has(g.gt))) {
    return { label: 'Spring training', className: 'phase-spring' };
  }

  const mlbSched = state.levelCache.get(cacheKey(state.season, 1));
  if (mlbSched && ymd) {
    const target = parseYMD(ymd).getTime();
    for (const [d, list] of Object.entries(mlbSched.gamesByDate)) {
      if (list.some(g => g.gt === 'A')) {
        const diffDays = Math.abs(target - parseYMD(d).getTime()) / (24 * 60 * 60 * 1000);
        if (diffDays <= 3.5) {
          return { label: 'All-Star break', className: '' };
        }
      }
    }
  }

  return { label: 'Off day', className: '' };
}

export function gameTypeLabel(gt) {
  switch (gt) {
    case 'S': return 'Spring training';
    case 'E': return 'Exhibition';
    case 'A': return 'All-Star Game';
    case 'F': return 'Wild Card';
    case 'D': return 'Division Series';
    case 'L': return 'League Championship';
    case 'W': return 'World Series';
    default: return 'Regular season';
  }
}

export function getLoadedSchedulesForEnabledLevels() {
  const list = [];
  for (const sportId of state.enabledLevels) {
    const sched = state.levelCache.get(cacheKey(state.season, sportId));
    if (sched) list.push(sched);
  }
  return list;
}

// --------------------------------------------------------------------------
// 5. Loading Levels, Season Switching & Combined Date Range
// --------------------------------------------------------------------------
export function getVisibleGamesForDate(ymd) {
  const games = [];
  for (const sched of getLoadedSchedulesForEnabledLevels()) {
    const list = sched.gamesByDate?.[ymd] || [];
    for (const g of list) {
      if (state.includeFullCalendar || REGULAR_GAME_TYPES.has(g.gt)) {
        games.push(g);
      }
    }
  }
  return games;
}

export function computeCombinedActiveDates() {
  const schedules = getLoadedSchedulesForEnabledLevels();
  if (schedules.length === 0) return [];

  let minDate = null;
  let maxDate = null;
  let minRegDate = null;
  let maxRegDate = null;

  for (const sched of schedules) {
    for (const [d, list] of Object.entries(sched.gamesByDate)) {
      if (!minDate || d < minDate) minDate = d;
      if (!maxDate || d > maxDate) maxDate = d;

      if (list.some(g => g.gt === 'R')) {
        if (!minRegDate || d < minRegDate) minRegDate = d;
        if (!maxRegDate || d > maxRegDate) maxRegDate = d;
      }
    }
  }

  if (state.includeFullCalendar) {
    return minDate && maxDate ? buildDateRange(minDate, maxDate) : [];
  }

  if (minRegDate && maxRegDate) {
    return buildDateRange(minRegDate, maxRegDate);
  }
  return minDate && maxDate ? buildDateRange(minDate, maxDate) : [];
}

export function pickDefaultDate(activeDates) {
  if (activeDates.length === 0) return null;

  const today = getTodayYMD();
  if (activeDates.includes(today)) return today;

  // Prefer Traditional Opening Day (first Regular Season date with >= 5 games across enabled levels)
  for (const d of activeDates) {
    const games = getVisibleGamesForDate(d).filter(g => g.gt === 'R');
    if (games.length >= 5) return d;
  }

  for (const d of activeDates) {
    if (getVisibleGamesForDate(d).some(g => g.gt === 'R')) return d;
  }

  return activeDates[0];
}

let currentLoadSeq = 0;

export async function loadEnabledLevels({ forceRefresh = false, allowSeasonFallback = false, preferResetDate = false } = {}) {
  const seq = ++currentLoadSeq;
  stopTimelapse();
  hideError();
  state.usingStaleData = false;

  const targetLevels = Array.from(state.enabledLevels);
  targetLevels.forEach(id => state.loadingLevels.add(id));
  syncLevelControlsUI();

  const levelLabels = targetLevels.map(getLevelCode).join(', ');
  showLoading(`Loading ${state.season} ${levelLabels} schedule`);

  try {
    const results = await Promise.all(
      targetLevels.map(sportId => fetchLevelSchedule(state.season, sportId, { forceRefresh }))
    );
    if (seq !== currentLoadSeq) return;

    // If upcoming season has zero games published yet, fall back to previous year
    const totalDates = results.reduce((sum, s) => sum + Object.keys(s.gamesByDate).length, 0);
    if (totalDates === 0 && allowSeasonFallback && state.season > 2005) {
      targetLevels.forEach(id => state.loadingLevels.delete(id));
      state.season = state.season - 1;
      dom.seasonSelect.value = String(state.season);
      return await loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: false, preferResetDate: true });
    }

    // Notify if any newly loaded level has no published schedule for the selected season (while other levels do)
    if (totalDates > 0) {
      const emptyLevels = targetLevels.filter((id, i) => Object.keys(results[i]?.gamesByDate || {}).length === 0);
      if (emptyLevels.length > 0) {
        const names = emptyLevels.map(getLevelCode).join(', ');
        showToast(
          state.season > 2005
            ? `No ${state.season} ${names} schedule available yet — try ${state.season - 1}`
            : `No ${state.season} ${names} schedule available yet`,
          4200
        );
      }
    }

    targetLevels.forEach(id => state.loadingLevels.delete(id));
    syncLevelControlsUI();
    rebuildMilbSidebarList();
    populateFullSeasonRouteSelect();
    rebuildActiveDateRange({ preferResetDate });
    hideLoading();
    updateStaleBanner();
    renderCurrentDate();
  } catch (err) {
    targetLevels.forEach(id => state.loadingLevels.delete(id));
    if (seq !== currentLoadSeq) return;
    syncLevelControlsUI();
    hideLoading();
    showError(`Could not load ${state.season} schedule (${err.message})`);
  } finally {
    targetLevels.forEach(id => state.loadingLevels.delete(id));
  }
}

export async function toggleLevel(sportId, explicitState) {
  const id = Number(sportId);
  const shouldEnable = typeof explicitState === 'boolean'
    ? explicitState
    : !state.enabledLevels.has(id);

  if (!shouldEnable && state.enabledLevels.size <= 1 && state.enabledLevels.has(id)) {
    // Always keep at least one level selected
    syncLevelControlsUI();
    return;
  }

  const seasonAtStart = state.season;
  const seqAtStart = currentLoadSeq;

  if (shouldEnable) {
    state.enabledLevels.add(id);
  } else {
    state.enabledLevels.delete(id);
  }

  syncLevelControlsUI();

  if (shouldEnable && !state.levelCache.has(cacheKey(seasonAtStart, id))) {
    state.loadingLevels.add(id);
    syncLevelControlsUI();
    showLoading(`Loading ${seasonAtStart} ${getLevelLabel(id)} schedule`);
    hideError();
    try {
      const sched = await fetchLevelSchedule(seasonAtStart, id, { forceRefresh: false });
      if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
      if (Object.keys(sched?.gamesByDate || {}).length === 0) {
        showToast(
          seasonAtStart > 2005
            ? `No ${seasonAtStart} ${getLevelLabel(id)} schedule available yet — try ${seasonAtStart - 1}`
            : `No ${seasonAtStart} ${getLevelLabel(id)} schedule available yet`,
          4200
        );
      }
    } catch (err) {
      state.loadingLevels.delete(id);
      if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
      state.enabledLevels.delete(id);
      showError(`Could not load ${getLevelLabel(id)} schedule (${err.message})`);
    } finally {
      state.loadingLevels.delete(id);
      if (state.season === seasonAtStart && seqAtStart === currentLoadSeq) {
        syncLevelControlsUI();
        if (state.loadingLevels.size === 0) hideLoading();
      }
    }
  }

  if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
  updateStaleBanner();
  rebuildMilbSidebarList();
  populateFullSeasonRouteSelect();
  rebuildActiveDateRange({ preferResetDate: false });
  renderCurrentDate();
}

export function rebuildActiveDateRange({ preferResetDate = false } = {}) {
  const prevDate = state.selectedDate;
  state.activeDates = computeCombinedActiveDates();

  if (state.activeDates.length === 0) {
    state.selectedDate = null;
    state.selectedDateIndex = 0;
    dom.dateSlider.min = '0';
    dom.dateSlider.max = '0';
    dom.dateSlider.value = '0';
    dom.rangeStartLabel.textContent = '—';
    dom.rangeEndLabel.textContent = '—';
    return;
  }

  const first = state.activeDates[0];
  const last = state.activeDates[state.activeDates.length - 1];

  dom.dateSlider.min = '0';
  dom.dateSlider.max = String(state.activeDates.length - 1);
  dom.datePicker.min = first;
  dom.datePicker.max = last;
  dom.rangeStartLabel.textContent = formatShortDate(first);
  dom.rangeEndLabel.textContent = formatShortDate(last);

  let targetDate;
  if (state.pendingUrlDate && state.activeDates.includes(state.pendingUrlDate)) {
    targetDate = state.pendingUrlDate;
  } else if (!preferResetDate && prevDate) {
    if (state.activeDates.includes(prevDate)) targetDate = prevDate;
    else if (prevDate < first) targetDate = first;
    else targetDate = last;
  } else {
    targetDate = (preferResetDate && getMyTeamDefaultDate()) || pickDefaultDate(state.activeDates);
  }

  state.pendingUrlDate = null;
  const idx = Math.max(0, state.activeDates.indexOf(targetDate));
  state.selectedDateIndex = idx;
  state.selectedDate = state.activeDates[idx];

  renderTimelineDecorations();
}
