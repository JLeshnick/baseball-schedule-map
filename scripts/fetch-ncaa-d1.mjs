#!/usr/bin/env node
/**
 * Fetches NCAA Division I College Baseball schedules from ESPN's public scoreboard API,
 * joins home teams against data/venues/ncaa_d1.json, and writes data/<season>_ncaa_d1.json
 * in the normalized Baseball Schedule Map schema.
 *
 * Usage:
 *   node scripts/fetch-ncaa-d1.mjs --season 2026
 *   node scripts/fetch-ncaa-d1.mjs --season 2026 --rolling   (merges yesterday..+14d into existing JSON)
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const venuesPath = path.join(root, 'data', 'venues', 'ncaa_d1.json');
const venuesByTeamId = JSON.parse(fs.readFileSync(venuesPath, 'utf8'));

// Stadium-name index (for tournament / neutral games where ESPN names the host park)
const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const venueByStadiumName = new Map();
for (const [teamId, v] of Object.entries(venuesByTeamId)) {
  const key = normName(v.name);
  if (key && !venueByStadiumName.has(key)) venueByStadiumName.set(key, { ...v, teamId });
}

/** Resolve ESPN's competition.venue (tournament games) to coordinates from our dictionary. */
function matchEspnVenue(espnVenue) {
  if (!espnVenue?.fullName) return null;
  const key = normName(espnVenue.fullName);
  if (venueByStadiumName.has(key)) return venueByStadiumName.get(key);
  // "Hitchcock Field at Plainsman Park" vs "Plainsman Park"; match when either name contains the other
  for (const [k, v] of venueByStadiumName) {
    if (k.length >= 8 && (key.includes(k) || k.includes(key))) return v;
  }
  return null;
}

const args = process.argv.slice(2);
const getArg = (flag, fallback = null) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const season = Number(getArg('--season', String(new Date().getFullYear())));
const rolling = args.includes('--rolling');
const outPath = path.join(root, 'data', `${season}_ncaa_d1.json`);

export function formatYMD(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ncaaSeasonBounds(season) {
  return { startYMD: `${season}-02-13`, endYMD: `${season}-06-25` };
}

/**
 * Yesterday..+14 days, clamped to the NCAA season window.
 * Returns null when the rolling window does not intersect the season.
 */
export function rollingWindowForSeason(season, now = new Date()) {
  const { startYMD: seasonStart, endYMD: seasonEnd } = ncaaSeasonBounds(season);
  const s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
  const e = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14, 12);
  let startYMD = formatYMD(s);
  let endYMD = formatYMD(e);
  if (endYMD < seasonStart || startYMD > seasonEnd) return null;
  if (startYMD < seasonStart) startYMD = seasonStart;
  if (endYMD > seasonEnd) endYMD = seasonEnd;
  return { startYMD, endYMD };
}

