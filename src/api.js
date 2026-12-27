import { LEGACY_CACHE_PREFIX, state } from './state.js';
import { storeGet, storeSet, storeDelete, storeKeys } from './store.js';
import { MLB_TEAMS, TEAM_BY_ID, SPECIAL_VENUE_COORDS, getLevelSource } from './teams.js';
import { getLevelLabel, getTodayYMD, parseYMD, formatYMD } from './utils.js';
import { renderCurrentDate } from './markers.js';
import { isLiveGame, isFinalGame, isPostponedOrCancelled, getVisibleGamesForDate } from './schedule.js';
import { updateStaleBanner } from './ui.js';
import { refreshActiveDrawerDetails } from './detail.js';

// --------------------------------------------------------------------------
// 4. Caching & Multi-Level MLB Stats API Fetching (Zero API Keys)
// --------------------------------------------------------------------------
const SCHEDULE_FIELDS = [
  'dates', 'date', 'games', 'gamePk', 'gameType', 'gameDate', 'dayNight', 'doubleHeader', 'gameNumber',
  'seriesGameNumber', 'gamesInSeries', 'description', 'seriesDescription', 'rescheduleDate', 'rescheduledFrom',
  'status', 'startTimeTBD', 'abstractGameState', 'statusCode', 'detailedState', 'reason',
  'teams', 'away', 'home', 'score', 'isWinner', 'leagueRecord', 'wins', 'losses',
  'team', 'id', 'name', 'abbreviation', 'parentOrgId', 'parentOrgName', 'league', 'division',
  'venue', 'location', 'city', 'stateAbbrev', 'state', 'country', 'defaultCoordinates', 'latitude', 'longitude',
  'timeZone'
].join(',');

export function cacheKey(season, sportId) {
  return `${season}_${sportId}`;
}

// Bump when the normalized game/venue shape changes so old caches are re-fetched.
export const SCHEDULE_CACHE_VERSION = 4; // v4: venue.tz (ballpark time zone)
const STORE_PREFIX = 'sched_';
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Current season in progress: patch a small date window often, re-pull the full season daily.
export const PATCH_TTL_MS = 15 * MINUTE;
export const PATCH_WINDOW_BEFORE_DAYS = 1;
export const PATCH_WINDOW_AFTER_DAYS = 10;

function addDaysYMD(ymd, delta) {
  const d = parseYMD(ymd);
  d.setDate(d.getDate() + delta);
  return formatYMD(d);
}

/** True while today falls within (or just after) the cached season's game dates. */
export function isSeasonInProgress(sched, today = getTodayYMD()) {
  const dates = Object.keys(sched?.gamesByDate || {});
  if (dates.length === 0) return false;
  let first = dates[0];
  let last = dates[0];
  for (const d of dates) {
    if (d < first) first = d;
    if (d > last) last = d;
  }
  return today >= addDaysYMD(first, -3) && today <= addDaysYMD(last, 2);
}

/** How long a full-season download stays valid before re-pulling everything. */
export function getCacheTTLMs(season, sched = null) {
  const currentYear = new Date().getFullYear();
  if (season < currentYear) return 7 * DAY;
  if (season === currentYear) return sched && !isSeasonInProgress(sched) ? 2 * DAY : DAY;
  return 12 * HOUR;
}

/** Does this cached season need its near-term window re-fetched before use? */
export function needsWindowPatch(sched, now = Date.now()) {
  if (!sched || !isSeasonInProgress(sched)) return false;
  return now - (sched.patchedAt || sched.fetchedAt || 0) > PATCH_TTL_MS;
}

export async function readCachedSchedule(season, sportId, { allowStale = false } = {}) {
  try {
    const entry = await storeGet(STORE_PREFIX + cacheKey(season, sportId));
    if (!entry || entry.v !== SCHEDULE_CACHE_VERSION || !entry.gamesByDate) return null;
    if (!allowStale && Date.now() - (entry.fetchedAt || 0) > getCacheTTLMs(season, entry)) return null;
    return entry;
  } catch {
    return null;
  }
}

