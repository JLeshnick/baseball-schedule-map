// --------------------------------------------------------------------------
// Persistent user preferences (filters + My Team) in one versioned localStorage key.
//
// Pure helpers (serialize/deserialize) are DOM-free and unit-tested; the load/save
// wrappers are no-ops when storage is unavailable. Share URLs stay date-only.
// --------------------------------------------------------------------------
import { LEVEL_BY_ID, MLB_TEAMS } from './teams.js';

export const PREFS_KEY = 'baseball_sched_prefs';
export const PREFS_VERSION = 1;

const VALID_DN = new Set(['all', 'day', 'night']);
const MLB_IDS = new Set(MLB_TEAMS.map(t => t.id));
const TEAM_KEY_RE = /^\d+_\d+$/;

/** Default filter state (what a first-time visitor sees). */
export function defaultFilterPrefs() {
  return {
    enabledLevels: [1],
    selectedOrgs: MLB_TEAMS.map(t => t.id),
    milbOverrides: [],
    includeFullCalendar: false,
    dayNightFilter: 'all',
    showTravelRoutes: false,
    showOffDayTeams: false,
    dimUnselected: false
  };
}

/** Snapshot the persistable parts of app state. */
export function serializePrefs(state) {
  return {
    v: PREFS_VERSION,
    filters: {
      enabledLevels: Array.from(state.enabledLevels),
      selectedOrgs: Array.from(state.selectedOrgs),
      milbOverrides: Array.from(state.milbOverrides.entries()),
      includeFullCalendar: Boolean(state.includeFullCalendar),
      dayNightFilter: state.dayNightFilter,
      showTravelRoutes: Boolean(state.showTravelRoutes),
      showOffDayTeams: Boolean(state.showOffDayTeams),
      dimUnselected: Boolean(state.dimUnselected)
    },
    myTeam: state.myTeamKey || ''
  };
}

/**
 * Validate a stored blob. Unknown leagues/teams and malformed values are dropped;
 * anything missing falls back to defaults. Never throws.
 * @returns {{ filters: ReturnType<typeof defaultFilterPrefs>, myTeam: string }}
 */
export function deserializePrefs(raw) {
  const out = { filters: defaultFilterPrefs(), myTeam: '' };
  if (!raw || typeof raw !== 'object' || raw.v !== PREFS_VERSION) return out;

  const f = raw.filters && typeof raw.filters === 'object' ? raw.filters : {};
  const d = out.filters;

  if (Array.isArray(f.enabledLevels)) {
    const levels = f.enabledLevels.map(Number).filter(id => LEVEL_BY_ID.has(id));
    if (levels.length > 0) d.enabledLevels = Array.from(new Set(levels));
  }
  if (Array.isArray(f.selectedOrgs)) {
    d.selectedOrgs = Array.from(new Set(f.selectedOrgs.map(Number).filter(id => MLB_IDS.has(id))));
  }
  if (Array.isArray(f.milbOverrides)) {
    d.milbOverrides = f.milbOverrides.filter(
      e => Array.isArray(e) && e.length === 2 && typeof e[0] === 'string' && TEAM_KEY_RE.test(e[0]) && typeof e[1] === 'boolean'
    );
  }
  for (const k of ['includeFullCalendar', 'showTravelRoutes', 'showOffDayTeams', 'dimUnselected']) {
    if (typeof f[k] === 'boolean') d[k] = f[k];
  }
  if (VALID_DN.has(f.dayNightFilter)) d.dayNightFilter = f.dayNightFilter;

  if (typeof raw.myTeam === 'string' && TEAM_KEY_RE.test(raw.myTeam)) {
    const sp = Number(raw.myTeam.split('_')[0]);
    if (LEVEL_BY_ID.has(sp)) out.myTeam = raw.myTeam;
  }
  return out;
}

/** Apply validated prefs onto the live state object. */
export function applyPrefsToState(state, prefs) {
  const f = prefs.filters;
  state.enabledLevels = new Set(f.enabledLevels);
  state.selectedOrgs = new Set(f.selectedOrgs);
  state.milbOverrides = new Map(f.milbOverrides);
  state.includeFullCalendar = f.includeFullCalendar;
  state.dayNightFilter = f.dayNightFilter;
  state.showTravelRoutes = f.showTravelRoutes;
  state.showOffDayTeams = f.showOffDayTeams;
  state.dimUnselected = f.dimUnselected;
  state.myTeamKey = prefs.myTeam;
}

/** True when the filters differ from a first-time visit (drives the "Reset filters" button). */
export function filtersAreCustomized(state) {
  const d = defaultFilterPrefs();
  const s = serializePrefs(state).filters;
  return (
    s.enabledLevels.length !== 1 || s.enabledLevels[0] !== 1 ||
    s.selectedOrgs.length !== d.selectedOrgs.length ||
    s.milbOverrides.length > 0 ||
    s.includeFullCalendar || s.dayNightFilter !== 'all' ||
    s.showTravelRoutes || s.showOffDayTeams || s.dimUnselected
  );
}

export function loadPrefs() {
  try {
    if (typeof localStorage === 'undefined') return deserializePrefs(null);
    return deserializePrefs(JSON.parse(localStorage.getItem(PREFS_KEY) || 'null'));
  } catch {
    return deserializePrefs(null);
  }
}

let saveTimer = null;

/** Debounced save so rapid checkbox clicks write once. */
export function savePrefs(state, { immediate = false } = {}) {
  const write = () => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(PREFS_KEY, JSON.stringify(serializePrefs(state)));
    } catch {
      // Storage full / disabled: preferences just won't persist
    }
  };
  clearTimeout(saveTimer);
  if (immediate) write();
  else saveTimer = setTimeout(write, 200);
}
