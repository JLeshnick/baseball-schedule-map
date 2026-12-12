import { MLB_TEAMS, LEVEL_BY_ID } from './teams.js';
import { state, dom, view, getInitialSeason } from './state.js';

// Pure (DOM-free) encode/decode of the shareable URL state. Unit-tested in test/urlcodec.test.js.
//
//   ?season=2026&date=2026-07-04&levels=1,11&orgs=147,121&team=1_147
//   &full=1&travel=1&offday=1&dim=1&map=39.4,-96.2,4

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALL_ORG_IDS = MLB_TEAMS.map(t => t.id);

function parseIntList(raw) {
  return String(raw || '')
    .split(',')
    .map(s => Number.parseInt(s, 10))
    .filter(n => Number.isFinite(n));
}

/**
 * Parse a query string into a validated partial state. Unknown / malformed values are dropped.
 * @param {string} search e.g. location.search
 */
export function decodeUrlState(search) {
  const p = new URLSearchParams(search);
  const out = {};

  const season = Number.parseInt(p.get('season') || '', 10);
  if (season >= 1990 && season <= 2100) out.season = season;

  const date = p.get('date');
  if (date && YMD_RE.test(date) && !Number.isNaN(Date.parse(date))) out.date = date;

  const levels = parseIntList(p.get('levels')).filter(id => LEVEL_BY_ID.has(id));
  if (levels.length > 0) out.levels = Array.from(new Set(levels));

  if (p.has('orgs')) {
    const orgs = parseIntList(p.get('orgs')).filter(id => ALL_ORG_IDS.includes(id));
    out.orgs = Array.from(new Set(orgs));
  }

  const team = p.get('team');
  if (team && /^\d+_\d+$/.test(team)) out.team = team;

  const milbRaw = p.get('milb');
  if (milbRaw) {
    const milb = [];
    for (const part of milbRaw.split(',')) {
      const [idStr, valStr] = part.split(':');
      const id = Number.parseInt(idStr, 10);
      if (Number.isFinite(id) && id > 0 && (valStr === '0' || valStr === '1')) {
        milb.push([id, valStr === '1']);
      }
    }
    if (milb.length > 0) out.milb = milb;
  }

  const venue = p.get('venue');
  if (venue && /^(v|off)-[\w.-]+$/.test(venue)) out.venue = venue;

  const dn = p.get('dn');
  if (dn === 'day' || dn === 'night') out.dn = dn;

  for (const [param, key] of [['full', 'full'], ['travel', 'travel'], ['offday', 'offday'], ['dim', 'dim']]) {
    if (p.get(param) === '1') out[key] = true;
  }

  const map = (p.get('map') || '').split(',').map(Number);
  if (map.length === 3 && map.every(Number.isFinite) && Math.abs(map[0]) <= 90 && Math.abs(map[1]) <= 180) {
    out.map = { lat: map[0], lng: map[1], zoom: Math.min(16, Math.max(2, map[2])) };
  }

  return out;
}

/**
 * Serialise a snapshot to a query string (no leading "?"). Defaults are omitted to keep URLs short.
 * @param {object} snap
 */
export function encodeUrlState(snap) {
  const p = new URLSearchParams();
  if (snap.season) p.set('season', String(snap.season));
  if (snap.date) p.set('date', snap.date);

  const levels = Array.from(snap.levels || []).sort((a, b) => a - b);
  if (levels.length > 0 && !(levels.length === 1 && levels[0] === 1)) p.set('levels', levels.join(','));

  const orgs = Array.from(snap.orgs || []);
  if (orgs.length !== ALL_ORG_IDS.length) p.set('orgs', orgs.sort((a, b) => a - b).join(','));

  if (snap.team) p.set('team', snap.team);
  if (snap.milb && snap.milb.size > 0) {
    const entries = Array.from(snap.milb.entries())
      .sort(([a], [b]) => a - b)
      .map(([id, on]) => `${id}:${on ? '1' : '0'}`);
    p.set('milb', entries.join(','));
  }
  if (snap.venue) p.set('venue', snap.venue);
  if (snap.dn && snap.dn !== 'all') p.set('dn', snap.dn);
  if (snap.full) p.set('full', '1');
  if (snap.travel) p.set('travel', '1');
  if (snap.offday) p.set('offday', '1');
  if (snap.dim) p.set('dim', '1');

  if (snap.map) {
    p.set('map', `${snap.map.lat.toFixed(3)},${snap.map.lng.toFixed(3)},${snap.map.zoom}`);
  }
  return p.toString();
}

// --------------------------------------------------------------------------
// Shareable URL state (query string). Pure encode/decode helpers + thin glue.
//
//   ?season=2026&date=2026-07-04&levels=1,11&orgs=147,121&team=1_147
//   &full=1&travel=1&offday=1&dim=1&map=39.4,-96.2,4
// --------------------------------------------------------------------------

function snapshotFromState() {
  const snap = {
    season: state.season,
    date: state.selectedDate,
    levels: state.enabledLevels,
    orgs: state.selectedOrgs,
    team: state.fullSeasonRouteTeamKey,
    milb: state.milbOverrides,
    venue: state.activeVenueKey,
    dn: state.dayNightFilter,
    full: state.includeFullCalendar,
    travel: state.showTravelRoutes,
    offday: state.showOffDayTeams,
    dim: state.dimUnselected
  };
  if (view.map && state.mapMovedByUser) {
    const c = view.map.getCenter();
    snap.map = { lat: c.lat, lng: c.lng, zoom: view.map.getZoom() };
  }
  return snap;
}

/** Apply a decoded URL state onto app state + form controls. Resets omitted params to defaults so popstate works cleanly. */
export function applyUrlState(search = window.location.search) {
  const u = decodeUrlState(search);

  state.season = u.season || getInitialSeason();
  state.enabledLevels = new Set(u.levels || [1]);
  state.selectedOrgs = new Set(u.orgs ?? ALL_ORG_IDS);
  state.fullSeasonRouteTeamKey = u.team || '';
  state.milbOverrides = new Map(u.milb || []);
  state.pendingUrlVenueKey = u.venue || null;
  state.dayNightFilter = u.dn || 'all';
  state.includeFullCalendar = Boolean(u.full);
  state.showTravelRoutes = Boolean(u.travel);
  state.showOffDayTeams = Boolean(u.offday);
  state.dimUnselected = Boolean(u.dim);
  state.pendingUrlDate = u.date || null;
  state.pendingMapView = u.map || null;
  state.mapMovedByUser = Boolean(u.map);

  if (dom.toggleFullCalendar) dom.toggleFullCalendar.checked = state.includeFullCalendar;
  if (dom.toggleTravelRoutes) dom.toggleTravelRoutes.checked = state.showTravelRoutes;
  if (dom.toggleOffDayTeams) dom.toggleOffDayTeams.checked = state.showOffDayTeams;
  if (dom.toggleDimUnselected) dom.toggleDimUnselected.checked = state.dimUnselected;

  return u;
}

let syncTimer = null;

/** Debounced history.replaceState so the address bar always reflects the current view. */
export function scheduleUrlSync() {
  if (window.location.protocol === 'file:') return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    try {
      const qs = encodeUrlState(snapshotFromState());
      const next = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
      if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(null, '', next);
      }
    } catch {
      // history API unavailable (e.g. sandboxed iframe) — non-fatal
    }
  }, 250);
}
