import { LEVEL_BY_ID, TEAM_BY_ID, getLevelSource } from './teams.js';

// --------------------------------------------------------------------------
// 3. Pure Date & Formatting Utilities (Timezone-safe)
// --------------------------------------------------------------------------
export function parseYMD(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function formatYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayYMD() {
  return formatYMD(new Date());
}

export function buildDateRange(startYMD, endYMD) {
  const dates = [];
  const cur = parseYMD(startYMD);
  const end = parseYMD(endYMD);
  let safety = 0;
  while (cur <= end && safety < 420) {
    dates.push(formatYMD(cur));
    cur.setDate(cur.getDate() + 1);
    safety++;
  }
  return dates;
}

const dateTimeFormatCache = new Map();

/** Memoized Intl.DateTimeFormat; constructing one per call is expensive in hot loops. */
export function getDateTimeFormat(locale, options) {
  const key = `${locale || ''}|${JSON.stringify(options || {})}`;
  let fmt = dateTimeFormatCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, options);
    dateTimeFormatCache.set(key, fmt);
  }
  return fmt;
}

export function formatDisplayDate(ymd) {
  if (!ymd) return '';
  return getDateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(parseYMD(ymd));
}

export function formatShortDate(ymd) {
  if (!ymd) return '';
  return getDateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric'
  }).format(parseYMD(ymd));
}

// US/Canada state/province -> IANA zone, for venues the API didn't give a zone for (old seasons, NCAA).
// Split-zone states use the zone most of the state's ballparks are in.
const STATE_TIME_ZONES = {
  AL: 'America/Chicago', AK: 'America/Anchorage', AZ: 'America/Phoenix', AR: 'America/Chicago',
  CA: 'America/Los_Angeles', CO: 'America/Denver', CT: 'America/New_York', DE: 'America/New_York',
  DC: 'America/New_York', FL: 'America/New_York', GA: 'America/New_York', HI: 'Pacific/Honolulu',
  ID: 'America/Boise', IL: 'America/Chicago', IN: 'America/Indiana/Indianapolis', IA: 'America/Chicago',
  KS: 'America/Chicago', KY: 'America/New_York', LA: 'America/Chicago', ME: 'America/New_York',
  MD: 'America/New_York', MA: 'America/New_York', MI: 'America/Detroit', MN: 'America/Chicago',
  MS: 'America/Chicago', MO: 'America/Chicago', MT: 'America/Denver', NE: 'America/Chicago',
  NV: 'America/Los_Angeles', NH: 'America/New_York', NJ: 'America/New_York', NM: 'America/Denver',
  NY: 'America/New_York', NC: 'America/New_York', ND: 'America/Chicago', OH: 'America/New_York',
  OK: 'America/Chicago', OR: 'America/Los_Angeles', PA: 'America/New_York', RI: 'America/New_York',
  SC: 'America/New_York', SD: 'America/Chicago', TN: 'America/Chicago', TX: 'America/Chicago',
  UT: 'America/Denver', VT: 'America/New_York', VA: 'America/New_York', WA: 'America/Los_Angeles',
  WV: 'America/New_York', WI: 'America/Chicago', WY: 'America/Denver', PR: 'America/Puerto_Rico',
  ON: 'America/Toronto', QC: 'America/Toronto', BC: 'America/Vancouver', AB: 'America/Edmonton'
};

// States split between two zones: [boundary longitude, zone west of it, zone east of it].
// Approximate lines; good to the county level for every D1 / MiLB park in these states.
const SPLIT_STATE_ZONES = {
  FL: [-85.0, 'America/Chicago', 'America/New_York'],          // Panhandle west of the Apalachicola
  KY: [-85.9, 'America/Chicago', 'America/New_York'],          // Bowling Green/Murray Central; Louisville Eastern
  TN: [-85.6, 'America/Chicago', 'America/New_York'],          // Nashville/Cookeville Central; Chattanooga/Knoxville Eastern
  IN: [-87.2, 'America/Chicago', 'America/Indiana/Indianapolis'], // Evansville corner Central
  MI: [-87.4, 'America/Menominee', 'America/Detroit'],
  TX: [-104.9, 'America/Denver', 'America/Chicago'],           // El Paso Mountain
  KS: [-101.4, 'America/Denver', 'America/Chicago'],
  NE: [-101.0, 'America/Denver', 'America/Chicago'],
  ND: [-101.5, 'America/Denver', 'America/Chicago'],
  SD: [-100.5, 'America/Denver', 'America/Chicago'],
  OR: [-117.5, 'America/Los_Angeles', 'America/Boise'],
  ID: [-116.0, 'America/Los_Angeles', 'America/Boise']         // Panhandle (Moscow) Pacific
};

/** Best-known IANA time zone for a venue ('' when unknown). */
export function venueTimeZone(venue) {
  if (!venue) return '';
  if (venue.tz) return venue.tz;
  const country = venue.country || 'USA';
  if (country !== 'USA' && country !== 'Canada' && country !== 'Puerto Rico') return '';
  const split = SPLIT_STATE_ZONES[venue.state];
  if (split && typeof venue.lng === 'number') {
    // Idaho's Pacific panhandle is north of ~45.5°N; elsewhere use the longitude line alone
    if (venue.state === 'ID') return venue.lat > 45.5 && venue.lng < split[0] + 0.9 ? split[1] : split[2];
    return venue.lng < split[0] ? split[1] : split[2];
  }
  return STATE_TIME_ZONES[venue.state] || '';
}

