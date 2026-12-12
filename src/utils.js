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

export function formatDisplayDate(ymd) {
  if (!ymd) return '';
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(parseYMD(ymd));
}

export function formatShortDate(ymd) {
  if (!ymd) return '';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric'
  }).format(parseYMD(ymd));
}

export function formatLocalFirstPitch(isoString, timeTBA) {
  if (!isoString || timeTBA) return 'Time TBD';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Time TBD';
  // MLB API placeholder for unannounced start times
  if (d.getUTCMinutes() === 33) return 'Time TBD';
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  }).format(d);
}

export function teamKey(sportId, teamId) {
  return `${sportId}_${teamId}`;
}

export function teamLogoUrl(teamId, sportId = 1, customLogo = '') {
  if (customLogo) return customLogo;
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
  if (customColor) return customColor;
  const direct = TEAM_BY_ID.get(teamId);
  if (direct) return direct.color;
  const parent = parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null;
  if (parent) return parent.color;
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
