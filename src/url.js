import { LEVEL_BY_ID } from './teams.js';
import { state, getInitialSeason } from './state.js';

// Pure (DOM-free) encode/decode of the shareable URL state. Unit-tested in test/urlcodec.test.js.
// Intentionally kept short and readable: season, date, and active league levels only.
//
//   ?season=2026&date=2026-07-04&levels=1,11

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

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

  return out;
}

/**
 * Serialise a snapshot to a short query string (no leading "?"). Default MLB-only level is omitted.
 * @param {object} snap
 */
export function encodeUrlState(snap) {
  const p = new URLSearchParams();
  if (snap.season) p.set('season', String(snap.season));
  if (snap.date) p.set('date', snap.date);

  const levels = Array.from(snap.levels || []).sort((a, b) => a - b);
  if (levels.length > 0 && !(levels.length === 1 && levels[0] === 1)) {
    p.set('levels', levels.join(','));
  }

  return p.toString();
}

function snapshotFromState() {
  return {
    season: state.season,
    date: state.selectedDate,
    levels: state.enabledLevels
  };
}

/** Apply a decoded URL state onto app state. Resets omitted params to defaults so popstate works cleanly. */
export function applyUrlState(search = window.location.search) {
  const u = decodeUrlState(search);

  state.season = u.season || getInitialSeason();
  state.enabledLevels = new Set(u.levels || [1]);
  state.pendingUrlDate = u.date || null;

  return u;
}

let syncTimer = null;

/** Debounced history.replaceState so the address bar reflects season, date, and active levels. */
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