export async function writeCachedSchedule(season, sportId, normalized) {
  const key = STORE_PREFIX + cacheKey(season, sportId);
  const value = { ...normalized, v: SCHEDULE_CACHE_VERSION, lastUsedAt: Date.now() };
  try {
    await storeSet(key, value);
    return;
  } catch {
    // Quota: evict least-recently-used schedules one at a time until it fits
  }
  try {
    const keys = (await storeKeys()).filter(k => typeof k === 'string' && k.startsWith(STORE_PREFIX) && k !== key);
    const entries = [];
    for (const k of keys) {
      const e = await storeGet(k);
      entries.push({ k, used: Number(e?.lastUsedAt || e?.fetchedAt) || 0 });
    }
    entries.sort((a, b) => a.used - b.used);
    for (const { k } of entries) {
      await storeDelete(k);
      try {
        await storeSet(key, value);
        return;
      } catch {
        // Keep evicting
      }
    }
  } catch {
    // In-memory levelCache still keeps scrubbing instant this session
  }
}

/** One-time cleanup: schedules used to live in localStorage and could fill its 5 MB quota. */
export function purgeLegacyLocalStorageCache() {
  try {
    if (typeof localStorage === 'undefined') return;
    const doomed = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LEGACY_CACHE_PREFIX)) doomed.push(k);
    }
    doomed.forEach(k => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

export function resolveCoordinates(apiVenue, homeTeamId, sportId, extraVenueCoords) {
  const coords = apiVenue?.location?.defaultCoordinates;
  if (
    coords &&
    typeof coords.latitude === 'number' &&
    typeof coords.longitude === 'number' &&
    !Number.isNaN(coords.latitude) &&
    !Number.isNaN(coords.longitude)
  ) {
    return {
      lat: coords.latitude,
      lng: coords.longitude,
      city: apiVenue.location.city || '',
      state: apiVenue.location.stateAbbrev || apiVenue.location.state || '',
      country: apiVenue.location.country || 'USA'
    };
  }

  // Check fetched venue-location fallback map (used if MiLB venue omitted coords in schedule)
  if (apiVenue?.id && extraVenueCoords?.has(apiVenue.id)) {
    return extraVenueCoords.get(apiVenue.id);
  }

  // Check supplemental neutral-site & international ballpark dictionary (diacritic-insensitive)
  const vNameLower = (apiVenue?.name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  for (const [needle, info] of Object.entries(SPECIAL_VENUE_COORDS)) {
    if (vNameLower.includes(needle)) {
      return {
        lat: info.lat,
        lng: info.lng,
        city: apiVenue?.location?.city || info.city,
        state: apiVenue?.location?.stateAbbrev || info.state,
        country: apiVenue?.location?.country || info.country
      };
    }
  }

  // Fallback to MLB team's hardcoded ballpark coordinates
  if (sportId === 1) {
    const homeTeam = TEAM_BY_ID.get(homeTeamId);
    if (homeTeam?.venue) {
      return {
        lat: homeTeam.venue.lat,
        lng: homeTeam.venue.lng,
        city: apiVenue?.location?.city || homeTeam.venue.city,
        state: apiVenue?.location?.stateAbbrev || homeTeam.venue.state,
        country: apiVenue?.location?.country || homeTeam.venue.country
      };
    }
  }

  return null;
}

export async function fetchMissingVenueCoords(venueIds) {
  const mapCoords = new Map();
  if (!venueIds || venueIds.length === 0) return mapCoords;

  // Fetch in small batches to stay well within URL limits
  const unique = Array.from(new Set(venueIds));
  for (let i = 0; i < unique.length; i += 40) {
    const chunk = unique.slice(i, i + 40);
    try {
      const url = `https://statsapi.mlb.com/api/v1/venues?venueIds=${chunk.join(',')}&hydrate=location`;
      const json = await fetchJsonWithRetry(url, { retries: 1 });
      for (const v of (json?.venues || [])) {
        const c = v.location?.defaultCoordinates;
        if (c && typeof c.latitude === 'number' && typeof c.longitude === 'number') {
          mapCoords.set(v.id, {
            lat: c.latitude,
            lng: c.longitude,
            city: v.location.city || '',
            state: v.location.stateAbbrev || v.location.state || '',
            country: v.location.country || 'USA'
          });
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }
  return mapCoords;
}

export async function normalizeSchedulePayload(season, sportId, rawJson) {
  const datesArr = Array.isArray(rawJson?.dates) ? rawJson.dates : [];

  // Identify any venues missing coordinates in schedule payload AND not already in SPECIAL_VENUE_COORDS
  const missingVenueIds = [];
  for (const dateEntry of datesArr) {
    for (const g of (dateEntry.games || [])) {
      const c = g.venue?.location?.defaultCoordinates;
      if ((!c || typeof c.latitude !== 'number') && g.venue?.id) {
        if (!resolveCoordinates(g.venue, g.teams?.home?.team?.id, sportId, null)) {
          missingVenueIds.push(g.venue.id);
        }
      }
    }
  }

  const extraVenueCoords = missingVenueIds.length > 0 && sportId !== 1
    ? await fetchMissingVenueCoords(missingVenueIds)
    : new Map();

  const gamesByDate = {};
  const teamsDict = {};
  const homeVenueFreq = new Map();

  const registerTeam = (teamObj) => {
    if (!teamObj?.id) return;
    if (teamsDict[teamObj.id]) return;
    const knownMlb = TEAM_BY_ID.get(teamObj.id);
    const parentId = teamObj.parentOrgId || (sportId === 1 ? teamObj.id : null);
    const parentMeta = parentId ? TEAM_BY_ID.get(parentId) : null;
    teamsDict[teamObj.id] = {
      id: teamObj.id,
      name: teamObj.name || knownMlb?.name || `Team ${teamObj.id}`,
      abbr: teamObj.abbreviation || knownMlb?.abbr || (teamObj.name || 'TM').slice(0, 3).toUpperCase(),
      sportId,
      parentOrgId: parentId,
      parentOrgAbbr: parentMeta?.abbr || '',
      parentOrgName: teamObj.parentOrgName || parentMeta?.name || '',
      leagueName: teamObj.league?.name || (knownMlb ? (knownMlb.league === 'AL' ? 'American League' : 'National League') : getLevelLabel(sportId)),
      divisionName: teamObj.division?.name || knownMlb?.division || ''
    };
  };

  for (const dateEntry of datesArr) {
    const dateStr = dateEntry.date;
    if (!dateStr || !Array.isArray(dateEntry.games)) continue;

    const list = [];
    for (const g of dateEntry.games) {
      const homeTeamObj = g.teams?.home?.team;
      const awayTeamObj = g.teams?.away?.team;
      if (!homeTeamObj?.id || !awayTeamObj?.id) continue;

      const homeId = homeTeamObj.id;
      const awayId = awayTeamObj.id;
      const venueInfo = resolveCoordinates(g.venue, homeId, sportId, extraVenueCoords);
      if (!venueInfo) continue;

      registerTeam(homeTeamObj);
      registerTeam(awayTeamObj);

      const homeInfo = teamsDict[homeId];
      const awayInfo = teamsDict[awayId];

      const compact = {
        pk: g.gamePk,
        sp: sportId,
        gt: g.gameType || 'R',
        dt: g.gameDate || '',
        dn: g.dayNight || '',
        tba: Boolean(g.status?.startTimeTBD),
        abs: g.status?.abstractGameState || 'Preview',
        sc: g.status?.statusCode || 'S',
        dst: g.status?.detailedState || 'Scheduled',
        reason: g.status?.reason || '',
        rescheduleDate: g.rescheduleDate || '',
        rescheduledFrom: g.rescheduledFrom || '',
        dh: g.doubleHeader && g.doubleHeader !== 'N' ? g.doubleHeader : '',
        gnum: g.gameNumber || 1,
        sgn: typeof g.seriesGameNumber === 'number' ? g.seriesGameNumber : 0,
        gis: typeof g.gamesInSeries === 'number' ? g.gamesInSeries : 0,
        desc: g.description || g.seriesDescription || '',
        league: homeInfo.leagueName || '',
        away: {
          id: awayId,
          name: awayInfo.name,
          abbr: awayInfo.abbr,
          parentOrgId: awayInfo.parentOrgId,
          parentOrgAbbr: awayInfo.parentOrgAbbr,
          score: typeof g.teams.away.score === 'number' ? g.teams.away.score : null,
          win: Boolean(g.teams.away.isWinner),
          rec: g.teams.away.leagueRecord
            ? `${g.teams.away.leagueRecord.wins}-${g.teams.away.leagueRecord.losses}`
            : ''
        },
        home: {
          id: homeId,
          name: homeInfo.name,
          abbr: homeInfo.abbr,
          parentOrgId: homeInfo.parentOrgId,
          parentOrgAbbr: homeInfo.parentOrgAbbr,
          score: typeof g.teams.home.score === 'number' ? g.teams.home.score : null,
          win: Boolean(g.teams.home.isWinner),
          rec: g.teams.home.leagueRecord
            ? `${g.teams.home.leagueRecord.wins}-${g.teams.home.leagueRecord.losses}`
            : ''
        },
        venue: {
          id: g.venue?.id || `team-${homeId}`,
          name: g.venue?.name || TEAM_BY_ID.get(homeId)?.venue?.name || 'Ballpark',
          city: venueInfo.city,
          state: venueInfo.state,
          country: venueInfo.country,
          lat: Number(venueInfo.lat.toFixed(5)),
          lng: Number(venueInfo.lng.toFixed(5)),
          tz: g.venue?.timeZone?.id || ''
        }
      };

      list.push(compact);

      if (compact.gt === 'R') {
        if (!homeVenueFreq.has(homeId)) homeVenueFreq.set(homeId, new Map());
        const vMap = homeVenueFreq.get(homeId);
        const vKey = String(compact.venue.id);
        const entry = vMap.get(vKey) || { count: 0, venue: compact.venue };
        entry.count += 1;
        vMap.set(vKey, entry);
      }
    }

    if (list.length > 0) {
      gamesByDate[dateStr] = list;
    }
  }

  const homeVenues = {};
  for (const [tid, vMap] of homeVenueFreq.entries()) {
    let best = null;
    for (const item of vMap.values()) {
      if (!best || item.count > best.count) best = item;
    }
    if (best) homeVenues[tid] = best.venue;
  }

  if (sportId === 1) {
    for (const team of MLB_TEAMS) {
      if (!homeVenues[team.id]) {
        homeVenues[team.id] = { id: `fallback-${team.id}`, ...team.venue };
      }
    }
  }

  return {
    v: SCHEDULE_CACHE_VERSION,
    season,
    sportId,
    fetchedAt: Date.now(),
    gamesByDate,
    teams: teamsDict,
    homeVenues
  };
}

const gameDetailCache = new Map();
const GAME_DETAIL_CACHE_MAX = 200;

function rememberGameDetail(pk, entry) {
  if (gameDetailCache.has(pk)) gameDetailCache.delete(pk);
  gameDetailCache.set(pk, entry);
  while (gameDetailCache.size > GAME_DETAIL_CACHE_MAX) {
    const oldest = gameDetailCache.keys().next().value;
    gameDetailCache.delete(oldest);
  }
}

export function getCachedGameDetail(pk) {
  return gameDetailCache.get(pk)?.data || null;
}

export async function fetchGameDetails(gamePks) {
  const now = Date.now();
  const toFetch = [];
  for (const pk of gamePks) {
    if (!pk) continue;
    const entry = gameDetailCache.get(pk);
    const ttl = entry?.isFinal ? 10 * 60 * 1000 : 45 * 1000;
    if (!entry || now - entry.fetchedAt > ttl) {
      toFetch.push(pk);
    }
  }
  if (toFetch.length === 0) return;

  const url = `https://statsapi.mlb.com/api/v1/schedule?gamePks=${toFetch.join(',')}&hydrate=linescore,decisions,probablePitchers,broadcasts(all)`;
  const json = await fetchJsonWithRetry(url, { retries: 1, timeoutMs: 12000 });
  for (const dateEntry of (json?.dates || [])) {
    for (const g of (dateEntry.games || [])) {
      const broadcasts = Array.from(new Set(
        (g.broadcasts || []).map(b => b.name || b.callSign).filter(Boolean)
      )).slice(0, 3);
      const detail = {
        awayPitcher: g.teams?.away?.probablePitcher?.fullName || '',
        homePitcher: g.teams?.home?.probablePitcher?.fullName || '',
        broadcasts,
        linescore: g.linescore ? {
          inningState: g.linescore.inningState || '',
          currentInningOrdinal: g.linescore.currentInningOrdinal || '',
          outs: typeof g.linescore.outs === 'number' ? g.linescore.outs : null,
          inningsCount: g.linescore.currentInning || g.linescore.innings?.length || 0,
          first: Boolean(g.linescore.offense?.first),
          second: Boolean(g.linescore.offense?.second),
          third: Boolean(g.linescore.offense?.third)
        } : null,
        decisions: g.decisions ? {
          winner: g.decisions.winner?.fullName || '',
          loser: g.decisions.loser?.fullName || '',
          save: g.decisions.save?.fullName || ''
        } : null
      };
      rememberGameDetail(g.gamePk, {
        fetchedAt: Date.now(),
        isFinal: g.status?.abstractGameState === 'Final',
        data: detail
      });
    }
  }
}

const FETCH_TIMEOUT_MS = 25000;
const FETCH_RETRIES = 2;

/** fetch() with a timeout and bounded retry on network errors, timeouts, 5xx and 429. */
export async function fetchJsonWithRetry(url, { retries = FETCH_RETRIES, timeoutMs = FETCH_TIMEOUT_MS, baseDelayMs = 600 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const response = await fetch(url, { signal: ctrl.signal });
      if (response.ok) return await response.json();
      lastErr = Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
    } catch (err) {
      lastErr = err.name === 'AbortError' ? new Error('request timed out') : err;
    } finally {
      clearTimeout(timer);
    }
    const permanent = lastErr.status >= 400 && lastErr.status < 500 && lastErr.status !== 429;
    if (permanent || attempt === retries) break;
    if (baseDelayMs > 0) await new Promise(r => setTimeout(r, baseDelayMs * 2 ** attempt));
  }
  throw lastErr;
}

function mlbScheduleUrl(sportId, leagueId, rangeParams) {
  const leagueParam = leagueId ? `&leagueId=${encodeURIComponent(leagueId)}` : '';
  return `https://statsapi.mlb.com/api/v1/schedule?sportId=${encodeURIComponent(sportId)}${leagueParam}&${rangeParams}&hydrate=team,venue(location,timezone)&fields=${SCHEDULE_FIELDS}`;
}

/** Replace every date in [startYMD, endYMD] of `base` with the freshly fetched `fresh` schedule. */
export function spliceScheduleRange(base, fresh, startYMD, endYMD) {
  const gamesByDate = {};
  for (const [d, list] of Object.entries(base.gamesByDate || {})) {
    if (d < startYMD || d > endYMD) gamesByDate[d] = list;
  }
  for (const [d, list] of Object.entries(fresh.gamesByDate || {})) {
    if (d >= startYMD && d <= endYMD) gamesByDate[d] = list;
  }
  return {
    ...base,
    gamesByDate,
    teams: { ...fresh.teams, ...base.teams },
    patchedAt: fresh.fetchedAt
  };
}

async function fetchScheduleRange(season, sportId, startYMD, endYMD) {
  const src = getLevelSource(sportId);
  const url = mlbScheduleUrl(sportId, src.leagueId, `startDate=${startYMD}&endDate=${endYMD}`);
  const json = await fetchJsonWithRetry(url, { retries: 1 });
  return normalizeSchedulePayload(season, sportId, json);
}

/** Cheap in-season refresh: re-pull yesterday..+10 days and splice it into a cached season. */
async function patchCurrentWindow(season, sportId, cached) {
  const today = getTodayYMD();
  const startYMD = addDaysYMD(today, -PATCH_WINDOW_BEFORE_DAYS);
  const endYMD = addDaysYMD(today, PATCH_WINDOW_AFTER_DAYS);
  const fresh = await fetchScheduleRange(season, sportId, startYMD, endYMD);
  return spliceScheduleRange(cached, fresh, startYMD, endYMD);
}

const fetchGeneration = new Map(); // `${season}_${sportId}` -> latest fetch id

export async function fetchLevelSchedule(season, sportId, { forceRefresh = false } = {}) {
  const key = cacheKey(season, sportId);
  const src = getLevelSource(sportId);

  if (!forceRefresh && state.levelCache.has(key)) {
    return state.levelCache.get(key);
  }

  if (!forceRefresh && state.pendingFetches.has(key)) {
    return state.pendingFetches.get(key);
  }

  const generation = (fetchGeneration.get(key) || 0) + 1;
  fetchGeneration.set(key, generation);

  const promise = (async () => {
    if (!forceRefresh && src.usePersistentCache) {
      const cached = await readCachedSchedule(season, sportId);
      if (cached) {
        let result = cached;
        if (needsWindowPatch(cached)) {
          try {
            result = await patchCurrentWindow(season, sportId, cached);
            if (fetchGeneration.get(key) === generation) writeCachedSchedule(season, sportId, result);
          } catch {
            // Offline: the cached season is still within its full-refresh TTL, so use it as-is
          }
        }
        if (fetchGeneration.get(key) === generation) state.levelCache.set(key, result);
        if (fetchGeneration.get(key) !== generation) {
          const newer = state.pendingFetches.get(key);
          if (newer && newer !== promise) return newer;
          return state.levelCache.get(key) || result;
        }
        return result;
      }
    }

    try {
      let normalized;
      if (src.type === 'static-json') {
        const url = `./data/${encodeURIComponent(season)}_${encodeURIComponent(src.dataKey)}.json`;
        let json = null;
        try {
          json = await fetchJsonWithRetry(url, { retries: 1 });
        } catch (err) {
          if (err?.status === 404) {
            json = { gamesByDate: {}, teams: {}, homeVenues: {} };
          } else {
            throw err;
          }
        }
        normalized = {
          v: SCHEDULE_CACHE_VERSION,
          season,
          sportId,
          fetchedAt: Number.isFinite(json?.fetchedAt) ? json.fetchedAt : Date.now(),
          gamesByDate: json?.gamesByDate || {},
          teams: json?.teams || {},
          homeVenues: json?.homeVenues || {}
        };
      } else {
        const json = await fetchJsonWithRetry(mlbScheduleUrl(sportId, src.leagueId, `season=${encodeURIComponent(season)}`));
        normalized = await normalizeSchedulePayload(season, sportId, json);
      }

      if (fetchGeneration.get(key) === generation) {
        state.levelCache.set(key, normalized);
        if (src.usePersistentCache) {
          writeCachedSchedule(season, sportId, normalized);
        }
        state.lastUpdatedAt = normalized.fetchedAt;
      }
      if (fetchGeneration.get(key) !== generation) {
        const newer = state.pendingFetches.get(key);
        if (newer && newer !== promise) return newer;
        return state.levelCache.get(key) || normalized;
      }
      return normalized;
    } catch (err) {
      // Offline / API down: fall back to whatever we saved last time, however old.
      const stale = (src.usePersistentCache ? await readCachedSchedule(season, sportId, { allowStale: true }) : null) ||
        state.levelCache.get(key);
      if (stale) {
        if (fetchGeneration.get(key) === generation) {
          state.levelCache.set(key, stale);
          state.usingStaleData = true;
        }
        return stale;
      }
      throw err;
    }
  })();

  state.pendingFetches.set(key, promise);
  try {
    return await promise;
  } finally {
    if (state.pendingFetches.get(key) === promise) state.pendingFetches.delete(key);
  }
}

/**
 * Re-fetch a single day and splice it into the cached schedule (cheap alternative to a full-season refresh).
 * Used by live updates.
 */
export async function refreshScheduleDate(season, sportId, ymd) {
  const src = getLevelSource(sportId);
  if (!src.supportsLivePolling) return null;

  const key = cacheKey(season, sportId);
  const cached = state.levelCache.get(key);
  if (!cached) return null;

  const fresh = await fetchScheduleRange(season, sportId, ymd, ymd);
  // Live ticks must not reset the window-patch clock (only a full window patch does)
  const next = { ...spliceScheduleRange(cached, fresh, ymd, ymd), patchedAt: cached.patchedAt };

  state.levelCache.set(key, next);
  state.lastUpdatedAt = fresh.fetchedAt; // season-level fetchedAt (cache TTL) is intentionally unchanged
  if (src.usePersistentCache) {
    writeCachedSchedule(season, sportId, next);
  }
  return next;
}

// --------------------------------------------------------------------------
// Live refresh: while viewing *today*, re-pull only today's games every minute
// (scores, live dots, postponements) without a loading spinner. Paused when the tab is hidden.
// --------------------------------------------------------------------------
const LIVE_INTERVAL_MS = 60 * 1000;
let timerId = null;
let inFlight = false;

export function shouldLiveRefresh() {
  if (state.isPlaying || !state.selectedDate) return false;
  if (state.selectedDate !== getTodayYMD()) return false;
  const games = getVisibleGamesForDate(state.selectedDate);
  if (games.length === 0) return false;
  // Nothing left to change once every game is final or off
  return games.some(g => !isFinalGame(g) && !isPostponedOrCancelled(g)) || games.some(isLiveGame);
}

export async function liveRefreshTick({ force = false } = {}) {
  if (inFlight || document.hidden) return;
  if (!state.selectedDate || state.isPlaying) return;
  if (force) {
    if (state.selectedDate !== getTodayYMD()) return;
  } else if (!shouldLiveRefresh()) {
    return;
  }
  inFlight = true;
  try {
    const ymd = state.selectedDate;
    const season = state.season;
    const results = await Promise.allSettled(
      Array.from(state.enabledLevels).map(id => refreshScheduleDate(season, id, ymd))
    );
    const anyOk = results.some(r => r.status === 'fulfilled');
    if (anyOk && state.selectedDate === ymd && state.season === season) {
      state.usingStaleData = false;
      renderCurrentDate();
      refreshActiveDrawerDetails();
    }
    updateStaleBanner();
  } catch {
    // Keep showing what we have; the next tick will try again.
  } finally {
    inFlight = false;
  }
}

function onVisibilityChange() {
  if (!document.hidden) liveRefreshTick();
}

function onOnline() {
  if (!state.selectedDate || state.isPlaying) return;
  liveRefreshTick({ force: true });
}

export function startLiveRefresh() {
  stopLiveRefresh();
  timerId = setInterval(() => liveRefreshTick(), LIVE_INTERVAL_MS);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('online', onOnline);
}

export function stopLiveRefresh() {
  clearInterval(timerId);
  timerId = null;
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('online', onOnline);
}
