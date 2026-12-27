// --------------------------------------------------------------------------
// My Team: one starred team (any league) remembered across visits.
// Header chip jumps to its next game; its pins get an accent ring.
// --------------------------------------------------------------------------
import { state, dom, view, REGULAR_GAME_TYPES } from './state.js';
import { TEAM_BY_ID } from './teams.js';
import { cacheKey } from './api.js';
import { getTodayYMD, html, raw, setHtml, getLevelCode } from './utils.js';
import { isPostponedOrCancelled, isUnplacedGame, toggleLevel } from './schedule.js';
import { savePrefs } from './prefs.js';
import { showToast } from './ui.js';

export const STAR_ICON_SVG = raw(
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 15 8.8 21.8 9.6 16.8 14.3 18.1 21 12 17.7 5.9 21 7.2 14.3 2.2 9.6 9 8.8"/></svg>`
);

export function parseTeamKey(key) {
  if (!key || typeof key !== 'string' || !/^\d+_\d+$/.test(key)) return null;
  const [sp, id] = key.split('_').map(Number);
  return { sportId: sp, teamId: id };
}

export function isMyTeam(sportId, teamId) {
  return state.myTeamKey === `${sportId}_${teamId}`;
}

export function gameInvolvesMyTeam(g) {
  const t = parseTeamKey(state.myTeamKey);
  return Boolean(t) && g.sp === t.sportId && (g.home.id === t.teamId || g.away.id === t.teamId);
}

/**
 * Pure: first date >= fromYMD on which the team plays (skipping postponed games), or null.
 * Falls back to the team's last game if the season is over.
 * @param {Record<string, any[]>} gamesByDate
 */
export function findTeamGameDate(gamesByDate, teamId, fromYMD, { includeAllTypes = false } = {}) {
  const dates = Object.keys(gamesByDate || {}).sort();
  const plays = d => (gamesByDate[d] || []).some(g =>
    (g.home.id === teamId || g.away.id === teamId) &&
    !isPostponedOrCancelled(g) &&
    (includeAllTypes || REGULAR_GAME_TYPES.has(g.gt))
  );
  const next = dates.find(d => d >= fromYMD && plays(d));
  if (next) return next;
  for (let i = dates.length - 1; i >= 0; i--) if (plays(dates[i])) return dates[i];
  return null;
}

export function getMyTeamInfo() {
  const t = parseTeamKey(state.myTeamKey);
  if (!t) return null;
  const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
  const meta = sched?.teams?.[t.teamId] || (t.sportId === 1 ? TEAM_BY_ID.get(t.teamId) : null);
  return {
    ...t,
    name: meta?.name || 'My team',
    abbr: meta?.abbr || '★',
    logo: meta?.logo || ''
  };
}

/** Default date for a starred team: today if they play, else their next game (else last game). */
export function getMyTeamDefaultDate() {
  const t = parseTeamKey(state.myTeamKey);
  if (!t || !state.enabledLevels.has(t.sportId)) return null;
  const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
  if (!sched) return null;
  const d = findTeamGameDate(sched.gamesByDate, t.teamId, getTodayYMD(), { includeAllTypes: state.includeFullCalendar });
  return d && state.activeDates.includes(d) ? d : null;
}

function addDay(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d + 1, 12);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

let deps = null;
/** Late-bound UI hooks (avoids import cycles with markers/scrubber/detail). */
export function initMyTeam(hooks) {
  deps = hooks;
  dom.myTeamChip?.addEventListener('click', jumpToMyTeam);
  renderMyTeamChip();
}

export async function setMyTeam(key) {
  const next = state.myTeamKey === key ? '' : key;
  state.myTeamKey = next;
  savePrefs(state, { immediate: true });
  const t = parseTeamKey(next);
  if (t && !state.enabledLevels.has(t.sportId)) {
    await toggleLevel(t.sportId, true); // starring a club turns its league on
  }
  renderMyTeamChip();
  syncStarButtons();
  deps?.rerender?.();
  if (next) {
    const info = getMyTeamInfo();
    showToast(`${info?.name || 'Team'} is your team — tap the ★ chip to jump to their next game`, 3200);
  }
}

