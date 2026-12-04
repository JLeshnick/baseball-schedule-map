/* ==========================================================================
   MLB Schedule Map — Application Logic
   Pure vanilla JavaScript (ES2020+), Leaflet.js, MLB Stats API
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Static MLB Team & Ballpark Fallback Metadata (All 30 Franchises)
  // --------------------------------------------------------------------------
  const MLB_TEAMS = [
    // AL East
    {
      id: 110, name: 'Baltimore Orioles', shortName: 'Orioles', abbr: 'BAL',
      league: 'AL', division: 'AL East', color: '#DF4601',
      venue: { name: 'Oriole Park at Camden Yards', city: 'Baltimore', state: 'MD', country: 'USA', lat: 39.2839, lng: -76.6217 }
    },
    {
      id: 111, name: 'Boston Red Sox', shortName: 'Red Sox', abbr: 'BOS',
      league: 'AL', division: 'AL East', color: '#BD3039',
      venue: { name: 'Fenway Park', city: 'Boston', state: 'MA', country: 'USA', lat: 42.3467, lng: -71.0972 }
    },
    {
      id: 147, name: 'New York Yankees', shortName: 'Yankees', abbr: 'NYY',
      league: 'AL', division: 'AL East', color: '#132448',
      venue: { name: 'Yankee Stadium', city: 'Bronx', state: 'NY', country: 'USA', lat: 40.8296, lng: -73.9262 }
    },
    {
      id: 139, name: 'Tampa Bay Rays', shortName: 'Rays', abbr: 'TB',
      league: 'AL', division: 'AL East', color: '#092C5C',
      venue: { name: 'Tropicana Field', city: 'St. Petersburg', state: 'FL', country: 'USA', lat: 27.7682, lng: -82.6534 }
    },
    {
      id: 141, name: 'Toronto Blue Jays', shortName: 'Blue Jays', abbr: 'TOR',
      league: 'AL', division: 'AL East', color: '#134A8E',
      venue: { name: 'Rogers Centre', city: 'Toronto', state: 'ON', country: 'Canada', lat: 43.6414, lng: -79.3894 }
    },

    // AL Central
    {
      id: 145, name: 'Chicago White Sox', shortName: 'White Sox', abbr: 'CWS',
      league: 'AL', division: 'AL Central', color: '#475569',
      venue: { name: 'Rate Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.8300, lng: -87.6339 }
    },
    {
      id: 114, name: 'Cleveland Guardians', shortName: 'Guardians', abbr: 'CLE',
      league: 'AL', division: 'AL Central', color: '#E31937',
      venue: { name: 'Progressive Field', city: 'Cleveland', state: 'OH', country: 'USA', lat: 41.4962, lng: -81.6852 }
    },
    {
      id: 116, name: 'Detroit Tigers', shortName: 'Tigers', abbr: 'DET',
      league: 'AL', division: 'AL Central', color: '#FA4616',
      venue: { name: 'Comerica Park', city: 'Detroit', state: 'MI', country: 'USA', lat: 42.3390, lng: -83.0485 }
    },
    {
      id: 118, name: 'Kansas City Royals', shortName: 'Royals', abbr: 'KC',
      league: 'AL', division: 'AL Central', color: '#004687',
      venue: { name: 'Kauffman Stadium', city: 'Kansas City', state: 'MO', country: 'USA', lat: 39.0517, lng: -94.4803 }
    },
    {
      id: 142, name: 'Minnesota Twins', shortName: 'Twins', abbr: 'MIN',
      league: 'AL', division: 'AL Central', color: '#D31145',
      venue: { name: 'Target Field', city: 'Minneapolis', state: 'MN', country: 'USA', lat: 44.9817, lng: -93.2776 }
    },

    // AL West
    {
      id: 133, name: 'Athletics', shortName: 'Athletics', abbr: 'ATH',
      league: 'AL', division: 'AL West', color: '#006341',
      venue: { name: 'Sutter Health Park', city: 'West Sacramento', state: 'CA', country: 'USA', lat: 38.5804, lng: -121.5138 }
    },
    {
      id: 117, name: 'Houston Astros', shortName: 'Astros', abbr: 'HOU',
      league: 'AL', division: 'AL West', color: '#EB6E1F',
      venue: { name: 'Daikin Park', city: 'Houston', state: 'TX', country: 'USA', lat: 29.7573, lng: -95.3555 }
    },
    {
      id: 108, name: 'Los Angeles Angels', shortName: 'Angels', abbr: 'LAA',
      league: 'AL', division: 'AL West', color: '#BA0021',
      venue: { name: 'Angel Stadium', city: 'Anaheim', state: 'CA', country: 'USA', lat: 33.8003, lng: -117.8827 }
    },
    {
      id: 136, name: 'Seattle Mariners', shortName: 'Mariners', abbr: 'SEA',
      league: 'AL', division: 'AL West', color: '#005C5C',
      venue: { name: 'T-Mobile Park', city: 'Seattle', state: 'WA', country: 'USA', lat: 47.5914, lng: -122.3325 }
    },
    {
      id: 140, name: 'Texas Rangers', shortName: 'Rangers', abbr: 'TEX',
      league: 'AL', division: 'AL West', color: '#003278',
      venue: { name: 'Globe Life Field', city: 'Arlington', state: 'TX', country: 'USA', lat: 32.7473, lng: -97.0842 }
    },

    // NL East
    {
      id: 144, name: 'Atlanta Braves', shortName: 'Braves', abbr: 'ATL',
      league: 'NL', division: 'NL East', color: '#CE1141',
      venue: { name: 'Truist Park', city: 'Atlanta', state: 'GA', country: 'USA', lat: 33.8907, lng: -84.4677 }
    },
    {
      id: 146, name: 'Miami Marlins', shortName: 'Marlins', abbr: 'MIA',
      league: 'NL', division: 'NL East', color: '#00A3E0',
      venue: { name: 'loanDepot park', city: 'Miami', state: 'FL', country: 'USA', lat: 25.7781, lng: -80.2197 }
    },
    {
      id: 121, name: 'New York Mets', shortName: 'Mets', abbr: 'NYM',
      league: 'NL', division: 'NL East', color: '#FF5910',
      venue: { name: 'Citi Field', city: 'Flushing', state: 'NY', country: 'USA', lat: 40.7571, lng: -73.8458 }
    },
    {
      id: 143, name: 'Philadelphia Phillies', shortName: 'Phillies', abbr: 'PHI',
      league: 'NL', division: 'NL East', color: '#E81828',
      venue: { name: 'Citizens Bank Park', city: 'Philadelphia', state: 'PA', country: 'USA', lat: 39.9061, lng: -75.1665 }
    },
    {
      id: 120, name: 'Washington Nationals', shortName: 'Nationals', abbr: 'WSH',
      league: 'NL', division: 'NL East', color: '#AB0003',
      venue: { name: 'Nationals Park', city: 'Washington', state: 'DC', country: 'USA', lat: 38.8730, lng: -77.0074 }
    },

    // NL Central
    {
      id: 112, name: 'Chicago Cubs', shortName: 'Cubs', abbr: 'CHC',
      league: 'NL', division: 'NL Central', color: '#0E3386',
      venue: { name: 'Wrigley Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.9484, lng: -87.6553 }
    },
    {
      id: 113, name: 'Cincinnati Reds', shortName: 'Reds', abbr: 'CIN',
      league: 'NL', division: 'NL Central', color: '#C6011F',
      venue: { name: 'Great American Ball Park', city: 'Cincinnati', state: 'OH', country: 'USA', lat: 39.0974, lng: -84.5065 }
    },
    {
      id: 158, name: 'Milwaukee Brewers', shortName: 'Brewers', abbr: 'MIL',
      league: 'NL', division: 'NL Central', color: '#FFC52F',
      venue: { name: 'American Family Field', city: 'Milwaukee', state: 'WI', country: 'USA', lat: 43.0280, lng: -87.9712 }
    },
    {
      id: 134, name: 'Pittsburgh Pirates', shortName: 'Pirates', abbr: 'PIT',
      league: 'NL', division: 'NL Central', color: '#FDB827',
      venue: { name: 'PNC Park', city: 'Pittsburgh', state: 'PA', country: 'USA', lat: 40.4469, lng: -80.0057 }
    },
    {
      id: 138, name: 'St. Louis Cardinals', shortName: 'Cardinals', abbr: 'STL',
      league: 'NL', division: 'NL Central', color: '#C41E3A',
      venue: { name: 'Busch Stadium', city: 'St. Louis', state: 'MO', country: 'USA', lat: 38.6226, lng: -90.1928 }
    },

    // NL West
    {
      id: 109, name: 'Arizona Diamondbacks', shortName: 'D-backs', abbr: 'AZ',
      league: 'NL', division: 'NL West', color: '#A71930',
      venue: { name: 'Chase Field', city: 'Phoenix', state: 'AZ', country: 'USA', lat: 33.4455, lng: -112.0667 }
    },
    {
      id: 115, name: 'Colorado Rockies', shortName: 'Rockies', abbr: 'COL',
      league: 'NL', division: 'NL West', color: '#583d82',
      venue: { name: 'Coors Field', city: 'Denver', state: 'CO', country: 'USA', lat: 39.7559, lng: -104.9942 }
    },
    {
      id: 119, name: 'Los Angeles Dodgers', shortName: 'Dodgers', abbr: 'LAD',
      league: 'NL', division: 'NL West', color: '#005A9C',
      venue: { name: 'Dodger Stadium', city: 'Los Angeles', state: 'CA', country: 'USA', lat: 34.0739, lng: -118.2400 }
    },
    {
      id: 135, name: 'San Diego Padres', shortName: 'Padres', abbr: 'SD',
      league: 'NL', division: 'NL West', color: '#FFC425',
      venue: { name: 'Petco Park', city: 'San Diego', state: 'CA', country: 'USA', lat: 32.7076, lng: -117.1570 }
    },
    {
      id: 137, name: 'San Francisco Giants', shortName: 'Giants', abbr: 'SF',
      league: 'NL', division: 'NL West', color: '#FD5A1E',
      venue: { name: 'Oracle Park', city: 'San Francisco', state: 'CA', country: 'USA', lat: 37.7786, lng: -122.3893 }
    }
  ];

  const TEAM_BY_ID = new Map(MLB_TEAMS.map(t => [t.id, t]));

  const DIVISIONS_ORDER = [
    { league: 'AL', leagueName: 'American League', divisions: ['AL East', 'AL Central', 'AL West'] },
    { league: 'NL', leagueName: 'National League', divisions: ['NL East', 'NL Central', 'NL West'] }
  ];

  // Fallback coordinates for special / international neutral-site venues
  const SPECIAL_VENUE_COORDS = {
    'tokyo dome': { lat: 35.7056, lng: 139.7519, city: 'Tokyo', state: '', country: 'Japan' },
    'london stadium': { lat: 51.5387, lng: -0.0166, city: 'London', state: '', country: 'United Kingdom' },
    'gocheok sky dome': { lat: 37.4982, lng: 126.8671, city: 'Seoul', state: '', country: 'South Korea' },
    'estadio alfredo harp helu': { lat: 19.4021, lng: -99.0837, city: 'Mexico City', state: '', country: 'Mexico' },
    'hiram bithorn stadium': { lat: 18.4167, lng: -66.0731, city: 'San Juan', state: 'PR', country: 'Puerto Rico' },
    'field of dreams': { lat: 42.4979, lng: -91.0554, city: 'Dyersville', state: 'IA', country: 'USA' },
    'rickwood field': { lat: 33.5023, lng: -86.8555, city: 'Birmingham', state: 'AL', country: 'USA' },
    'bristol motor speedway': { lat: 36.5157, lng: -82.2569, city: 'Bristol', state: 'TN', country: 'USA' },
    'journey bank ballpark': { lat: 41.2419, lng: -77.0468, city: 'Williamsport', state: 'PA', country: 'USA' },
    'muncy bank ballpark': { lat: 41.2419, lng: -77.0468, city: 'Williamsport', state: 'PA', country: 'USA' },
    'george m. steinbrenner field': { lat: 27.9803, lng: -82.5067, city: 'Tampa', state: 'FL', country: 'USA' }
  };

  const TILE_LAYERS = {
    dark: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    },
    light: {
      url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }
  };

  const DEFAULT_MAP_CENTER = [39.4, -96.2];
  const CACHE_PREFIX = 'mlb_sched_map_v1_';
  const STORAGE_THEME_KEY = 'mlb_sched_map_theme';
  const SPEED_INTERVALS_MS = { 1: 900, 2: 420, 4: 180 };

  const REGULAR_GAME_TYPES = new Set(['R', 'A']);
  const POSTSEASON_TYPES = new Set(['F', 'D', 'L', 'W']);
  const SPRING_TYPES = new Set(['S', 'E']);

  // --------------------------------------------------------------------------
  // 2. Application State
  // --------------------------------------------------------------------------
  const state = {
    theme: loadSavedTheme(),
    season: getInitialSeason(),
    includeFullCalendar: false,
    showOffDayTeams: false,
    dimUnselected: false,
    selectedTeams: new Set(MLB_TEAMS.map(t => t.id)),

    // Current season schedule data (normalized)
    schedule: null,
    activeDates: [],       // Ordered YYYY-MM-DD array for the slider
    selectedDateIndex: 0,
    selectedDate: null,    // YYYY-MM-DD string

    // Playback
    isPlaying: false,
    playSpeed: 1,
    playTimerId: null,

    // UI selection
    sidebarOpen: false,
    activeVenueKey: null,
    currentRenderedVenues: [], // For out-of-view detection

    // In-memory cache: season -> normalized schedule
    seasonCache: new Map(),
    fetchAbortController: null
  };

  // Leaflet references
  let map = null;
  let activeTileLayer = null;
  let markerLayer = null;

  // DOM Element references
  const dom = {};

  // --------------------------------------------------------------------------
  // 3. Pure Date & Formatting Utilities (Timezone-safe)
  // --------------------------------------------------------------------------
  function parseYMD(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function formatYMD(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayYMD() {
    return formatYMD(new Date());
  }

  function buildDateRange(startYMD, endYMD) {
    const dates = [];
    const cur = parseYMD(startYMD);
    const end = parseYMD(endYMD);
    let safety = 0;
    while (cur <= end && safety < 400) {
      dates.push(formatYMD(cur));
      cur.setDate(cur.getDate() + 1);
      safety++;
    }
    return dates;
  }

  function formatDisplayDate(ymd) {
    if (!ymd) return '';
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(parseYMD(ymd));
  }

  function formatShortDate(ymd) {
    if (!ymd) return '';
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric'
    }).format(parseYMD(ymd));
  }

  function formatLocalFirstPitch(isoString, timeTBA) {
    if (!isoString || timeTBA) return 'Time TBD';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Time TBD';
    // MLB API occasionally uses 03:33Z or 07:33Z as a placeholder for TBD start times
    if (d.getUTCMinutes() === 33) return 'Time TBD';
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short'
    }).format(d);
  }

  function getLocalTimeZoneShort() {
    try {
      const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(new Date());
      const tz = parts.find(p => p.type === 'timeZoneName');
      return tz ? tz.value : '';
    } catch {
      return '';
    }
  }

  function getInitialSeason() {
    const now = new Date();
    const year = now.getFullYear();
    // In November & December (after World Series), default to upcoming season
    return now.getMonth() >= 10 ? year + 1 : year;
  }

  function loadSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function teamLogoUrl(teamId) {
    return `https://www.mlbstatic.com/team-logos/${teamId}.svg`;
  }

  function getTeamMeta(teamId, fallbackName, fallbackAbbr) {
    const known = TEAM_BY_ID.get(teamId);
    if (known) return known;
    return {
      id: teamId,
      name: fallbackName || `Team ${teamId}`,
      shortName: fallbackName || fallbackAbbr || 'MLB',
      abbr: fallbackAbbr || (fallbackName ? fallbackName.slice(0, 3).toUpperCase() : 'MLB'),
      league: '',
      division: '',
      color: '#64748b',
      venue: null
    };
  }

  // --------------------------------------------------------------------------
  // 4. Caching & MLB Stats API Fetching
  // --------------------------------------------------------------------------
  function getCacheTTLMs(season) {
    const currentYear = new Date().getFullYear();
    if (season < currentYear) return 7 * 24 * 60 * 60 * 1000; // 7 days for past seasons
    if (season === currentYear) return 15 * 60 * 1000;        // 15 minutes for active season
    return 12 * 60 * 60 * 1000;                               // 12 hours for future seasons
  }

  function readLocalCache(season) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + season);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.v !== 1 || !parsed.gamesByDate) return null;
      const age = Date.now() - (parsed.fetchedAt || 0);
      if (age > getCacheTTLMs(season)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeLocalCache(season, normalized) {
    const key = CACHE_PREFIX + season;
    const serialized = JSON.stringify(normalized);
    try {
      localStorage.setItem(key, serialized);
    } catch {
      // Quota exceeded: evict other cached seasons and retry once
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(CACHE_PREFIX) && k !== key) {
            keys.push(k);
          }
        }
        keys.forEach(k => localStorage.removeItem(k));
        localStorage.setItem(key, serialized);
      } catch {
        // Gracefully skip localStorage; in-memory Map still provides instant scrubbing
      }
    }
  }

  function resolveCoordinates(apiVenue, homeTeamId) {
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

    // Check supplemental neutral-site dictionary by venue name
    const vNameLower = (apiVenue?.name || '').toLowerCase();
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

    // Fallback to home team's hardcoded ballpark coordinates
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

    return null;
  }

  function normalizeSchedulePayload(season, rawJson) {
    const gamesByDate = {};
    const homeVenueFreq = new Map(); // teamId -> Map(venueId -> { count, venue })

    const datesArr = Array.isArray(rawJson?.dates) ? rawJson.dates : [];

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
        const venueInfo = resolveCoordinates(g.venue, homeId);
        if (!venueInfo) continue;

        const homeMeta = getTeamMeta(homeId, homeTeamObj.name, homeTeamObj.abbreviation);
        const awayMeta = getTeamMeta(awayId, awayTeamObj.name, awayTeamObj.abbreviation);

        const compact = {
          pk: g.gamePk,
          gt: g.gameType || 'R',
          dt: g.gameDate || '',
          tba: Boolean(g.status?.startTimeTBD),
          abs: g.status?.abstractGameState || 'Preview',   // Preview | Live | Final
          sc: g.status?.statusCode || 'S',                 // S, P, I, F, DR, etc.
          dst: g.status?.detailedState || 'Scheduled',
          reason: g.status?.reason || '',
          rescheduleDate: g.rescheduleDate || '',
          rescheduledFrom: g.rescheduledFrom || '',
          dh: g.doubleHeader && g.doubleHeader !== 'N' ? g.doubleHeader : '',
          gnum: g.gameNumber || 1,
          desc: g.description || g.seriesDescription || '',
          away: {
            id: awayId,
            name: awayTeamObj.name || awayMeta.name,
            abbr: awayTeamObj.abbreviation || awayMeta.abbr,
            score: typeof g.teams.away.score === 'number' ? g.teams.away.score : null,
            win: Boolean(g.teams.away.isWinner),
            rec: g.teams.away.leagueRecord
              ? `${g.teams.away.leagueRecord.wins}-${g.teams.away.leagueRecord.losses}`
              : ''
          },
          home: {
            id: homeId,
            name: homeTeamObj.name || homeMeta.name,
            abbr: homeTeamObj.abbreviation || homeMeta.abbr,
            score: typeof g.teams.home.score === 'number' ? g.teams.home.score : null,
            win: Boolean(g.teams.home.isWinner),
            rec: g.teams.home.leagueRecord
              ? `${g.teams.home.leagueRecord.wins}-${g.teams.home.leagueRecord.losses}`
              : ''
          },
          venue: {
            id: g.venue?.id || `team-${homeId}`,
            name: g.venue?.name || homeMeta.venue?.name || 'Ballpark',
            city: venueInfo.city,
            state: venueInfo.state,
            country: venueInfo.country,
            lat: Number(venueInfo.lat.toFixed(5)),
            lng: Number(venueInfo.lng.toFixed(5))
          }
        };

        list.push(compact);

        // Track most frequent regular-season home venue per MLB team
        // (Automatically adapts to temporary parks like Steinbrenner Field 2025 or Sutter Health Park)
        if (compact.gt === 'R' && TEAM_BY_ID.has(homeId)) {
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

    // Derive primary home venue for each team this season
    const homeVenues = {};
    for (const team of MLB_TEAMS) {
      const vMap = homeVenueFreq.get(team.id);
      if (vMap && vMap.size > 0) {
        let best = null;
        for (const item of vMap.values()) {
          if (!best || item.count > best.count) best = item;
        }
        homeVenues[team.id] = best.venue;
      } else {
        homeVenues[team.id] = { id: `fallback-${team.id}`, ...team.venue };
      }
    }

    return {
      v: 1,
      season,
      fetchedAt: Date.now(),
      gamesByDate,
      homeVenues
    };
  }

  async function fetchSeasonSchedule(season, { forceRefresh = false } = {}) {
    if (!forceRefresh && state.seasonCache.has(season)) {
      return state.seasonCache.get(season);
    }

    if (!forceRefresh) {
      const cached = readLocalCache(season);
      if (cached) {
        state.seasonCache.set(season, cached);
        return cached;
      }
    }

    if (state.fetchAbortController) {
      state.fetchAbortController.abort();
    }
    state.fetchAbortController = new AbortController();

    const url = `https://statsapi.mlb.com/api/v1/schedule?sportId=1&season=${encodeURIComponent(season)}&hydrate=team,venue`;
    const response = await fetch(url, { signal: state.fetchAbortController.signal });
    if (!response.ok) {
      throw new Error(`MLB API returned HTTP ${response.status}`);
    }

    const json = await response.json();
    const normalized = normalizeSchedulePayload(season, json);
    state.seasonCache.set(season, normalized);
    writeLocalCache(season, normalized);
    return normalized;
  }

  // --------------------------------------------------------------------------
  // 5. Season Loading & Date Range Computation
  // --------------------------------------------------------------------------
  function getVisibleGamesForDate(schedule, ymd, includeFull) {
    const all = schedule?.gamesByDate?.[ymd] || [];
    if (includeFull) return all;
    return all.filter(g => REGULAR_GAME_TYPES.has(g.gt));
  }

  function computeActiveDates(schedule, includeFull) {
    const allDates = Object.keys(schedule.gamesByDate).sort();
    if (allDates.length === 0) return [];

    if (includeFull) {
      return buildDateRange(allDates[0], allDates[allDates.length - 1]);
    }

    // Regular season bounds: first 'R' game through last 'R' game
    const regDates = allDates.filter(d =>
      schedule.gamesByDate[d].some(g => g.gt === 'R')
    );

    if (regDates.length === 0) {
      return buildDateRange(allDates[0], allDates[allDates.length - 1]);
    }

    return buildDateRange(regDates[0], regDates[regDates.length - 1]);
  }

  function pickDefaultDateForSeason(schedule, activeDates) {
    if (activeDates.length === 0) return null;

    const today = getTodayYMD();
    if (activeDates.includes(today)) {
      return today;
    }

    // Prefer Traditional Opening Day (first Regular Season date with >= 5 games)
    for (const d of activeDates) {
      const regGames = (schedule.gamesByDate[d] || []).filter(g => g.gt === 'R');
      if (regGames.length >= 5) return d;
    }

    // Fallback to first date with any Regular Season game
    for (const d of activeDates) {
      if ((schedule.gamesByDate[d] || []).some(g => g.gt === 'R')) return d;
    }

    return activeDates[0];
  }

  async function loadSeason(season, { forceRefresh = false, allowFallback = false } = {}) {
    stopTimelapse();
    state.season = Number(season);
    dom.seasonSelect.value = String(state.season);

    showLoading(`Loading ${state.season} MLB schedule...`);
    hideError();

    if (forceRefresh) {
      dom.btnRefreshData.classList.add('is-spinning');
    }

    try {
      const schedule = await fetchSeasonSchedule(state.season, { forceRefresh });
      const hasGames = Object.keys(schedule.gamesByDate).length > 0;

      // If upcoming season isn't published yet on MLB API, smoothly fall back to previous year
      if (!hasGames && allowFallback && state.season > 2025) {
        const fallbackYear = state.season - 1;
        showLoading(`${state.season} schedule unavailable — loading ${fallbackYear}...`);
        return await loadSeason(fallbackYear, { forceRefresh: false, allowFallback: false });
      }

      state.schedule = schedule;
      rebuildActiveDateRange({ preferResetDate: true });
      hideLoading();
      renderCurrentDate();
    } catch (err) {
      if (err.name === 'AbortError') return;
      hideLoading();
      showError(`Could not load ${state.season} schedule (${err.message}).`);
    } finally {
      dom.btnRefreshData.classList.remove('is-spinning');
    }
  }

  function rebuildActiveDateRange({ preferResetDate = false } = {}) {
    if (!state.schedule) return;
    const prevDate = state.selectedDate;
    state.activeDates = computeActiveDates(state.schedule, state.includeFullCalendar);

    if (state.activeDates.length === 0) {
      state.selectedDate = null;
      state.selectedDateIndex = 0;
      dom.dateSlider.min = '0';
      dom.dateSlider.max = '0';
      dom.dateSlider.value = '0';
      dom.rangeStartLabel.textContent = '—';
      dom.rangeEndLabel.textContent = '—';
      return;
    }

    const first = state.activeDates[0];
    const last = state.activeDates[state.activeDates.length - 1];

    dom.dateSlider.min = '0';
    dom.dateSlider.max = String(state.activeDates.length - 1);
    dom.datePicker.min = first;
    dom.datePicker.max = last;
    dom.rangeStartLabel.textContent = formatShortDate(first);
    dom.rangeEndLabel.textContent = formatShortDate(last);

    let targetDate = null;
    if (!preferResetDate && prevDate) {
      if (state.activeDates.includes(prevDate)) {
        targetDate = prevDate;
      } else if (prevDate < first) {
        targetDate = first;
      } else {
        targetDate = last;
      }
    } else {
      targetDate = pickDefaultDateForSeason(state.schedule, state.activeDates);
    }

    const idx = Math.max(0, state.activeDates.indexOf(targetDate));
    state.selectedDateIndex = idx;
    state.selectedDate = state.activeDates[idx];

    // Update jump anchor button label ("Today" vs "Opening Day")
    const todayInRange = state.activeDates.includes(getTodayYMD());
    dom.btnJumpAnchor.textContent = todayInRange ? 'Today' : 'Opening Day';
    dom.btnJumpAnchor.title = todayInRange
      ? 'Jump to today’s games'
      : 'Jump to Opening Day';
  }

  function setDateByIndex(index) {
    if (state.activeDates.length === 0) return;
    const clamped = Math.max(0, Math.min(state.activeDates.length - 1, index));
    state.selectedDateIndex = clamped;
    state.selectedDate = state.activeDates[clamped];
    renderCurrentDate();
  }

  function setDateByYMD(ymd) {
    if (!ymd || state.activeDates.length === 0) return;
    const exactIdx = state.activeDates.indexOf(ymd);
    if (exactIdx !== -1) {
      setDateByIndex(exactIdx);
      return;
    }
    // Clamp to nearest bound if user typed a date outside active range
    if (ymd < state.activeDates[0]) {
      setDateByIndex(0);
    } else {
      setDateByIndex(state.activeDates.length - 1);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Game Status & Phase Classification
  // --------------------------------------------------------------------------
  function isPostponedOrCancelled(game) {
    const code = game.sc;
    const dst = (game.dst || '').toLowerCase();
    return (
      code === 'DR' ||
      code === 'DI' ||
      code === 'CR' ||
      code === 'CI' ||
      dst.includes('postponed') ||
      dst.includes('cancelled') ||
      dst.includes('canceled')
    );
  }

  function isLiveGame(game) {
    return game.abs === 'Live' && !isPostponedOrCancelled(game);
  }

  function isFinalGame(game) {
    return game.abs === 'Final' && !isPostponedOrCancelled(game);
  }

  function isNeutralSiteGame(game) {
    if (!state.schedule) return false;
    if (game.gt === 'A') return true;
    const expectedHomeVenue = state.schedule.homeVenues?.[game.home.id];
    if (!expectedHomeVenue) return false;
    // Only flag Regular Season / Postseason neutral sites (Spring Training is naturally at spring complexes)
    if (SPRING_TYPES.has(game.gt)) return false;
    return String(expectedHomeVenue.id) !== String(game.venue.id);
  }

  function isRemoteInternationalCoords(lat, lng) {
    // Outside continental US & Canada bounding box
    return lat < 23.5 || lat > 50.5 || lng < -126.5 || lng > -64.5;
  }

  function detectDayPhase(ymd, games) {
    if (games.some(g => g.gt === 'A')) {
      return { label: 'All-Star Game', className: 'phase-allstar' };
    }
    if (games.some(g => POSTSEASON_TYPES.has(g.gt))) {
      return { label: 'Postseason', className: 'phase-postseason' };
    }
    if (games.some(g => g.gt === 'R')) {
      return { label: 'Regular Season', className: '' };
    }
    if (games.some(g => SPRING_TYPES.has(g.gt))) {
      return { label: 'Spring Training', className: 'phase-spring' };
    }

    // Zero games on this date — check if it's the All-Star Break (within 3 days of an 'A' game)
    if (state.schedule && ymd) {
      const target = parseYMD(ymd).getTime();
      for (const [d, list] of Object.entries(state.schedule.gamesByDate)) {
        if (list.some(g => g.gt === 'A')) {
          const diffDays = Math.abs(target - parseYMD(d).getTime()) / (24 * 60 * 60 * 1000);
          if (diffDays <= 3.5) {
            return { label: 'All-Star Break', className: 'phase-allstar' };
          }
        }
      }
    }

    return { label: 'Off Day', className: '' };
  }

  function gameTypeLabel(gt) {
    switch (gt) {
      case 'S': return 'Spring Training';
      case 'E': return 'Exhibition';
      case 'A': return 'All-Star Game';
      case 'F': return 'Wild Card';
      case 'D': return 'Division Series';
      case 'L': return 'League Championship';
      case 'W': return 'World Series';
      default: return 'Regular Season';
    }
  }

  // --------------------------------------------------------------------------
  // 7. Map Initialization & Marker Rendering
  // --------------------------------------------------------------------------
  function initMap() {
    const isNarrow = window.innerWidth < 768;
    map = L.map('map', {
      center: DEFAULT_MAP_CENTER,
      zoom: isNarrow ? 3 : 4,
      minZoom: 2,
      maxZoom: 16,
      zoomControl: false,
      worldCopyJump: true
    });

    L.control.zoom({ position: 'topright' }).addTo(map);
    markerLayer = L.layerGroup().addTo(map);

    applyTheme(state.theme);

    map.on('click', () => {
      closeDetailDrawer();
    });

    map.on('moveend zoomend', () => {
      updateOutOfViewChips();
    });
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    if (map) {
      if (activeTileLayer) {
        map.removeLayer(activeTileLayer);
      }
      const cfg = TILE_LAYERS[theme] || TILE_LAYERS.dark;
      activeTileLayer = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);
    }
  }

  function resetMapView() {
    if (!map) return;
    const isNarrow = window.innerWidth < 768;
    map.flyTo(DEFAULT_MAP_CENTER, isNarrow ? 3 : 4, { duration: 0.65 });
  }

  function buildLogoImgHtml(teamId, abbr, sizeClass = 'marker-logo-img') {
    const safeAbbr = escapeHtml(abbr || 'MLB');
    return `
      <img
        class="${sizeClass}"
        src="${teamLogoUrl(teamId)}"
        alt="${safeAbbr}"
        loading="lazy"
        onerror="this.style.display='none';this.nextElementSibling.style.display='inline';"
      /><span class="marker-logo-fallback" style="display:none;">${safeAbbr}</span>
    `;
  }

  function renderCurrentDate() {
    if (!state.schedule || !state.selectedDate) return;

    const ymd = state.selectedDate;
    const allDayGames = getVisibleGamesForDate(state.schedule, ymd, state.includeFullCalendar);

    // Sync scrubber UI
    dom.dateSlider.value = String(state.selectedDateIndex);
    dom.datePicker.value = ymd;
    dom.selectedDateLabel.textContent = formatDisplayDate(ymd);
    dom.btnPrevDay.disabled = state.selectedDateIndex <= 0;
    dom.btnNextDay.disabled = state.selectedDateIndex >= state.activeDates.length - 1;

    // Phase badge
    const phase = detectDayPhase(ymd, allDayGames);
    dom.phaseBadge.textContent = phase.label;
    dom.phaseBadge.className = `phase-badge ${phase.className}`.trim();

    // Evaluate team filtering
    const allTeamsSelected = state.selectedTeams.size === MLB_TEAMS.length;
    const matchedGames = [];
    const displayEntries = [];

    for (const game of allDayGames) {
      const isSpecialAllStar = game.gt === 'A';
      const matchesFilter =
        allTeamsSelected ||
        state.selectedTeams.has(game.away.id) ||
        state.selectedTeams.has(game.home.id) ||
        (isSpecialAllStar && state.selectedTeams.size > 0);

      if (matchesFilter) {
        matchedGames.push(game);
        displayEntries.push({ game, dimmed: false });
      } else if (state.dimUnselected) {
        displayEntries.push({ game, dimmed: true });
      }
    }

    // Update games count pill
    const totalCount = allDayGames.length;
    const matchedCount = matchedGames.length;
    const ppdCount = allDayGames.filter(isPostponedOrCancelled).length;
    let countText = '';
    if (totalCount === 0) {
      countText = '0 games';
    } else if (allTeamsSelected) {
      countText = `${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
    } else {
      countText = `${matchedCount} of ${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
    }
    if (ppdCount > 0 && allTeamsSelected) {
      countText += ` · ${ppdCount} PPD`;
    }
    dom.gamesCountLabel.textContent = countText;

    // Update zero-game / All-Star Break banner
    if (totalCount === 0) {
      const msg = phase.label === 'All-Star Break'
        ? 'All-Star Break — No MLB games scheduled today.'
        : 'No MLB games scheduled on this date.';
      dom.statusEmptyText.textContent = msg;
      dom.btnJumpNextGame.classList.remove('hidden');
      dom.statusEmpty.classList.remove('hidden');
    } else if (matchedCount === 0 && !state.dimUnselected) {
      const noneSelected = state.selectedTeams.size === 0;
      dom.statusEmptyText.textContent = noneSelected
        ? 'No teams selected in filter.'
        : 'None of your selected teams play on this date.';
      dom.btnJumpNextGame.classList.toggle('hidden', noneSelected);
      dom.statusEmpty.classList.remove('hidden');
    } else {
      dom.statusEmpty.classList.add('hidden');
    }

    // Update sidebar per-team status tags (HOME / AWAY / PPD / OFF)
    updateSidebarDailyStatuses(allDayGames);

    // Group games by venue (handles doubleheaders & shared venues cleanly)
    const venueGroups = new Map();
    const occupiedVenueIds = new Set();
    const activeTeamIdsToday = new Set();

    for (const g of allDayGames) {
      activeTeamIdsToday.add(g.away.id);
      activeTeamIdsToday.add(g.home.id);
    }

    for (const entry of displayEntries) {
      const v = entry.game.venue;
      const venueKey = `v-${v.id}-${v.lat.toFixed(3)}-${v.lng.toFixed(3)}`;
      occupiedVenueIds.add(String(v.id));

      if (!venueGroups.has(venueKey)) {
        venueGroups.set(venueKey, {
          key: venueKey,
          type: 'game',
          venue: v,
          entries: [],
          allDimmed: true
        });
      }
      const grp = venueGroups.get(venueKey);
      grp.entries.push(entry);
      if (!entry.dimmed) grp.allDimmed = false;
    }

    // Render markers onto Leaflet layer
    markerLayer.clearLayers();
    state.currentRenderedVenues = [];

    let activeDrawerGroup = null;

    // 1. Render Off-Day Teams at Home Park (rendered first so active game markers stack above)
    if (state.showOffDayTeams) {
      for (const team of MLB_TEAMS) {
        if (!state.selectedTeams.has(team.id)) continue;
        if (activeTeamIdsToday.has(team.id)) continue;

        const homeVenue = state.schedule.homeVenues?.[team.id] || { id: `fallback-${team.id}`, ...team.venue };
        if (occupiedVenueIds.has(String(homeVenue.id))) continue;

        const offKey = `off-${team.id}`;
        const offGroup = {
          key: offKey,
          type: 'offday',
          team,
          venue: homeVenue
        };

        const isSelected = state.activeVenueKey === offKey;
        if (isSelected) activeDrawerGroup = offGroup;

        const iconHtml = `
          <div class="mlb-offday-marker ${isSelected ? 'is-selected' : ''}" data-venue-key="${offKey}">
            <div class="offday-logo-disc">
              ${buildLogoImgHtml(team.id, team.abbr)}
            </div>
            <span class="offday-tag">OFF</span>
          </div>
        `;

        const marker = L.marker([homeVenue.lat, homeVenue.lng], {
          icon: L.divIcon({
            className: 'mlb-div-icon',
            html: iconHtml,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          }),
          zIndexOffset: isSelected ? 500 : -200
        });

        marker.bindTooltip(
          `<div class="mlb-tooltip-title">${escapeHtml(team.name)} · Off Day</div>
           <div class="mlb-tooltip-sub">${escapeHtml(homeVenue.name)}</div>`,
          { direction: 'top', offset: [0, -14], className: 'mlb-tooltip' }
        );

        marker.on('click', e => {
          L.DomEvent.stopPropagation(e);
          openDetailDrawer(offGroup);
        });

        marker.addTo(markerLayer);
      }
    }

    // 2. Render Active Game Markers
    for (const grp of venueGroups.values()) {
      const games = grp.entries.map(e => e.game);
      // Sort doubleheaders cleanly by gameNumber then start time
      games.sort((a, b) => (a.gnum - b.gnum) || a.dt.localeCompare(b.dt));

      const primary = games[0];
      const isDoubleheader = games.length > 1;
      const allPostponed = games.every(isPostponedOrCancelled);
      const anyLive = games.some(isLiveGame);
      const anyNeutral = games.some(isNeutralSiteGame);
      const isSelected = state.activeVenueKey === grp.key;

      if (isSelected) activeDrawerGroup = grp;

      const homeMeta = getTeamMeta(primary.home.id, primary.home.name, primary.home.abbr);
      const awayMeta = getTeamMeta(primary.away.id, primary.away.name, primary.away.abbr);

      const classes = ['mlb-marker'];
      if (grp.allDimmed) classes.push('is-dimmed');
      if (allPostponed) classes.push('is-postponed');
      if (isSelected) classes.push('is-selected');

      let badgeHtml = '';
      if (isDoubleheader) {
        badgeHtml += `<span class="marker-badge marker-badge-dh" title="Doubleheader (${games.length} games)">${games.length}x</span>`;
      } else if (allPostponed) {
        badgeHtml += `<span class="marker-badge marker-badge-ppd" title="Postponed">PPD</span>`;
      }
      if (anyNeutral) {
        badgeHtml += `<span class="marker-badge marker-badge-event" title="Special / Neutral Site">&#9733;</span>`;
      }
      if (anyLive) {
        badgeHtml += `<span class="marker-live-dot" title="Game in progress"></span>`;
      }

      const iconHtml = `
        <div class="${classes.join(' ')}" style="--home-color: ${escapeHtml(homeMeta.color)}" data-venue-key="${grp.key}">
          <span class="marker-logo-disc is-away">
            ${buildLogoImgHtml(primary.away.id, awayMeta.abbr)}
          </span>
          <span class="marker-at">@</span>
          <span class="marker-logo-disc is-home">
            ${buildLogoImgHtml(primary.home.id, homeMeta.abbr)}
          </span>
          ${badgeHtml}
        </div>
      `;

      const zOffset = isSelected ? 1000 : (grp.allDimmed ? 10 : (anyLive ? 450 : 200));

      const marker = L.marker([grp.venue.lat, grp.venue.lng], {
        icon: L.divIcon({
          className: 'mlb-div-icon',
          html: iconHtml,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        }),
        zIndexOffset: zOffset
      });

      const tooltipLines = games.map(g => {
        const scorePart = (isFinalGame(g) || isLiveGame(g)) && g.away.score !== null && g.home.score !== null
          ? `${g.away.abbr} ${g.away.score} - ${g.home.score} ${g.home.abbr}`
          : `${g.away.abbr} @ ${g.home.abbr}`;
        const statusPart = isPostponedOrCancelled(g)
          ? g.dst
          : isFinalGame(g)
            ? 'Final'
            : isLiveGame(g)
              ? 'LIVE'
              : formatLocalFirstPitch(g.dt, g.tba);
        return `<div class="mlb-tooltip-title">${escapeHtml(scorePart)} · ${escapeHtml(statusPart)}</div>`;
      }).join('');

      marker.bindTooltip(
        `${tooltipLines}<div class="mlb-tooltip-sub">${escapeHtml(grp.venue.name)}</div>`,
        { direction: 'top', offset: [0, -18], className: 'mlb-tooltip' }
      );

      marker.on('click', e => {
        L.DomEvent.stopPropagation(e);
        openDetailDrawer(grp);
      });

      marker.addTo(markerLayer);

      if (!grp.allDimmed) {
        state.currentRenderedVenues.push(grp);
      }
    }

    // Keep open Detail Drawer synced as user scrubs dates
    if (state.activeVenueKey) {
      if (activeDrawerGroup) {
        renderDetailDrawerContent(activeDrawerGroup);
      } else {
        closeDetailDrawer();
      }
    }

    updateOutOfViewChips();
  }

  function updateOutOfViewChips() {
    if (!map || state.currentRenderedVenues.length === 0) {
      dom.outOfViewBar.classList.add('hidden');
      dom.outOfViewBar.innerHTML = '';
      return;
    }

    const bounds = map.getBounds();
    const remoteOffscreen = state.currentRenderedVenues.filter(grp => {
      const { lat, lng } = grp.venue;
      return isRemoteInternationalCoords(lat, lng) && !bounds.contains([lat, lng]);
    });

    if (remoteOffscreen.length === 0) {
      dom.outOfViewBar.classList.add('hidden');
      dom.outOfViewBar.innerHTML = '';
      return;
    }

    dom.outOfViewBar.innerHTML = remoteOffscreen.map(grp => {
      const g = grp.entries[0].game;
      const city = grp.venue.city || grp.venue.name;
      return `
        <button type="button" class="out-of-view-chip" data-lat="${grp.venue.lat}" data-lng="${grp.venue.lng}" data-key="${escapeHtml(grp.key)}">
          <span>&#127760;</span>
          <span>${escapeHtml(g.away.abbr)} @ ${escapeHtml(g.home.abbr)} in ${escapeHtml(city)}</span>
        </button>
      `;
    }).join('');

    dom.outOfViewBar.classList.remove('hidden');

    dom.outOfViewBar.querySelectorAll('.out-of-view-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const lat = Number(btn.dataset.lat);
        const lng = Number(btn.dataset.lng);
        const key = btn.dataset.key;
        map.flyTo([lat, lng], 6, { duration: 0.9 });
        const found = state.currentRenderedVenues.find(v => v.key === key);
        if (found) openDetailDrawer(found);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8. Ballpark Detail Card / Drawer
  // --------------------------------------------------------------------------
  function openDetailDrawer(group) {
    state.activeVenueKey = group.key;
    renderDetailDrawerContent(group);
    dom.detailDrawer.classList.remove('hidden');

    // Update marker highlight immediately without full rebuild
    document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
      .forEach(el => el.classList.remove('is-selected'));
    const activeEl = document.querySelector(`[data-venue-key="${CSS.escape(group.key)}"]`);
    if (activeEl) activeEl.classList.add('is-selected');
  }

  function closeDetailDrawer() {
    if (!state.activeVenueKey && dom.detailDrawer.classList.contains('hidden')) return;
    state.activeVenueKey = null;
    dom.detailDrawer.classList.add('hidden');
    document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
      .forEach(el => el.classList.remove('is-selected'));
  }

  function renderDetailDrawerContent(group) {
    const v = group.venue;
    dom.detailVenueName.textContent = v.name;
    const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
    dom.detailVenueLocation.textContent = locParts.join(', ');

    if (group.type === 'offday') {
      dom.detailBadges.innerHTML = `<span class="detail-badge badge-off">Off Day</span>`;
      dom.detailBody.innerHTML = `
        <div class="offday-card">
          <div class="matchup-logo-disc" style="--team-color: ${escapeHtml(group.team.color)}">
            ${buildLogoImgHtml(group.team.id, group.team.abbr, '')}
          </div>
          <div>
            <strong>${escapeHtml(group.team.name)}</strong>
            <p>No game scheduled on ${escapeHtml(formatDisplayDate(state.selectedDate))}.</p>
          </div>
        </div>
      `;
      return;
    }

    const games = group.entries.map(e => e.game);
    const badges = [];
    if (games.length > 1) {
      badges.push(`<span class="detail-badge badge-dh">Doubleheader · ${games.length} Games</span>`);
    }
    if (games.some(isNeutralSiteGame)) {
      badges.push(`<span class="detail-badge badge-neutral">Special / Neutral Site</span>`);
    }
    const primaryType = gameTypeLabel(games[0].gt);
    badges.push(`<span class="detail-badge">${escapeHtml(primaryType)}</span>`);
    dom.detailBadges.innerHTML = badges.join('');

    dom.detailBody.innerHTML = games.map((g, idx) => {
      const awayMeta = getTeamMeta(g.away.id, g.away.name, g.away.abbr);
      const homeMeta = getTeamMeta(g.home.id, g.home.name, g.home.abbr);
      const postponed = isPostponedOrCancelled(g);
      const live = isLiveGame(g);
      const final = isFinalGame(g);
      const showScore = (live || final) && g.away.score !== null && g.home.score !== null;

      let statusClass = 'st-scheduled';
      let statusLabel = g.dst || 'Scheduled';
      if (postponed) {
        statusClass = 'st-postponed';
      } else if (live) {
        statusClass = 'st-live';
        statusLabel = g.dst === 'In Progress' ? 'LIVE' : g.dst;
      } else if (final) {
        statusClass = 'st-final';
      }

      const firstPitch = formatLocalFirstPitch(g.dt, g.tba);
      const gameHeaderLeft = games.length > 1
        ? `Game ${g.gnum || idx + 1} · ${firstPitch}`
        : firstPitch;

      const awayLoser = final && g.home.win && !g.away.win;
      const homeLoser = final && g.away.win && !g.home.win;

      const notes = [];
      if (g.desc && g.desc !== primaryType && !g.desc.toLowerCase().includes('regular season')) {
        notes.push(g.desc);
      }
      if (postponed && g.reason) {
        notes.push(`Reason: ${g.reason}`);
      }
      if (g.rescheduleDate) {
        const resDate = g.rescheduleDate.slice(0, 10);
        notes.push(`Rescheduled to ${formatDisplayDate(resDate)}`);
      } else if (g.rescheduledFrom) {
        const fromDate = g.rescheduledFrom.slice(0, 10);
        notes.push(`Makeup from ${formatDisplayDate(fromDate)}`);
      }

      return `
        <article class="matchup-card">
          <div class="matchup-card-top">
            <span class="matchup-time">${escapeHtml(gameHeaderLeft)}</span>
            <span class="game-status-pill ${statusClass}">${escapeHtml(statusLabel)}</span>
          </div>

          <div class="matchup-teams">
            <div class="matchup-team-row ${awayLoser ? 'is-loser' : ''}">
              <div class="matchup-team-left">
                <span class="matchup-logo-disc" style="--team-color: ${escapeHtml(awayMeta.color)}">
                  ${buildLogoImgHtml(g.away.id, awayMeta.abbr, '')}
                </span>
                <div class="matchup-team-info">
                  <span class="matchup-team-name">${escapeHtml(g.away.name)}</span>
                  <span class="matchup-team-meta">Away${g.away.rec ? ` · ${escapeHtml(g.away.rec)}` : ''}</span>
                </div>
              </div>
              <span class="matchup-team-score">${showScore ? g.away.score : ''}</span>
            </div>

            <div class="matchup-team-row ${homeLoser ? 'is-loser' : ''}">
              <div class="matchup-team-left">
                <span class="matchup-logo-disc" style="--team-color: ${escapeHtml(homeMeta.color)}">
                  ${buildLogoImgHtml(g.home.id, homeMeta.abbr, '')}
                </span>
                <div class="matchup-team-info">
                  <span class="matchup-team-name">${escapeHtml(g.home.name)}</span>
                  <span class="matchup-team-meta">Home${g.home.rec ? ` · ${escapeHtml(g.home.rec)}` : ''}</span>
                </div>
              </div>
              <span class="matchup-team-score">${showScore ? g.home.score : ''}</span>
            </div>
          </div>

          ${notes.length > 0 ? `<div class="matchup-note">${notes.map(escapeHtml).join(' &bull; ')}</div>` : ''}
        </article>
      `;
    }).join('');
  }

  // --------------------------------------------------------------------------
  // 9. Collapsible Team Filter Sidebar
  // --------------------------------------------------------------------------
  function buildSidebar() {
    const html = DIVISIONS_ORDER.map(leagueBlock => {
      const divHtml = leagueBlock.divisions.map(divName => {
        const teams = MLB_TEAMS.filter(t => t.division === divName);
        const rows = teams.map(team => `
          <label class="team-row" style="--team-color: ${escapeHtml(team.color)}" data-team-row="${team.id}">
            <input type="checkbox" class="team-checkbox" data-team-id="${team.id}" data-division="${escapeHtml(divName)}" data-league="${team.league}" checked />
            <span class="team-mini-logo-wrap">
              ${buildLogoImgHtml(team.id, team.abbr, 'team-mini-logo')}
            </span>
            <span class="team-row-name">${escapeHtml(team.name)}</span>
            <span class="team-status-tag status-off" data-team-status="${team.id}">OFF</span>
          </label>
        `).join('');

        return `
          <div class="division-block" data-division-block="${escapeHtml(divName)}">
            <div class="division-header">
              <label class="division-toggle-label">
                <input type="checkbox" class="division-checkbox" data-division="${escapeHtml(divName)}" checked />
                <span>${escapeHtml(divName)}</span>
              </label>
              <span class="division-count" data-division-count="${escapeHtml(divName)}">5/5</span>
            </div>
            <div class="division-teams">${rows}</div>
          </div>
        `;
      }).join('');

      return `<div class="league-heading">${escapeHtml(leagueBlock.leagueName)}</div>${divHtml}`;
    }).join('');

    dom.sidebarDivisions.innerHTML = html;

    // Bind individual team checkboxes
    dom.sidebarDivisions.querySelectorAll('.team-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = Number(cb.dataset.teamId);
        if (cb.checked) state.selectedTeams.add(id);
        else state.selectedTeams.delete(id);
        syncFilterUI();
        renderCurrentDate();
      });
    });

    // Bind division checkboxes
    dom.sidebarDivisions.querySelectorAll('.division-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const divName = cb.dataset.division;
        const checked = cb.checked;
        MLB_TEAMS.filter(t => t.division === divName).forEach(t => {
          if (checked) state.selectedTeams.add(t.id);
          else state.selectedTeams.delete(t.id);
        });
        syncFilterUI();
        renderCurrentDate();
      });
    });

    syncFilterUI();
  }

  function syncFilterUI() {
    const count = state.selectedTeams.size;
    dom.filterCountBadge.textContent = String(count);
    dom.btnSidebarToggle.classList.toggle('is-filtered', count < MLB_TEAMS.length);

    if (count === MLB_TEAMS.length) {
      dom.sidebarSelectionSummary.textContent = 'All 30 teams active';
    } else if (count === 0) {
      dom.sidebarSelectionSummary.textContent = 'No teams selected';
    } else {
      dom.sidebarSelectionSummary.textContent = `${count} of 30 teams selected`;
    }

    // Sync team checkboxes
    dom.sidebarDivisions.querySelectorAll('.team-checkbox').forEach(cb => {
      cb.checked = state.selectedTeams.has(Number(cb.dataset.teamId));
    });

    // Sync division checkboxes + counts
    dom.sidebarDivisions.querySelectorAll('.division-checkbox').forEach(cb => {
      const divName = cb.dataset.division;
      const divTeams = MLB_TEAMS.filter(t => t.division === divName);
      const checkedCount = divTeams.filter(t => state.selectedTeams.has(t.id)).length;
      cb.checked = checkedCount === divTeams.length;
      cb.indeterminate = checkedCount > 0 && checkedCount < divTeams.length;
      const countEl = dom.sidebarDivisions.querySelector(`[data-division-count="${CSS.escape(divName)}"]`);
      if (countEl) countEl.textContent = `${checkedCount}/${divTeams.length}`;
    });

    // Sync AL / NL league quick-toggle button active states
    ['AL', 'NL'].forEach(league => {
      const leagueTeams = MLB_TEAMS.filter(t => t.league === league);
      const allIn = leagueTeams.every(t => state.selectedTeams.has(t.id));
      const btn = league === 'AL' ? dom.btnToggleAL : dom.btnToggleNL;
      btn.classList.toggle('is-active', allIn);
    });
  }

  function updateSidebarDailyStatuses(dayGames) {
    const statusMap = new Map();
    const setStatus = (teamId, next) => {
      const cur = statusMap.get(teamId);
      // Do not overwrite an active HOME/AWAY status with a PPD game from a split doubleheader
      if (cur && cur.cls !== 'status-ppd' && next.cls === 'status-ppd') return;
      statusMap.set(teamId, next);
    };
    for (const g of dayGames) {
      const ppd = isPostponedOrCancelled(g);
      setStatus(g.home.id, ppd ? { text: 'PPD', cls: 'status-ppd' } : { text: 'HOME', cls: 'status-home' });
      setStatus(g.away.id, ppd ? { text: 'PPD', cls: 'status-ppd' } : { text: 'AWAY', cls: 'status-away' });
    }

    for (const team of MLB_TEAMS) {
      const el = dom.sidebarDivisions.querySelector(`[data-team-status="${team.id}"]`);
      if (!el) continue;
      const st = statusMap.get(team.id) || { text: 'OFF', cls: 'status-off' };
      el.textContent = st.text;
      el.className = `team-status-tag ${st.cls}`;
    }
  }

  function setSidebarOpen(open) {
    state.sidebarOpen = open;
    dom.teamSidebar.classList.toggle('is-open', open);
    dom.teamSidebar.setAttribute('aria-hidden', String(!open));
    dom.btnSidebarToggle.setAttribute('aria-expanded', String(open));
    dom.sidebarBackdrop.classList.toggle('hidden', !open || window.innerWidth > 600);
  }

  // --------------------------------------------------------------------------
  // 10. Timelapse Playback Engine
  // --------------------------------------------------------------------------
  function startTimelapse() {
    if (state.activeDates.length <= 1) return;
    // If already at the very end, restart from the beginning
    if (state.selectedDateIndex >= state.activeDates.length - 1) {
      setDateByIndex(0);
    }

    state.isPlaying = true;
    updatePlayButtonUI();
    scheduleNextTimelapseTick();
  }

  function scheduleNextTimelapseTick() {
    if (!state.isPlaying) return;
    clearTimeout(state.playTimerId);
    const delay = SPEED_INTERVALS_MS[state.playSpeed] || 900;
    state.playTimerId = setTimeout(() => {
      if (!state.isPlaying) return;
      if (state.selectedDateIndex < state.activeDates.length - 1) {
        setDateByIndex(state.selectedDateIndex + 1);
        scheduleNextTimelapseTick();
      } else {
        stopTimelapse();
      }
    }, delay);
  }

  function stopTimelapse() {
    state.isPlaying = false;
    clearTimeout(state.playTimerId);
    state.playTimerId = null;
    updatePlayButtonUI();
  }

  function toggleTimelapse() {
    if (state.isPlaying) stopTimelapse();
    else startTimelapse();
  }

  function setPlaySpeed(speed) {
    state.playSpeed = Number(speed);
    dom.speedBtns.forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === state.playSpeed);
    });
    if (state.isPlaying) {
      scheduleNextTimelapseTick();
    }
  }

  function updatePlayButtonUI() {
    dom.btnPlayPause.classList.toggle('is-playing', state.isPlaying);
    dom.playIcon.classList.toggle('hidden', state.isPlaying);
    dom.pauseIcon.classList.toggle('hidden', !state.isPlaying);
    dom.playPauseLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
  }

  function jumpToNextGameDay() {
    if (!state.schedule || state.activeDates.length === 0) return;
    const allSelected = state.selectedTeams.size === MLB_TEAMS.length;

    const findMatchingFrom = (start, end, step) => {
      for (let i = start; i !== end; i += step) {
        const games = getVisibleGamesForDate(state.schedule, state.activeDates[i], state.includeFullCalendar);
        const match = games.some(g =>
          allSelected ||
          state.selectedTeams.has(g.away.id) ||
          state.selectedTeams.has(g.home.id)
        );
        if (match) return i;
      }
      return -1;
    };

    // Search forward first, then wrap backward
    let nextIdx = findMatchingFrom(state.selectedDateIndex + 1, state.activeDates.length, 1);
    if (nextIdx === -1) {
      nextIdx = findMatchingFrom(0, state.selectedDateIndex, 1);
    }
    if (nextIdx !== -1) {
      setDateByIndex(nextIdx);
    }
  }

  // --------------------------------------------------------------------------
  // 11. Status Banners Helpers
  // --------------------------------------------------------------------------
  function showLoading(message) {
    dom.statusLoadingText.textContent = message;
    dom.statusLoading.classList.remove('hidden');
  }

  function hideLoading() {
    dom.statusLoading.classList.add('hidden');
  }

  function showError(message) {
    dom.statusErrorText.textContent = message;
    dom.statusError.classList.remove('hidden');
  }

  function hideError() {
    dom.statusError.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 12. Season Dropdown Setup & Event Wiring
  // --------------------------------------------------------------------------
  function populateSeasonSelect() {
    const nowYear = new Date().getFullYear();
    const seasons = new Set([2025, 2026, 2027, nowYear, nowYear + 1]);
    const sorted = Array.from(seasons).sort((a, b) => a - b);

    dom.seasonSelect.innerHTML = sorted
      .map(yr => `<option value="${yr}">${yr} Season</option>`)
      .join('');
    dom.seasonSelect.value = String(state.season);
  }

  function bindEvents() {
    // Top bar
    dom.btnSidebarToggle.addEventListener('click', () => setSidebarOpen(!state.sidebarOpen));
    dom.btnSidebarClose.addEventListener('click', () => setSidebarOpen(false));
    dom.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));

    dom.seasonSelect.addEventListener('change', () => {
      closeDetailDrawer();
      loadSeason(Number(dom.seasonSelect.value), { forceRefresh: false, allowFallback: false });
    });

    dom.toggleFullCalendar.addEventListener('change', () => {
      stopTimelapse();
      state.includeFullCalendar = dom.toggleFullCalendar.checked;
      rebuildActiveDateRange({ preferResetDate: false });
      renderCurrentDate();
    });

    dom.btnResetView.addEventListener('click', resetMapView);

    dom.btnRefreshData.addEventListener('click', () => {
      loadSeason(state.season, { forceRefresh: true, allowFallback: false });
    });

    dom.btnThemeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Status pill actions
    dom.btnRetryFetch.addEventListener('click', () => {
      loadSeason(state.season, { forceRefresh: true, allowFallback: false });
    });

    dom.btnJumpNextGame.addEventListener('click', jumpToNextGameDay);

    // Detail drawer
    dom.btnDetailClose.addEventListener('click', closeDetailDrawer);

    // Sidebar quick actions
    dom.btnSelectAll.addEventListener('click', () => {
      MLB_TEAMS.forEach(t => state.selectedTeams.add(t.id));
      syncFilterUI();
      renderCurrentDate();
    });

    dom.btnClearAll.addEventListener('click', () => {
      state.selectedTeams.clear();
      syncFilterUI();
      renderCurrentDate();
    });

    const toggleLeague = league => {
      const leagueTeams = MLB_TEAMS.filter(t => t.league === league);
      const allSelected = leagueTeams.every(t => state.selectedTeams.has(t.id));
      leagueTeams.forEach(t => {
        if (allSelected) state.selectedTeams.delete(t.id);
        else state.selectedTeams.add(t.id);
      });
      syncFilterUI();
      renderCurrentDate();
    };

    dom.btnToggleAL.addEventListener('click', () => toggleLeague('AL'));
    dom.btnToggleNL.addEventListener('click', () => toggleLeague('NL'));

    dom.toggleOffDayTeams.addEventListener('change', () => {
      state.showOffDayTeams = dom.toggleOffDayTeams.checked;
      renderCurrentDate();
    });

    dom.toggleDimUnselected.addEventListener('change', () => {
      state.dimUnselected = dom.toggleDimUnselected.checked;
      renderCurrentDate();
    });

    // Bottom scrubber & transport
    dom.dateSlider.addEventListener('input', () => {
      stopTimelapse();
      setDateByIndex(Number(dom.dateSlider.value));
    });

    dom.datePicker.addEventListener('change', () => {
      stopTimelapse();
      if (dom.datePicker.value) {
        setDateByYMD(dom.datePicker.value);
      }
    });

    dom.btnPrevDay.addEventListener('click', () => {
      stopTimelapse();
      setDateByIndex(state.selectedDateIndex - 1);
    });

    dom.btnNextDay.addEventListener('click', () => {
      stopTimelapse();
      setDateByIndex(state.selectedDateIndex + 1);
    });

    dom.btnPlayPause.addEventListener('click', toggleTimelapse);

    dom.speedBtns.forEach(btn => {
      btn.addEventListener('click', () => setPlaySpeed(Number(btn.dataset.speed)));
    });

    dom.btnJumpAnchor.addEventListener('click', () => {
      stopTimelapse();
      if (!state.schedule || state.activeDates.length === 0) return;
      const target = pickDefaultDateForSeason(state.schedule, state.activeDates);
      if (target) setDateByYMD(target);
    });

    // Keyboard shortcuts (ignore when typing in inputs/selects)
    document.addEventListener('keydown', e => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopTimelapse();
        setDateByIndex(state.selectedDateIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopTimelapse();
        setDateByIndex(state.selectedDateIndex + 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleTimelapse();
      } else if (e.key === 'Escape') {
        closeDetailDrawer();
        if (state.sidebarOpen) setSidebarOpen(false);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setSidebarOpen(!state.sidebarOpen);
      }
    });

    // Adjust mobile backdrop on resize
    window.addEventListener('resize', () => {
      if (state.sidebarOpen) {
        dom.sidebarBackdrop.classList.toggle('hidden', window.innerWidth > 600);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 13. Bootstrap
  // --------------------------------------------------------------------------
  function cacheDomReferences() {
    dom.seasonSelect = document.getElementById('season-select');
    dom.toggleFullCalendar = document.getElementById('toggle-full-calendar');
    dom.btnSidebarToggle = document.getElementById('btn-sidebar-toggle');
    dom.btnSidebarClose = document.getElementById('btn-sidebar-close');
    dom.filterCountBadge = document.getElementById('filter-count-badge');
    dom.btnResetView = document.getElementById('btn-reset-view');
    dom.btnRefreshData = document.getElementById('btn-refresh-data');
    dom.btnThemeToggle = document.getElementById('btn-theme-toggle');

    dom.statusLoading = document.getElementById('status-loading');
    dom.statusLoadingText = document.getElementById('status-loading-text');
    dom.statusError = document.getElementById('status-error');
    dom.statusErrorText = document.getElementById('status-error-text');
    dom.btnRetryFetch = document.getElementById('btn-retry-fetch');
    dom.statusEmpty = document.getElementById('status-empty');
    dom.statusEmptyText = document.getElementById('status-empty-text');
    dom.btnJumpNextGame = document.getElementById('btn-jump-next-game');
    dom.outOfViewBar = document.getElementById('out-of-view-bar');

    dom.sidebarBackdrop = document.getElementById('sidebar-backdrop');
    dom.teamSidebar = document.getElementById('team-sidebar');
    dom.sidebarSelectionSummary = document.getElementById('sidebar-selection-summary');
    dom.sidebarDivisions = document.getElementById('sidebar-divisions');
    dom.btnSelectAll = document.getElementById('btn-select-all');
    dom.btnClearAll = document.getElementById('btn-clear-all');
    dom.btnToggleAL = document.getElementById('btn-toggle-al');
    dom.btnToggleNL = document.getElementById('btn-toggle-nl');
    dom.toggleOffDayTeams = document.getElementById('toggle-off-day-teams');
    dom.toggleDimUnselected = document.getElementById('toggle-dim-unselected');

    dom.detailDrawer = document.getElementById('detail-drawer');
    dom.detailBadges = document.getElementById('detail-badges');
    dom.detailVenueName = document.getElementById('detail-venue-name');
    dom.detailVenueLocation = document.getElementById('detail-venue-location');
    dom.detailBody = document.getElementById('detail-body');
    dom.btnDetailClose = document.getElementById('btn-detail-close');

    dom.phaseBadge = document.getElementById('phase-badge');
    dom.selectedDateLabel = document.getElementById('selected-date-label');
    dom.gamesCountLabel = document.getElementById('games-count-label');
    dom.timezoneHint = document.getElementById('timezone-hint');
    dom.rangeStartLabel = document.getElementById('range-start-label');
    dom.rangeEndLabel = document.getElementById('range-end-label');
    dom.dateSlider = document.getElementById('date-slider');
    dom.datePicker = document.getElementById('date-picker');
    dom.btnPrevDay = document.getElementById('btn-prev-day');
    dom.btnNextDay = document.getElementById('btn-next-day');
    dom.btnPlayPause = document.getElementById('btn-play-pause');
    dom.playIcon = dom.btnPlayPause.querySelector('.icon-play');
    dom.pauseIcon = dom.btnPlayPause.querySelector('.icon-pause');
    dom.playPauseLabel = document.getElementById('play-pause-label');
    dom.speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
    dom.btnJumpAnchor = document.getElementById('btn-jump-anchor');
  }

  function init() {
    cacheDomReferences();
    populateSeasonSelect();
    buildSidebar();
    initMap();
    bindEvents();

    const tz = getLocalTimeZoneShort();
    if (tz) {
      dom.timezoneHint.textContent = `Times in ${tz}`;
    }

    loadSeason(state.season, { forceRefresh: false, allowFallback: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
