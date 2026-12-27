import { state, getInitialSeason } from './state.js';
import { formatYMD, parseYMD } from './utils.js';

// Pure (DOM-free) encode/decode of the shareable URL state. Unit-tested in test/urlcodec.test.js.
// Kept intentionally clean and friendly: just the root URL or ?date=YYYY-MM-DD.

const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parse a query string into a validated partial state. Unknown / malformed values are dropped.
 * @param {string} search e.g. location.search
 */
export function decodeUrlState(search) {
  const p = new URLSearchParams(search);
  const out = {};

  const date = p.get('date');
  if (date && YMD_RE.test(date) && formatYMD(parseYMD(date)) === date) {
    const year = Number.parseInt(date.slice(0, 4), 10);
    if (year >= 2005 && year <= 2100) {
      out.date = date;
      out.season = year;
    }
  }

  return out;
}

/**
 * Serialise a snapshot to a clean query string (no leading "?"): just date=YYYY-MM-DD, or empty for root.
 * @param {object} snap
 */
export function encodeUrlState(snap) {
  const p = new URLSearchParams();
  if (snap?.date && YMD_RE.test(snap.date)) {
    p.set('date', snap.date);
  }
  return p.toString();
}

function snapshotFromState() {
  return {
    date: state.selectedDate
  };
}

/** Apply a decoded URL state onto app state. Resets omitted params to defaults so popstate works cleanly. */
export function applyUrlState(search = window.location.search) {
  const u = decodeUrlState(search);

  state.season = u.season || getInitialSeason();
  state.pendingUrlDate = u.date || null;

  return u;
}

let syncTimer = null;

/** Debounced history.replaceState so the address bar reflects only ?date=YYYY-MM-DD (or root). */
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