function isPlaceholderStart(d) {
  // MLB API placeholder for unannounced start times
  return d.getUTCMinutes() === 33;
}

/**
 * First-pitch time in the ballpark's local time ("7:05 PM CDT").
 * Accepts a game object (preferred) or the legacy (isoString, timeTBA) pair.
 * Falls back to the viewer's zone (still labelled) when the ballpark zone is unknown.
 * @param {{ dt?: string, tba?: boolean, venue?: object } | string} gameOrIso
 * @param {boolean | { showZone?: boolean }} [tbaOrOpts]
 */
export function formatLocalFirstPitch(gameOrIso, tbaOrOpts) {
  const isGame = Boolean(gameOrIso) && typeof gameOrIso === 'object';
  const iso = isGame ? gameOrIso.dt : gameOrIso;
  const tba = isGame ? gameOrIso.tba : Boolean(tbaOrOpts);
  const opts = isGame && tbaOrOpts && typeof tbaOrOpts === 'object' ? tbaOrOpts : {};
  const showZone = opts.showZone !== false;

  if (!iso || tba) return 'Time TBD';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || isPlaceholderStart(d)) return 'Time TBD';

  const tz = isGame ? venueTimeZone(gameOrIso.venue) : '';
  const fmt = { hour: 'numeric', minute: '2-digit' };
  if (showZone) fmt.timeZoneName = 'short';
  try {
    return getDateTimeFormat(undefined, tz ? { ...fmt, timeZone: tz } : fmt).format(d);
  } catch {
    // Unknown zone id in this browser: fall back to the viewer's zone
    return getDateTimeFormat(undefined, fmt).format(d);
  }
}

/** Local hour (0-23) of first pitch at the ballpark, or null if unknown. */
export function getBallparkLocalHour(game) {
  if (!game?.dt || game.tba) return null;
  const d = new Date(game.dt);
  if (Number.isNaN(d.getTime()) || isPlaceholderStart(d)) return null;
  const tz = venueTimeZone(game.venue);
  if (!tz) return d.getHours();
  try {
    const h = getDateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(d);
    return Number.parseInt(h, 10) % 24;
  } catch {
    return d.getHours();
  }
}

export function teamKey(sportId, teamId) {
  return `${sportId}_${teamId}`;
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function isSafeHttpsUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeHexColor(color, fallback = '#52525b') {
  return HEX_COLOR_RE.test(color) ? color : fallback;
}

export function teamLogoUrl(teamId, sportId = 1, customLogo = '') {
  if (isSafeHttpsUrl(customLogo)) return customLogo;
  const src = getLevelSource(sportId);
  return src.logoUrl ? src.logoUrl(teamId) : `https://www.mlbstatic.com/team-logos/${teamId}.svg`;
}

export function getTeamHomepageUrl(teamId, parentOrgId) {
  const direct = TEAM_BY_ID.get(teamId);
  if (direct?.slug) return `https://www.mlb.com/${direct.slug}`;
  const parent = parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null;
  if (parent?.slug) return `https://www.mlb.com/${parent.slug}`;
  return '';
}

export function getTeamAccentColor(teamId, parentOrgId, customColor = '') {
  if (customColor) return sanitizeHexColor(customColor);
  const direct = TEAM_BY_ID.get(teamId);
  if (direct) return sanitizeHexColor(direct.color);
  const parent = parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null;
  if (parent) return sanitizeHexColor(parent.color);
  return '#52525b';
}

export function getTeamHomeAwayColors(teamId, parentOrgId) {
  const meta = TEAM_BY_ID.get(teamId) || (parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null);
  if (meta) {
    return {
      home: meta.color,
      away: meta.altColor || '#38bdf8'
    };
  }
  return { home: '#22c55e', away: '#38bdf8' };
}

export function getLevelCode(sportId) {
  return LEVEL_BY_ID.get(sportId)?.code || 'MLB';
}

export function getLevelLabel(sportId) {
  return LEVEL_BY_ID.get(sportId)?.label || 'MLB';
}

// Tiny auto-escaping HTML templating helper.
//
//   html`<b>${userText}</b>`            -> interpolated values are escaped
//   html`<ul>${items.map(i => html`<li>${i}</li>`)}</ul>`   -> nested SafeHtml / arrays are kept as-is
//   raw('<svg>…</svg>')                  -> explicit opt-out for trusted static markup
//   setHtml(el, html`…`)                 -> the only sanctioned way to write innerHTML
//
// Anything that is not a SafeHtml is escaped, so forgetting to sanitise an API string
// is no longer possible by default.

export class SafeHtml {
  /** @param {string} value */
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Mark a trusted string as already-safe markup. */
export function raw(str) {
  return new SafeHtml(String(str ?? ''));
}

function renderValue(v) {
  if (v instanceof SafeHtml) return v.value;
  if (Array.isArray(v)) return v.map(renderValue).join('');
  if (v === null || v === undefined || v === false) return '';
  return escapeHtml(v);
}

/** Tagged template: escapes every interpolation unless it is SafeHtml. */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) {
    out += renderValue(values[i]) + strings[i + 1];
  }
  return new SafeHtml(out);
}

/** Replace an element's content with SafeHtml. Throws on plain strings. */
export function setHtml(el, safe) {
  if (!(safe instanceof SafeHtml)) {
    throw new TypeError('setHtml expects SafeHtml; build it with html`…` or raw()');
  }
  el.innerHTML = safe.value;
}

export function clearHtml(el) {
  el.textContent = '';
}