function buildDateRange(startYMD, endYMD) {
  const [sy, sm, sd] = startYMD.split('-').map(Number);
  const [ey, em, ed] = endYMD.split('-').map(Number);
  const cur = new Date(sy, sm - 1, sd, 12);
  const end = new Date(ey, em - 1, ed, 12);
  const dates = [];
  while (cur <= end) {
    dates.push(formatYMD(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

async function fetchJson(url, { retries = 2, timeoutMs = 20000 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return res.json();
      lastErr = Object.assign(new Error(`HTTP ${res.status} for ${url}`), { status: res.status });
      const permanent = res.status >= 400 && res.status < 500 && res.status !== 429;
      if (permanent) throw lastErr;
    } catch (err) {
      lastErr = err.name === 'TimeoutError' || err.name === 'AbortError'
        ? new Error(`request timed out for ${url}`)
        : err;
      if (lastErr.status >= 400 && lastErr.status < 500 && lastErr.status !== 429) throw lastErr;
    }
    if (attempt < retries) await new Promise(r => setTimeout(r, 600 * 2 ** attempt));
  }
  throw lastErr;
}

function mapStatus(st) {
  const state = st?.state || 'pre';
  const name = st?.name || '';
  if (name.includes('POSTPONED') || name.includes('CANCELED') || name.includes('CANCELLED')) {
    return { abs: 'Final', sc: 'DR', dst: st?.description || 'Postponed' };
  }
  if (state === 'in') return { abs: 'Live', sc: 'I', dst: st?.shortDetail || 'In Progress' };
  if (state === 'post') return { abs: 'Final', sc: 'F', dst: st?.description || 'Final' };
  return { abs: 'Preview', sc: 'S', dst: st?.description || 'Scheduled' };
}

async function main() {
  const teamsResp = await fetchJson('https://site.api.espn.com/apis/site/v2/sports/baseball/college-baseball/teams?limit=500');
  const espnTeams = new Map();
  for (const item of teamsResp?.sports?.[0]?.leagues?.[0]?.teams || []) {
    const t = item.team;
    if (!t?.id) continue;
    const logo = t.logos?.find(l => l.rel?.includes('default'))?.href || t.logos?.[0]?.href || '';
    espnTeams.set(String(t.id), {
      id: Number(t.id),
      name: t.displayName || t.shortDisplayName || `Team ${t.id}`,
      abbr: t.abbreviation || (t.shortDisplayName || 'TM').slice(0, 4).toUpperCase(),
      color: t.color && t.color !== '000000' ? `#${t.color}` : '',
      logo
    });
  }

  const bounds = ncaaSeasonBounds(season);
  let startYMD = bounds.startYMD;
  let endYMD = bounds.endYMD;
  let existing = { gamesByDate: {}, teams: {}, homeVenues: {} };

  if (rolling && fs.existsSync(outPath)) {
    const window = rollingWindowForSeason(season);
    if (!window) {
      console.log(`Rolling window does not intersect the ${season} NCAA season (${bounds.startYMD}..${bounds.endYMD}); leaving ${outPath} unchanged.`);
      return;
    }
    existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    startYMD = window.startYMD;
    endYMD = window.endYMD;
  }

  const dates = buildDateRange(startYMD, endYMD);
  const gamesByDate = { ...(existing.gamesByDate || {}) };
  const teams = { ...(existing.teams || {}) };
  const homeVenues = { ...(existing.homeVenues || {}) };
  const unmatchedHome = new Map();
  const unmatchedHostVenues = new Map();
  const coverage = { neutralPlaced: 0, neutralApprox: 0, unplaced: 0 };
  let placed = 0;

  const CONCURRENCY = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < dates.length) {
      const ymd = dates[cursor++];
      const compactDate = ymd.replace(/-/g, '');
      const url = `https://site.api.espn.com/apis/site/v2/sports/baseball/college-baseball/scoreboard?dates=${compactDate}&limit=500`;
      let data;
      try {
        data = await fetchJson(url);
      } catch (err) {
        console.warn(`Skipping ${ymd}: ${err.message}`);
        continue;
      }

      const dayGames = [];
      for (const ev of data?.events || []) {
        const comp = ev.competitions?.[0];
        if (!comp) continue;
        const homeComp = comp.competitors?.find(c => c.homeAway === 'home');
        const awayComp = comp.competitors?.find(c => c.homeAway === 'away');
        if (!homeComp?.team?.id || !awayComp?.team?.id) continue;

        const homeIdStr = String(homeComp.team.id);
        const awayIdStr = String(awayComp.team.id);
        const isNeutral = Boolean(comp.neutralSite);
        const eventName = comp.notes?.[0]?.headline || '';

        // Placement priority: ESPN-named host park (tournaments) -> home team's park
        let venueMeta = null;
        let venueId = '';
        let approx = '';
        const hostVenue = matchEspnVenue(comp.venue);
        if (hostVenue) {
          venueMeta = hostVenue;
          venueId = `ncaa-${hostVenue.teamId}`;
          if (isNeutral) coverage.neutralPlaced++;
        } else if (venuesByTeamId[homeIdStr]) {
          venueMeta = venuesByTeamId[homeIdStr];
          venueId = `ncaa-${homeIdStr}`;
          if (isNeutral) {
            // Site unknown (ESPN gives no venue for most regular-season neutral games): pin at the
            // home team's park but say so, rather than claiming the game is played there.
            approx = 'neutral';
            coverage.neutralApprox++;
            if (comp.venue?.fullName) unmatchedHostVenues.set(comp.venue.fullName, comp.venue.address?.city || '');
          }
        }
        if (!venueMeta) {
          unmatchedHome.set(homeIdStr, homeComp.team.displayName || homeIdStr);
          coverage.unplaced++;
          continue;
        }
        if (!approx && String(venueMeta.src || '').includes('campus')) approx = 'campus';

        const registerTeam = (compSide, idStr) => {
          const meta = espnTeams.get(idStr);
          const vInfo = venuesByTeamId[idStr];
          const numId = Number(idStr);
          if (!teams[numId]) {
            teams[numId] = {
              id: numId,
              name: meta?.name || compSide.team.displayName || `Team ${numId}`,
              abbr: meta?.abbr || compSide.team.abbreviation || 'D1',
              sportId: 22,
              parentOrgId: null,
              parentOrgAbbr: '',
              parentOrgName: '',
              leagueName: vInfo?.conf || 'NCAA Division I',
              divisionName: '',
              color: meta?.color || '',
              logo: meta?.logo || compSide.team.logo || ''
            };
          }
          // Always rebuild from the dictionary so venue corrections reach rolling (merged) files
          if (vInfo) {
            homeVenues[numId] = {
              id: `ncaa-${numId}`,
              name: vInfo.name,
              city: vInfo.city,
              state: vInfo.state,
              country: 'USA',
              lat: vInfo.lat,
              lng: vInfo.lng,
              tz: vInfo.tz || '',
              ...(String(vInfo.src || '').includes('campus') ? { approx: 'campus' } : {})
            };
          }
          return teams[numId];
        };

        const homeInfo = registerTeam(homeComp, homeIdStr);
        const awayInfo = registerTeam(awayComp, awayIdStr);
        const st = mapStatus(comp.status?.type);
        const homeScore = homeComp.score != null && homeComp.score !== '' ? Number(homeComp.score) : null;
        const awayScore = awayComp.score != null && awayComp.score !== '' ? Number(awayComp.score) : null;

        // ESPN season type 3 = NCAA postseason (regionals, super regionals, CWS)
        const isPost = ev.season?.type === 3 || ymd >= `${season}-05-28`;
        dayGames.push({
          pk: Number(ev.id) || ev.id,
          sp: 22,
          gt: isPost ? 'D' : 'R',
          dt: ev.date || '',
          dn: '',
          tba: false,
          abs: st.abs,
          sc: st.sc,
          dst: st.dst,
          reason: '',
          rescheduleDate: '',
          rescheduledFrom: '',
          dh: '',
          gnum: 1,
          sgn: 0,
          gis: 0,
          desc: eventName || (isPost ? 'NCAA Tournament' : ''),
          neutral: isNeutral,
          league: homeInfo.leagueName,
          away: {
            id: awayInfo.id,
            name: awayInfo.name,
            abbr: awayInfo.abbr,
            parentOrgId: null,
            parentOrgAbbr: '',
            score: Number.isFinite(awayScore) && st.abs !== 'Preview' ? awayScore : null,
            win: Boolean(awayComp.winner),
            rec: awayComp.records?.[0]?.summary || ''
          },
          home: {
            id: homeInfo.id,
            name: homeInfo.name,
            abbr: homeInfo.abbr,
            parentOrgId: null,
            parentOrgAbbr: '',
            score: Number.isFinite(homeScore) && st.abs !== 'Preview' ? homeScore : null,
            win: Boolean(homeComp.winner),
            rec: homeComp.records?.[0]?.summary || ''
          },
          venue: {
            id: approx === 'neutral' ? `ncaa-neutral-${homeInfo.id}` : venueId,
            name: approx === 'neutral' ? (eventName || 'Neutral site') : venueMeta.name,
            city: approx === 'neutral' ? '' : venueMeta.city,
            state: approx === 'neutral' ? '' : venueMeta.state,
            country: 'USA',
            lat: venueMeta.lat,
            lng: venueMeta.lng,
            tz: venueMeta.tz || '',
            ...(approx ? { approx } : {})
          }
        });
        placed++;
      }

      if (dayGames.length > 0) gamesByDate[ymd] = dayGames;
      else delete gamesByDate[ymd];
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const output = {
    v: 2,
    season,
    sportId: 22,
    fetchedAt: Date.now(),
    gamesByDate,
    teams,
    homeVenues
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(output));
  const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`Wrote ${outPath} (${kb} KB): ${placed} games across ${Object.keys(gamesByDate).length} dates, ${Object.keys(teams).length} teams.`);
  console.log(`Coverage: ${placed} placed (${coverage.neutralPlaced} neutral at named host park, ${coverage.neutralApprox} neutral with unknown site), ${coverage.unplaced} dropped.`);
  if (unmatchedHostVenues.size > 0) {
    console.log(`Host venues not in data/venues/ncaa_d1.json (${unmatchedHostVenues.size}):`, [...unmatchedHostVenues.entries()].slice(0, 15).map(([n, c]) => `${n} (${c})`).join('; '));
  }
  if (unmatchedHome.size > 0) {
    console.log(`Unmatched home teams (${unmatchedHome.size}):`, [...unmatchedHome.entries()].slice(0, 10).map(([id, n]) => `${id}:${n}`).join(', '));
  }
}

const isDirectRun = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