export function syncStarButtons(root = document) {
  root.querySelectorAll('[data-star-key]').forEach(btn => {
    const on = btn.dataset.starKey === state.myTeamKey;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    const label = btn.dataset.starName || 'team';
    btn.setAttribute('aria-label', on ? `Unstar ${label} (my team)` : `Star ${label} as my team`);
    btn.title = on ? 'My team — click to unstar' : 'Star as my team';
  });
}

/** Delegated click handling for every star button (sidebar rows, drawer). */
export function bindStarButtons(container) {
  container.querySelectorAll('[data-star-key]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation(); // star sits inside a <label>; don't toggle the checkbox
      setMyTeam(btn.dataset.starKey);
    });
  });
  syncStarButtons(container);
}

export function renderMyTeamChip() {
  if (!dom.myTeamChip) return;
  const info = getMyTeamInfo();
  if (!info) {
    dom.myTeamChip.classList.add('hidden');
    return;
  }
  const logoHtml = deps?.logoHtml ? deps.logoHtml(info) : '';
  setHtml(dom.myTeamChip, html`
    <span class="my-team-star">${STAR_ICON_SVG}</span>
    <span class="team-mini-logo-wrap">${logoHtml}</span>
    <span class="my-team-abbr">${info.abbr}</span>
    ${info.sportId !== 1 ? html`<span class="detail-badge badge-level">${getLevelCode(info.sportId)}</span>` : ''}
  `);
  dom.myTeamChip.setAttribute('aria-label', `Jump to ${info.name}'s next game`);
  dom.myTeamChip.dataset.tooltip = `${info.name}: jump to next game`;
  dom.myTeamChip.classList.remove('hidden');
}

/** Header chip: go to the team's next game day, center on that ballpark and open its drawer. */
export async function jumpToMyTeam() {
  const t = parseTeamKey(state.myTeamKey);
  if (!t || !deps) return;
  if (!state.enabledLevels.has(t.sportId)) await toggleLevel(t.sportId, true);
  const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
  if (!sched) return;

  // First tap: today (or the viewed day, if later). Tapping again while already looking at
  // your team's game steps forward to the following game; after the last game it wraps to the next.
  const today = getTodayYMD();
  const viewed = state.selectedDate || today;
  const onTeamGameNow = (sched.gamesByDate[viewed] || []).some(g =>
    (g.home.id === t.teamId || g.away.id === t.teamId) && !isPostponedOrCancelled(g)
  );
  let from = viewed > today ? viewed : today;
  if (onTeamGameNow && viewed >= today && state.activeVenueKey) from = addDay(viewed);
  let target = findTeamGameDate(sched.gamesByDate, t.teamId, from, { includeAllTypes: state.includeFullCalendar });
  if (target && target < from) {
    // Past the last game: wrap around to the team's next game from today
    target = findTeamGameDate(sched.gamesByDate, t.teamId, today, { includeAllTypes: state.includeFullCalendar });
  }
  if (!target) {
    showToast(`No ${state.season} games found for ${getMyTeamInfo()?.name || 'your team'}`);
    return;
  }
  if (state.viewMode !== 'map') deps.setViewMode('map');
  if (target !== state.selectedDate) deps.setDateByYMD(target);

  const grp = state.currentRenderedVenues.find(v =>
    v.type === 'game' && v.entries.some(e => !e.dimmed && gameInvolvesMyTeam(e.game))
  );
  if (grp) {
    deps.openDetailDrawer(grp);
  } else {
    const g = (sched.gamesByDate[target] || []).find(x => x.home.id === t.teamId || x.away.id === t.teamId);
    if (g && isUnplacedGame(g)) {
      showToast(`${getMyTeamInfo()?.name}: ${g.venue.name} (neutral site, location unknown)`, 3600);
    } else if (g && view.map && Number.isFinite(g.venue?.lat) && Number.isFinite(g.venue?.lng)) {
      // Team is filtered out today: still show where they play
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetZoom = Math.max(view.map.getZoom(), 6);
      if (reduced) view.map.setView([g.venue.lat, g.venue.lng], targetZoom, { animate: false });
      else view.map.flyTo([g.venue.lat, g.venue.lng], targetZoom, { duration: 0.6 });
      showToast('Your team is hidden by the current filters', 2800);
    }
  }
}

/** For marker rendering: does this venue group include the starred team? */
export function groupHasMyTeam(games) {
  return Boolean(state.myTeamKey) && games.some(gameInvolvesMyTeam);
}

