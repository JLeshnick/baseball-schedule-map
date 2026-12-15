#!/usr/bin/env node
/**
 * Fills gaps in data/venues/ncaa_d1.json (ESPN team id -> home ballpark) for every NCAA D1 team
 * that hosted a game in a season.
 *
 * Why: ESPN's college-baseball API never returns venue coordinates, so fetch-ncaa-d1.mjs can only
 * place games for teams in this dictionary. This one-off builder looks each missing home team up on
 * English Wikipedia: "<Team> baseball" infobox -> `stadium`/`ballpark` link -> that page's coordinates.
 * If the stadium has no coordinates, it falls back to the `university` page (campus) coordinates.
 *
 * Curated entries (no `src` field) are never overwritten. Generated entries carry
 *   "src": "wikipedia-stadium" | "wikipedia-campus"
 * so they can be reviewed and hand-corrected (delete `src` after verifying to "pin" an entry).
 *
 * Usage:
 *   node scripts/build-ncaa-venues.mjs --season 2026            # add missing teams
 *   node scripts/build-ncaa-venues.mjs --season 2026 --dry-run  # report only
 *   node scripts/build-ncaa-venues.mjs --season 2026 --refresh  # also re-resolve generated entries
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const venuesPath = path.join(root, 'data', 'venues', 'ncaa_d1.json');

const args = process.argv.slice(2);
const getArg = (flag, fallback = null) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};
const season = Number(getArg('--season', String(new Date().getFullYear())));
const dryRun = args.includes('--dry-run');
const refresh = args.includes('--refresh');

const HEADERS = {
  'User-Agent': 'BaseballScheduleMapVenueBuilder/1.0 (static-site data script; low volume)',
  'Api-User-Agent': 'BaseballScheduleMapVenueBuilder/1.0'
};
const WIKI_API = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&maxlag=5&';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const US_STATES = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT',
  Delaware: 'DE', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA',
  Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI',
  Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV',
  'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC',
  'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
  'District of Columbia': 'DC', 'D.C.': 'DC', 'Washington, D.C.': 'DC', 'New York City': 'NY'
};

// Infobox location lines that don't parse to "City, State" (verified against OpenStreetMap).
const LOCATION_OVERRIDES = {
  '195': { city: 'Queens', state: 'NY' },
  '284': { city: 'New York', state: 'NY' }
};

async function fetchJson(url, { headers = {}, attempts = 5 } = {}) {
  for (let a = 0; a < attempts; a++) {
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (res.ok) {
      try {
        const json = JSON.parse(text);
        if (json?.error?.code === 'maxlag') throw new Error('maxlag');
        return json;
      } catch {
        // fall through to retry (HTML rate-limit page or maxlag)
      }
    }
    await sleep(3000 * (a + 1));
  }
  throw new Error(`Failed after ${attempts} attempts: ${url.slice(0, 120)}`);
}

const wiki = q => fetchJson(WIKI_API + q, { headers: HEADERS });

function formatYMD(d) {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

/** Every team that is the home side of a non-neutral game this season (with game counts). */
async function listHomeTeams() {
  const dates = [];
  for (let d = new Date(season, 1, 13, 12); d <= new Date(season, 5, 25, 12); d.setDate(d.getDate() + 1)) {
    dates.push(formatYMD(d));
  }
  const teams = new Map();
  let cursor = 0;
  async function worker() {
    while (cursor < dates.length) {
      const ds = dates[cursor++];
      let data;
      try {
        data = await fetchJson(`https://site.api.espn.com/apis/site/v2/sports/baseball/college-baseball/scoreboard?dates=${ds}&limit=500`);
      } catch (err) {
        console.warn(`Skipping ${ds}: ${err.message}`);
        continue;
      }
      for (const ev of data?.events || []) {
        const comp = ev.competitions?.[0];
        if (!comp) continue;
        const home = comp.competitors?.find(c => c.homeAway === 'home')?.team;
        if (!home?.id) continue;
        const id = String(home.id);
        const entry = teams.get(id) || { id, displayName: home.displayName, location: home.location, games: 0 };
        entry.games++;
        teams.set(id, entry);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  return teams;
}

/** Pull `| key = value` from an infobox (first match). */
function infoboxField(wikitext, keys) {
  for (const k of keys) {
    const m = wikitext.match(new RegExp(`^\\s*\\|\\s*${k}\\s*=\\s*(.+)$`, 'im'));
    if (m && m[1].trim()) return m[1].trim();
  }
  return '';
}

function firstLinkTarget(value) {
  const m = value.match(/\[\[([^|\]#]+)/);
  return m ? m[1].trim() : '';
}

function plainText(value) {
  return value
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCityState(value) {
  const text = plainText(value).replace(/^\|.*$/, '');
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const stateName = parts[parts.length - 1];
    const state = US_STATES[stateName] || (/^[A-Z]{2}$/.test(stateName) ? stateName : '');
    // "Tampa, Florida, U.S." -> state is the second-to-last part
    if (!state && parts.length >= 3) {
      const alt = parts[parts.length - 2];
      return { city: parts[0], state: US_STATES[alt] || '' };
    }
    return { city: parts[0], state };
  }
  return { city: text, state: '' };
}

/** Batch: titles -> { title -> { wikitext, coords } } following redirects. */
async function fetchPages(titles, { content = true } = {}) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 20) {
    const chunk = titles.slice(i, i + 20);
    const props = content ? 'revisions|coordinates' : 'coordinates';
    const base = `action=query&prop=${props}&colimit=max&coprimary=primary${content ? '&rvprop=content&rvslots=main' : ''}&redirects=1&titles=${encodeURIComponent(chunk.join('|'))}`;
    // prop=coordinates / revisions paginate across pages; follow `continue` until the batch is complete
    const merged = new Map();
    const alias = new Map();
    let cont = '';
    do {
      const r = await wiki(base + cont);
      for (const n of r.query?.normalized || []) alias.set(n.to, n.from);
      for (const n of r.query?.redirects || []) alias.set(n.to, alias.get(n.from) || n.from);
      for (const p of r.query?.pages || []) {
        if (p.missing) continue;
        const rec = merged.get(p.title) || { title: p.title, wikitext: '', coords: null };
        const wt = p.revisions?.[0]?.slots?.main?.content;
        if (wt) rec.wikitext = wt;
        if (p.coordinates?.[0]) rec.coords = { lat: p.coordinates[0].lat, lng: p.coordinates[0].lon };
        merged.set(p.title, rec);
      }
      cont = r.continue ? '&' + new URLSearchParams(r.continue).toString() : '';
      await sleep(400);
    } while (cont);
    for (const [title, rec] of merged) {
      out.set(title, rec);
      if (alias.has(title)) out.set(alias.get(title), rec);
    }
  }
  return out;
}

/** Wikipedia search fallback when "<displayName> baseball" isn't an article title. */
async function searchTeamArticle(team) {
  const r = await wiki(`action=query&list=search&srlimit=3&srsearch=${encodeURIComponent(`${team.displayName} baseball college team`)}`);
  await sleep(400);
  const hit = (r.query?.search || []).find(h => /baseball$/i.test(h.title) && !/^\d{4} /.test(h.title));
  return hit?.title || '';
}

// ESPN display name -> Wikipedia article, where "<displayName> baseball" doesn't exist and search misses.
const TEAM_ARTICLE_OVERRIDES = {
  '309': 'Southeastern Louisiana Lions baseball',
  '107': 'Miami RedHawks baseball',
  '379': 'LIU Sharks baseball',
  '271': 'Appalachian State Mountaineers baseball'
};

// Last resort for venues with no Wikipedia coordinates (from OpenStreetMap Nominatim, Dec 2026).
const MANUAL_VENUES = {
  '129699': { name: 'Cole Field', city: 'Carrollton', state: 'GA', lat: 33.57437, lng: -85.10324, src: 'manual-osm' },
  '844': { name: 'SMU Baseball Field', city: 'Lacey', state: 'WA', lat: 47.04243, lng: -122.81705, src: 'manual-osm-campus' },
  // Wikipedia's coordinates for Smithson Field point to rural New Jersey
  '425': { name: 'John W. Smithson Field', city: 'Merion Station', state: 'PA', lat: 39.99575, lng: -75.24549, src: 'manual-osm' }
};

// Wikipedia conference names -> the short labels used for sidebar grouping.
const CONF_LABELS = [
  [/^southeastern conference$|^sec$/i, 'SEC'], [/^atlantic coast/i, 'ACC'], [/^big ten/i, 'Big Ten'],
  [/^big 12/i, 'Big 12'], [/^big east/i, 'Big East'], [/^big west/i, 'Big West'], [/^big south/i, 'Big South'],
  [/^sun belt/i, 'Sun Belt'], [/^(the )?american( athletic)?( conference)?$/i, 'American'],
  [/^conference usa|^c-usa/i, 'C-USA'], [/^mountain west/i, 'Mountain West'], [/^west coast conference|^wcc$/i, 'WCC'],
  [/^western athletic|^wac$/i, 'WAC'], [/^coastal athletic|^colonial athletic|^caa$/i, 'CAA'],
  [/^atlantic sun|^asun/i, 'ASUN'], [/^atlantic 10|^a-10$/i, 'Atlantic 10'], [/^america east/i, 'America East'],
  [/^horizon/i, 'Horizon'], [/^ivy/i, 'Ivy League'], [/^metro atlantic|^maac$|^metro$/i, 'MAAC'],
  [/^mid.american|^mac$/i, 'MAC'], [/^missouri valley|^mvc$/i, 'Missouri Valley'],
  [/^northeast( conference)?$|^nec$/i, 'NEC'], [/^ohio valley/i, 'Ohio Valley'], [/^patriot/i, 'Patriot League'],
  [/^southern( conference)?$|^socon$/i, 'SoCon'], [/^southland/i, 'Southland'],
  [/^southwestern athletic|^swac$/i, 'SWAC'], [/^summit/i, 'Summit League'], [/^mid-eastern|^meac$/i, 'MEAC'],
  [/^pac-12|^pacific-12/i, 'Pac-12'], [/^united athletic|^uac$/i, 'UAC'], [/^independent/i, 'Independent']
];

function shortConference(raw) {
  const text = plainText(raw).replace(/\s*\(.*$/, '').replace(/[–—]/g, '-').trim();
  if (!text) return '';
  for (const [re, label] of CONF_LABELS) if (re.test(text)) return label;
  return text;
}

const inUSBounds = c => c && c.lat > 18 && c.lat < 72 && c.lng > -170 && c.lng < -65;

async function main() {
  const venues = JSON.parse(fs.readFileSync(venuesPath, 'utf8'));
  console.log(`Listing ${season} home teams from ESPN…`);
  const homeTeams = await listHomeTeams();

  const targets = [...homeTeams.values()].filter(t => {
    const existing = venues[t.id];
    if (!existing) return true;
    return refresh && existing.src;
  });
  console.log(`${homeTeams.size} home teams; ${targets.length} to resolve.`);

  // 1) Team articles
  const titleFor = new Map(targets.map(t => [t.id, TEAM_ARTICLE_OVERRIDES[t.id] || `${t.displayName} baseball`]));
  const teamPages = await fetchPages([...titleFor.values()]);
  for (const t of targets) {
    if (!teamPages.has(titleFor.get(t.id))) {
      const found = await searchTeamArticle(t);
      if (found) {
        titleFor.set(t.id, found);
        const extra = await fetchPages([found]);
        for (const [k, v] of extra) teamPages.set(k, v);
      }
    }
  }

  // 2) Stadium + university articles named in the infoboxes
  const plan = new Map();
  for (const t of targets) {
    const page = teamPages.get(titleFor.get(t.id));
    if (!page) continue;
    const stadiumRaw = infoboxField(page.wikitext, ['stadium', 'ballpark', 'venue']);
    const uniRaw = infoboxField(page.wikitext, ['university', 'school', 'college']);
    const locRaw = infoboxField(page.wikitext, ['location', 'city']);
    const confRaw = infoboxField(page.wikitext, ['conference']);
    plan.set(t.id, {
      teamTitle: page.title,
      stadiumTitle: firstLinkTarget(stadiumRaw),
      stadiumName: plainText(stadiumRaw).replace(/\s*\(.*$/, ''),
      uniTitle: firstLinkTarget(uniRaw) || plainText(uniRaw),
      loc: LOCATION_OVERRIDES[t.id] || parseCityState(locRaw),
      conf: shortConference(confRaw)
    });
  }
  const linked = new Set();
  for (const p of plan.values()) {
    if (p.stadiumTitle) linked.add(p.stadiumTitle);
    if (p.uniTitle) linked.add(p.uniTitle);
  }
  const linkedPages = await fetchPages([...linked], { content: false });

  // 3) Resolve
  const report = { stadium: 0, campus: 0, unresolved: [] };
  const next = { ...venues };
  for (const t of targets) {
    const p = plan.get(t.id);
    if (MANUAL_VENUES[t.id]) {
      const conf = (p ? p.conf : '') || venues[t.id]?.conf || 'NCAA Division I';
      next[t.id] = { conf, ...MANUAL_VENUES[t.id] };
      report.stadium++;
      continue;
    }
    if (!p) {
      report.unresolved.push(`${t.id}:${t.displayName} (no Wikipedia team article)`);
      continue;
    }
    const stadium = p.stadiumTitle ? linkedPages.get(p.stadiumTitle) : null;
    const uni = p.uniTitle ? linkedPages.get(p.uniTitle) : null;
    let coords = null;
    let src = '';
    if (inUSBounds(stadium?.coords)) {
      coords = stadium.coords;
      src = 'wikipedia-stadium';
      report.stadium++;
    } else if (inUSBounds(uni?.coords)) {
      coords = uni.coords;
      src = 'wikipedia-campus';
      report.campus++;
    } else {
      report.unresolved.push(`${t.id}:${t.displayName} (no coordinates on "${p.stadiumTitle || '-'}" / "${p.uniTitle || '-'}")`);
      continue;
    }
    next[t.id] = {
      name: p.stadiumName || stadium?.title || `${t.location} Baseball Field`,
      city: p.loc.city,
      state: p.loc.state,
      lat: Number(coords.lat.toFixed(5)),
      lng: Number(coords.lng.toFixed(5)),
      conf: p.conf || venues[t.id]?.conf || 'NCAA Division I',
      src,
      wiki: p.teamTitle
    };
  }

  const missingGames = report.unresolved.reduce((s, line) => s + (homeTeams.get(line.split(':')[0])?.games || 0), 0);
  console.log(`Resolved: ${report.stadium} via stadium page, ${report.campus} via campus. Unresolved: ${report.unresolved.length} teams (${missingGames} home games).`);
  if (report.unresolved.length) console.log(report.unresolved.map(s => `  - ${s}`).join('\n'));

  if (dryRun) return;
  // Stable, readable output: curated (no src) first in original order, then generated sorted by id
  const curatedIds = Object.keys(next).filter(id => !next[id].src && venues[id]);
  const generatedIds = Object.keys(next).filter(id => !curatedIds.includes(id)).sort((a, b) => Number(a) - Number(b));
  // One label per conference everywhere (also normalizes hand-entered labels like "Mid–American")
  for (const id of Object.keys(next)) {
    if (next[id].conf) next[id].conf = shortConference(next[id].conf) || next[id].conf;
  }
  // Exact IANA time zone per park (ESPN gives none; state-level guesses are wrong in split states,
  // e.g. Cookeville TN is Central but Chattanooga is Eastern). Open-Meteo: free, no key.
  let tzLookups = 0;
  for (const id of Object.keys(next)) {
    const v = next[id];
    if (v.tz && !refresh) continue;
    try {
      const r = await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${v.lat}&longitude=${v.lng}&current=temperature_2m&timezone=auto`);
      if (r?.timezone && r.timezone !== 'GMT') {
        v.tz = r.timezone;
        tzLookups++;
      }
    } catch (err) {
      console.warn(`No time zone for ${id} (${v.name}): ${err.message}`);
    }
    await sleep(120);
  }
  console.log(`Time zones looked up: ${tzLookups}.`);
  const lines = [...curatedIds, ...generatedIds].map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(next[id])}`);
  fs.writeFileSync(venuesPath, `{\n${lines.join(',\n')}\n}\n`);
  console.log(`Wrote ${venuesPath} (${curatedIds.length + generatedIds.length} teams).`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
