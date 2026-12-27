// Generated from src/ by scripts/build.mjs — edit files in src/ and run `npm run build`.
(() => {
  'use strict';

  // --- src/teams.js ---
  // --------------------------------------------------------------------------
  // 1. Levels & Static MLB Team / Ballpark Fallback Metadata (All 30 Franchises)
  // --------------------------------------------------------------------------
  const LEVELS = [
    { id: 1,  code: 'MLB', label: 'Major League Baseball' },
    { id: 11, code: 'AAA', label: 'Triple-A' },
    { id: 12, code: 'AA',  label: 'Double-A' },
    { id: 13, code: 'A+',  label: 'High-A' },
    { id: 14, code: 'A',   label: 'Single-A' },
    {
      id: 22,
      code: 'D1',
      label: 'NCAA Division I',
      source: {
        type: 'static-json',
        dataKey: 'ncaa_d1',
        gameUrl: g => (g.pk ? `https://www.espn.com/college-baseball/game/_/gameId/${g.pk}` : ''),
        gameUrlLabel: 'ESPN'
      }
    },
    { id: 23, code: 'LMB', label: 'Mexican League' },
    { id: 51, code: 'WBC', label: 'World Baseball Classic' },
    { id: 17, code: 'AFL', label: 'Arizona Fall League', leagueId: 119 }
  ];

  const LEVEL_BY_ID = new Map(LEVELS.map(l => [l.id, l]));

  function getLevelSource(sportId) {
    const lvl = LEVEL_BY_ID.get(sportId);
    const src = lvl?.source || { type: 'mlb-api' };
    const isMlbApi = src.type === 'mlb-api';
    return {
      type: src.type,
      dataKey: src.dataKey || String(sportId),
      leagueId: lvl?.leagueId || null,
      supportsLivePolling: src.supportsLivePolling ?? isMlbApi,
      supportsDetailHydration: src.supportsDetailHydration ?? isMlbApi,
      usePersistentCache: src.usePersistentCache ?? isMlbApi,
      logoUrl: src.logoUrl || (isMlbApi ? (teamId => `https://www.mlbstatic.com/team-logos/${teamId}.svg`) : (() => '')),
      gameUrl: src.gameUrl || (isMlbApi ? (g => `https://www.mlb.com/gameday/${g.pk}`) : (() => '')),
      gameUrlLabel: src.gameUrlLabel || 'Gameday'
    };
  }

  const MLB_TEAMS = [
    // AL East
    {
      id: 110, name: 'Baltimore Orioles', shortName: 'Orioles', abbr: 'BAL', slug: 'orioles',
      league: 'AL', division: 'AL East', color: '#DF4601', altColor: '#a1a1aa',
      venue: { name: 'Oriole Park at Camden Yards', city: 'Baltimore', state: 'MD', country: 'USA', lat: 39.2839, lng: -76.6217 }
    },
    {
      id: 111, name: 'Boston Red Sox', shortName: 'Red Sox', abbr: 'BOS', slug: 'redsox',
      league: 'AL', division: 'AL East', color: '#BD3039', altColor: '#60a5fa',
      venue: { name: 'Fenway Park', city: 'Boston', state: 'MA', country: 'USA', lat: 42.3467, lng: -71.0972 }
    },
    {
      id: 147, name: 'New York Yankees', shortName: 'Yankees', abbr: 'NYY', slug: 'yankees',
      league: 'AL', division: 'AL East', color: '#3b82f6', altColor: '#a1a1aa',
      venue: { name: 'Yankee Stadium', city: 'Bronx', state: 'NY', country: 'USA', lat: 40.8296, lng: -73.9262 }
    },
    {
      id: 139, name: 'Tampa Bay Rays', shortName: 'Rays', abbr: 'TB', slug: 'rays',
      league: 'AL', division: 'AL East', color: '#38bdf8', altColor: '#818cf8',
      venue: { name: 'Tropicana Field', city: 'St. Petersburg', state: 'FL', country: 'USA', lat: 27.7682, lng: -82.6534 }
    },
    {
      id: 141, name: 'Toronto Blue Jays', shortName: 'Blue Jays', abbr: 'TOR', slug: 'bluejays',
      league: 'AL', division: 'AL East', color: '#2563eb', altColor: '#ef4444',
      venue: { name: 'Rogers Centre', city: 'Toronto', state: 'ON', country: 'Canada', lat: 43.6414, lng: -79.3894 }
    },

    // AL Central
    {
      id: 145, name: 'Chicago White Sox', shortName: 'White Sox', abbr: 'CWS', slug: 'whitesox',
      league: 'AL', division: 'AL Central', color: '#a1a1aa', altColor: '#52525b',
      venue: { name: 'Rate Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.8300, lng: -87.6339 }
    },
    {
      id: 114, name: 'Cleveland Guardians', shortName: 'Guardians', abbr: 'CLE', slug: 'guardians',
      league: 'AL', division: 'AL Central', color: '#E31937', altColor: '#60a5fa',
      venue: { name: 'Progressive Field', city: 'Cleveland', state: 'OH', country: 'USA', lat: 41.4962, lng: -81.6852 }
    },
    {
      id: 116, name: 'Detroit Tigers', shortName: 'Tigers', abbr: 'DET', slug: 'tigers',
      league: 'AL', division: 'AL Central', color: '#FA4616', altColor: '#60a5fa',
      venue: { name: 'Comerica Park', city: 'Detroit', state: 'MI', country: 'USA', lat: 42.3390, lng: -83.0485 }
    },
    {
      id: 118, name: 'Kansas City Royals', shortName: 'Royals', abbr: 'KC', slug: 'royals',
      league: 'AL', division: 'AL Central', color: '#2563eb', altColor: '#eab308',
      venue: { name: 'Kauffman Stadium', city: 'Kansas City', state: 'MO', country: 'USA', lat: 39.0517, lng: -94.4803 }
    },
    {
      id: 142, name: 'Minnesota Twins', shortName: 'Twins', abbr: 'MIN', slug: 'twins',
      league: 'AL', division: 'AL Central', color: '#D31145', altColor: '#60a5fa',
      venue: { name: 'Target Field', city: 'Minneapolis', state: 'MN', country: 'USA', lat: 44.9817, lng: -93.2776 }
    },

    // AL West
    {
      id: 133, name: 'Athletics', shortName: 'Athletics', abbr: 'ATH', slug: 'athletics',
      league: 'AL', division: 'AL West', color: '#16a34a', altColor: '#eab308',
      venue: { name: 'Sutter Health Park', city: 'West Sacramento', state: 'CA', country: 'USA', lat: 38.5804, lng: -121.5138 }
    },
    {
      id: 117, name: 'Houston Astros', shortName: 'Astros', abbr: 'HOU', slug: 'astros',
      league: 'AL', division: 'AL West', color: '#EB6E1F', altColor: '#60a5fa',
      venue: { name: 'Daikin Park', city: 'Houston', state: 'TX', country: 'USA', lat: 29.7573, lng: -95.3555 }
    },
    {
      id: 108, name: 'Los Angeles Angels', shortName: 'Angels', abbr: 'LAA', slug: 'angels',
      league: 'AL', division: 'AL West', color: '#BA0021', altColor: '#a1a1aa',
      venue: { name: 'Angel Stadium', city: 'Anaheim', state: 'CA', country: 'USA', lat: 33.8003, lng: -117.8827 }
    },
    {
      id: 136, name: 'Seattle Mariners', shortName: 'Mariners', abbr: 'SEA', slug: 'mariners',
      league: 'AL', division: 'AL West', color: '#14b8a6', altColor: '#60a5fa',
      venue: { name: 'T-Mobile Park', city: 'Seattle', state: 'WA', country: 'USA', lat: 47.5914, lng: -122.3325 }
    },
    {
      id: 140, name: 'Texas Rangers', shortName: 'Rangers', abbr: 'TEX', slug: 'rangers',
      league: 'AL', division: 'AL West', color: '#2563eb', altColor: '#ef4444',
      venue: { name: 'Globe Life Field', city: 'Arlington', state: 'TX', country: 'USA', lat: 32.7473, lng: -97.0842 }
    },

    // NL East
    {
      id: 144, name: 'Atlanta Braves', shortName: 'Braves', abbr: 'ATL', slug: 'braves',
      league: 'NL', division: 'NL East', color: '#CE1141', altColor: '#60a5fa',
      venue: { name: 'Truist Park', city: 'Atlanta', state: 'GA', country: 'USA', lat: 33.8907, lng: -84.4677 }
    },
    {
      id: 146, name: 'Miami Marlins', shortName: 'Marlins', abbr: 'MIA', slug: 'marlins',
      league: 'NL', division: 'NL East', color: '#00A3E0', altColor: '#ef4444',
      venue: { name: 'loanDepot park', city: 'Miami', state: 'FL', country: 'USA', lat: 25.7781, lng: -80.2197 }
    },
    {
      id: 121, name: 'New York Mets', shortName: 'Mets', abbr: 'NYM', slug: 'mets',
      league: 'NL', division: 'NL East', color: '#FF5910', altColor: '#3b82f6',
      venue: { name: 'Citi Field', city: 'Flushing', state: 'NY', country: 'USA', lat: 40.7571, lng: -73.8458 }
    },
    {
      id: 143, name: 'Philadelphia Phillies', shortName: 'Phillies', abbr: 'PHI', slug: 'phillies',
      league: 'NL', division: 'NL East', color: '#E81828', altColor: '#60a5fa',
      venue: { name: 'Citizens Bank Park', city: 'Philadelphia', state: 'PA', country: 'USA', lat: 39.9061, lng: -75.1665 }
    },
    {
      id: 120, name: 'Washington Nationals', shortName: 'Nationals', abbr: 'WSH', slug: 'nationals',
      league: 'NL', division: 'NL East', color: '#dc2626', altColor: '#60a5fa',
      venue: { name: 'Nationals Park', city: 'Washington', state: 'DC', country: 'USA', lat: 38.8730, lng: -77.0074 }
    },

    // NL Central
    {
      id: 112, name: 'Chicago Cubs', shortName: 'Cubs', abbr: 'CHC', slug: 'cubs',
      league: 'NL', division: 'NL Central', color: '#2563eb', altColor: '#ef4444',
      venue: { name: 'Wrigley Field', city: 'Chicago', state: 'IL', country: 'USA', lat: 41.9484, lng: -87.6553 }
    },
    {
      id: 113, name: 'Cincinnati Reds', shortName: 'Reds', abbr: 'CIN', slug: 'reds',
      league: 'NL', division: 'NL Central', color: '#C6011F', altColor: '#a1a1aa',
      venue: { name: 'Great American Ball Park', city: 'Cincinnati', state: 'OH', country: 'USA', lat: 39.0974, lng: -84.5065 }
    },
    {
      id: 158, name: 'Milwaukee Brewers', shortName: 'Brewers', abbr: 'MIL', slug: 'brewers',
      league: 'NL', division: 'NL Central', color: '#eab308', altColor: '#60a5fa',
      venue: { name: 'American Family Field', city: 'Milwaukee', state: 'WI', country: 'USA', lat: 43.0280, lng: -87.9712 }
    },
    {
      id: 134, name: 'Pittsburgh Pirates', shortName: 'Pirates', abbr: 'PIT', slug: 'pirates',
      league: 'NL', division: 'NL Central', color: '#f59e0b', altColor: '#71717a',
      venue: { name: 'PNC Park', city: 'Pittsburgh', state: 'PA', country: 'USA', lat: 40.4469, lng: -80.0057 }
    },
    {
      id: 138, name: 'St. Louis Cardinals', shortName: 'Cardinals', abbr: 'STL', slug: 'cardinals',
      league: 'NL', division: 'NL Central', color: '#C41E3A', altColor: '#60a5fa',
      venue: { name: 'Busch Stadium', city: 'St. Louis', state: 'MO', country: 'USA', lat: 38.6226, lng: -90.1928 }
    },

    // NL West
    {
      id: 109, name: 'Arizona Diamondbacks', shortName: 'D-backs', abbr: 'AZ', slug: 'dbacks',
      league: 'NL', division: 'NL West', color: '#A71930', altColor: '#2dd4bf',
      venue: { name: 'Chase Field', city: 'Phoenix', state: 'AZ', country: 'USA', lat: 33.4455, lng: -112.0667 }
    },
    {
      id: 115, name: 'Colorado Rockies', shortName: 'Rockies', abbr: 'COL', slug: 'rockies',
      league: 'NL', division: 'NL West', color: '#8b5cf6', altColor: '#a1a1aa',
      venue: { name: 'Coors Field', city: 'Denver', state: 'CO', country: 'USA', lat: 39.7559, lng: -104.9942 }
    },
    {
      id: 119, name: 'Los Angeles Dodgers', shortName: 'Dodgers', abbr: 'LAD', slug: 'dodgers',
      league: 'NL', division: 'NL West', color: '#2563eb', altColor: '#ef4444',
      venue: { name: 'Dodger Stadium', city: 'Los Angeles', state: 'CA', country: 'USA', lat: 34.0739, lng: -118.2400 }
    },
    {
      id: 135, name: 'San Diego Padres', shortName: 'Padres', abbr: 'SD', slug: 'padres',
      league: 'NL', division: 'NL West', color: '#eab308', altColor: '#a16207',
      venue: { name: 'Petco Park', city: 'San Diego', state: 'CA', country: 'USA', lat: 32.7076, lng: -117.1570 }
    },
    {
      id: 137, name: 'San Francisco Giants', shortName: 'Giants', abbr: 'SF', slug: 'giants',
      league: 'NL', division: 'NL West', color: '#FD5A1E', altColor: '#a1a1aa',
      venue: { name: 'Oracle Park', city: 'San Francisco', state: 'CA', country: 'USA', lat: 37.7786, lng: -122.3893 }
    }
  ];

  const TEAM_BY_ID = new Map(MLB_TEAMS.map(t => [t.id, t]));

  const DIVISIONS_ORDER = [
    { league: 'AL', leagueName: 'American League', divisions: ['AL East', 'AL Central', 'AL West'] },
    { league: 'NL', leagueName: 'National League', divisions: ['NL East', 'NL Central', 'NL West'] }
  ];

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
    'george m. steinbrenner field': { lat: 27.9803, lng: -82.5067, city: 'Tampa', state: 'FL', country: 'USA' },
    'estadio quisqueya': { lat: 18.4819, lng: -69.9219, city: 'Santo Domingo', state: '', country: 'Dominican Republic' },
    'estadio mobil super': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
    'walmart park': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
    'palacio sultan': { lat: 25.7167, lng: -100.3156, city: 'Monterrey', state: 'NL', country: 'Mexico' },
    'kino veterans memorial stadium': { lat: 32.1778, lng: -110.9289, city: 'Tucson', state: 'AZ', country: 'USA' },
    'estadio francisco villa': { lat: 24.0277, lng: -104.6426, city: 'Durango', state: '', country: 'Mexico' },
    'estadio hermanos serdan': { lat: 19.0772, lng: -98.1656, city: 'Puebla', state: '', country: 'Mexico' },
    'estadio alberto romo chavez': { lat: 21.8837, lng: -102.2757, city: 'Aguascalientes', state: '', country: 'Mexico' },
    'estadio de la revolucion': { lat: 25.5419, lng: -103.4281, city: 'Torreón', state: '', country: 'Mexico' },
    'parque centenario 27 de febrero': { lat: 17.9814, lng: -92.9447, city: 'Villahermosa', state: '', country: 'Mexico' },
    'parque francisco i. madero': { lat: 25.4368, lng: -100.9718, city: 'Saltillo', state: '', country: 'Mexico' },
    'estadio beto avila': { lat: 19.1604, lng: -96.1228, city: 'Veracruz', state: '', country: 'Mexico' },
    'estadio panamericano de los charros': { lat: 20.7289, lng: -103.3849, city: 'Zapopan', state: '', country: 'Mexico' },
    'kukulcan': { lat: 20.9462, lng: -89.5919, city: 'Mérida', state: '', country: 'Mexico' },
    'parque la junta': { lat: 27.4864, lng: -99.5142, city: 'Nuevo Laredo', state: '', country: 'Mexico' },
    'estadio domingo santana': { lat: 21.1235, lng: -101.6524, city: 'León', state: '', country: 'Mexico' },
    'nelson barrera romellon': { lat: 19.8321, lng: -90.5179, city: 'Campeche', state: '', country: 'Mexico' },
    'estadio kickapoo lucky eagle': { lat: 26.9125, lng: -101.4192, city: 'Monclova', state: '', country: 'Mexico' },
    'uni-trade stadium': { lat: 27.5476, lng: -99.4547, city: 'Laredo', state: 'TX', country: 'USA' },
    'estadio chihuahua': { lat: 28.6976, lng: -106.1058, city: 'Chihuahua', state: '', country: 'Mexico' },
    'estadio conspiradores': { lat: 20.4712, lng: -100.2856, city: 'Querétaro', state: '', country: 'Mexico' },
    'toros mobil park': { lat: 32.5021, lng: -116.9255, city: 'Tijuana', state: '', country: 'Mexico' },
    "estadio yu'va": { lat: 17.0681, lng: -96.7124, city: 'Oaxaca', state: '', country: 'Mexico' }
  };
  // --- src/state.js ---
  // Free, zero-API-key Esri basemap tiles (works locally over file:// and on GitHub Pages)
  const TILE_LAYERS = {
    terrain: {
      dark: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        refUrl: null,
        className: 'map-tiles-terrain',
        attribution: 'Tiles &copy; Esri &mdash; Esri, USGS, NOAA'
      },
      light: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        refUrl: null,
        className: 'map-tiles-terrain',
        attribution: 'Tiles &copy; Esri &mdash; Esri, USGS, NOAA'
      }
    },
    canvas: {
      dark: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        className: '',
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
      },
      light: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        className: '',
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
      }
    },
    satellite: {
      dark: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        className: '',
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
      },
      light: {
        baseUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        className: '',
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
      }
    }
  };

  const DEFAULT_MAP_CENTER = [39.4, -96.2];
  // Old localStorage schedule-cache keys (mlb_sched_map_v1_/v2_…), purged on startup
  const LEGACY_CACHE_PREFIX = 'mlb_sched_map_v';
  const STORAGE_THEME_KEY = 'baseball_sched_theme';
  const STORAGE_MAP_STYLE_KEY = 'baseball_sched_map_style';
  const STORAGE_MARKER_SIZE_KEY = 'baseball_sched_marker_size';
  const STORAGE_WELCOME_KEY = 'baseball_sched_welcome_seen';
  const STORAGE_SIDEBAR_WIDTH_KEY = 'baseball_sched_sidebar_width';
  const MARKER_SIZE_SCALES = { small: 0.85, normal: 1.0, large: 1.24 };
  const SPEED_INTERVALS_MS = { 1: 900, 2: 420, 4: 180 };

  const REGULAR_GAME_TYPES = new Set(['R', 'A']);
  const POSTSEASON_TYPES = new Set(['F', 'D', 'L', 'W']);
  const SPRING_TYPES = new Set(['S', 'E']);

  // --------------------------------------------------------------------------
  // 2. Application State
  // --------------------------------------------------------------------------
  const state = {
    theme: loadSavedTheme(),
    mapStyle: loadSavedMapStyle(),      // 'terrain' | 'canvas' | 'satellite'
    markerSize: loadSavedMarkerSize(),  // 'small' | 'normal' | 'large'
    season: getInitialSeason(),
    enabledLevels: new Set([1]),         // Active sportIds: 1 (MLB), 11 (AAA), 12 (AA), 13 (A+), 14 (A)
    loadingLevels: new Set(),            // sportIds currently fetching

    includeFullCalendar: false,
    dayNightFilter: 'all',               // 'all' | 'day' | 'night'
    showTravelRoutes: false,
    fullSeasonRouteTeamKey: '',        // e.g. "1_147" or "11_552"
    showOffDayTeams: false,
    dimUnselected: false,
    myTeamKey: '',                       // starred team, e.g. "1_147" (persisted in prefs)

    // Organization & MiLB team filtering
    selectedOrgs: new Set(MLB_TEAMS.map(t => t.id)),
    milbOverrides: new Map(),            // `${sportId}_${teamId}` -> boolean (explicit overrides from clubs tab)
    sidebarMainTab: 'teams',             // 'teams' | 'appearance' | 'more'
    sidebarTab: 'orgs',                  // 'orgs' | 'milb'
    sidebarClubLevelFilter: 'all',       // 'all' | sportId
    searchQuery: '',

    // Active dates & scrubber
    activeDates: [],
    selectedDateIndex: 0,
    selectedDate: null,
    specialDatesMap: new Map(),

    // Playback
    isPlaying: false,
    isScrubbing: false,
    playSpeed: 1,
    playTimerId: null,

    // UI selection
    viewMode: 'map',                     // 'map' | 'table' | 'calendar'
    tableDays: 7,                        // 1 | 7 | 14 | 'all'
    tableSearchQuery: '',
    tableRenderLimit: 250,
    calendarYear: null,
    calendarMonth: null,                 // 0..11
    sidebarOpen: false,
    activeVenueKey: null,
    currentRenderedVenues: [],
    currentUnplacedGames: [],           // matched games at unknown neutral sites (listed, not pinned)

    // In-memory cache: `${season}_${sportId}` -> normalized schedule object
    levelCache: new Map(),
    pendingFetches: new Map(),           // `${season}_${sportId}` -> Promise

    // URL deep-link hand-off (consumed once after the first load)
    pendingUrlDate: null,

    // Last marker specs rendered (used for re-layout on zoom/theme change)
    lastRenderPayload: null,

    // Connectivity / freshness
    usingStaleData: false,
    lastUpdatedAt: null
  };

  const dom = {};

  function getInitialSeason() {
    return new Date().getFullYear();
  }

  function loadSavedTheme() {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function loadSavedMapStyle() {
    if (typeof window === 'undefined') return 'canvas';
    try {
      const saved = localStorage.getItem(STORAGE_MAP_STYLE_KEY);
      if (saved === 'terrain' || saved === 'canvas' || saved === 'satellite') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'canvas';
  }

  function loadSavedMarkerSize() {
    if (typeof window === 'undefined') return 'normal';
    try {
      const saved = localStorage.getItem(STORAGE_MARKER_SIZE_KEY);
      if (saved === 'small' || saved === 'normal' || saved === 'large') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'normal';
  }

  // Leaflet/map handles shared across modules (replaces former top-level `let`s)
  const view = {
    map: null,
    activeTileLayer: null,
    haloLayer: null,
    travelLayer: null,
    leaderLayer: null,
    markerLayer: null,
    activeMarkerRecords: []
  };
  // --- src/prefs.js ---
  // --------------------------------------------------------------------------
  // Persistent user preferences (filters + My Team) in one versioned localStorage key.
  //
  // Pure helpers (serialize/deserialize) are DOM-free and unit-tested; the load/save
  // wrappers are no-ops when storage is unavailable. Share URLs stay date-only.
  // --------------------------------------------------------------------------
  const PREFS_KEY = 'baseball_sched_prefs';
  const PREFS_VERSION = 1;

  const VALID_DN = new Set(['all', 'day', 'night']);
  const MLB_IDS = new Set(MLB_TEAMS.map(t => t.id));
  const TEAM_KEY_RE = /^\d+_\d+$/;

  /** Default filter state (what a first-time visitor sees). */
  function defaultFilterPrefs() {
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
  function serializePrefs(state) {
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
  function deserializePrefs(raw) {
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
  function applyPrefsToState(state, prefs) {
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
  function filtersAreCustomized(state) {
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

  function loadPrefs() {
    try {
      if (typeof localStorage === 'undefined') return deserializePrefs(null);
      return deserializePrefs(JSON.parse(localStorage.getItem(PREFS_KEY) || 'null'));
    } catch {
      return deserializePrefs(null);
    }
  }

  let saveTimer = null;

  /** Debounced save so rapid checkbox clicks write once. */
  function savePrefs(state, { immediate = false } = {}) {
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
  // --- src/store.js ---
  // --------------------------------------------------------------------------
  // Tiny async key-value store on IndexedDB (no dependency).
  //
  // Used for large data (season schedules) that would blow through the ~5 MB
  // localStorage quota. Falls back to an in-memory Map when IndexedDB is missing
  // or fails to open (old Safari private mode, sandboxed iframes, node tests),
  // so callers never have to care which backend is active.
  // --------------------------------------------------------------------------
  const DB_NAME = 'baseball-schedule-map';
  const DB_VERSION = 1;
  const STORE_NAME = 'kv';

  let dbPromise = null;
  const memory = new Map();
  let memoryQuota = Infinity; // test hook: max entries before writes of new keys throw

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(resolve => {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      let req;
      try {
        req = indexedDB.open(DB_NAME, DB_VERSION);
      } catch {
        resolve(null);
        return;
      }
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    });
    return dbPromise;
  }

  function runTx(db, mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const req = fn(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(req?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
  }

  /** @returns {Promise<any>} stored value (a fresh copy) or undefined */
  async function storeGet(key) {
    const db = await openDb();
    if (!db) return memory.has(key) ? structuredClone(memory.get(key)) : undefined;
    try {
      return await runTx(db, 'readonly', s => s.get(key));
    } catch {
      return undefined;
    }
  }

  /** Throws on quota errors so callers can evict and retry. */
  async function storeSet(key, value) {
    const db = await openDb();
    if (!db) {
      if (!memory.has(key) && memory.size >= memoryQuota) {
        throw Object.assign(new Error('QuotaExceededError'), { name: 'QuotaExceededError' });
      }
      memory.set(key, structuredClone(value));
      return;
    }
    await runTx(db, 'readwrite', s => s.put(value, key));
  }

  async function storeDelete(key) {
    const db = await openDb();
    if (!db) {
      memory.delete(key);
      return;
    }
    try {
      await runTx(db, 'readwrite', s => s.delete(key));
    } catch {
      // Non-fatal
    }
  }

  /** @returns {Promise<string[]>} */
  async function storeKeys() {
    const db = await openDb();
    if (!db) return Array.from(memory.keys());
    try {
      return (await runTx(db, 'readonly', s => s.getAllKeys())) || [];
    } catch {
      return [];
    }
  }

  /** Test helpers (in-memory backend only). */
  function resetMemoryStoreForTests({ quota = Infinity } = {}) {
    memory.clear();
    memoryQuota = quota;
  }

  function setMemoryQuotaForTests(quota) {
    memoryQuota = quota;
  }
  // --- src/utils.js ---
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
    while (cur <= end && safety < 420) {
      dates.push(formatYMD(cur));
      cur.setDate(cur.getDate() + 1);
      safety++;
    }
    return dates;
  }

  const dateTimeFormatCache = new Map();

  /** Memoized Intl.DateTimeFormat; constructing one per call is expensive in hot loops. */
  function getDateTimeFormat(locale, options) {
    const key = `${locale || ''}|${JSON.stringify(options || {})}`;
    let fmt = dateTimeFormatCache.get(key);
    if (!fmt) {
      fmt = new Intl.DateTimeFormat(locale, options);
      dateTimeFormatCache.set(key, fmt);
    }
    return fmt;
  }

  function formatDisplayDate(ymd) {
    if (!ymd) return '';
    return getDateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(parseYMD(ymd));
  }

  function formatShortDate(ymd) {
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
  function venueTimeZone(venue) {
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
  function formatLocalFirstPitch(gameOrIso, tbaOrOpts) {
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
  function getBallparkLocalHour(game) {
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

  function teamKey(sportId, teamId) {
    return `${sportId}_${teamId}`;
  }

  const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

  function isSafeHttpsUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
      return new URL(url).protocol === 'https:';
    } catch {
      return false;
    }
  }

  function sanitizeHexColor(color, fallback = '#52525b') {
    return HEX_COLOR_RE.test(color) ? color : fallback;
  }

  function teamLogoUrl(teamId, sportId = 1, customLogo = '') {
    if (isSafeHttpsUrl(customLogo)) return customLogo;
    const src = getLevelSource(sportId);
    return src.logoUrl ? src.logoUrl(teamId) : `https://www.mlbstatic.com/team-logos/${teamId}.svg`;
  }

  function getTeamHomepageUrl(teamId, parentOrgId) {
    const direct = TEAM_BY_ID.get(teamId);
    if (direct?.slug) return `https://www.mlb.com/${direct.slug}`;
    const parent = parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null;
    if (parent?.slug) return `https://www.mlb.com/${parent.slug}`;
    return '';
  }

  function getTeamAccentColor(teamId, parentOrgId, customColor = '') {
    if (customColor) return sanitizeHexColor(customColor);
    const direct = TEAM_BY_ID.get(teamId);
    if (direct) return sanitizeHexColor(direct.color);
    const parent = parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null;
    if (parent) return sanitizeHexColor(parent.color);
    return '#52525b';
  }

  function getTeamHomeAwayColors(teamId, parentOrgId) {
    const meta = TEAM_BY_ID.get(teamId) || (parentOrgId ? TEAM_BY_ID.get(parentOrgId) : null);
    if (meta) {
      return {
        home: meta.color,
        away: meta.altColor || '#38bdf8'
      };
    }
    return { home: '#22c55e', away: '#38bdf8' };
  }

  function getLevelCode(sportId) {
    return LEVEL_BY_ID.get(sportId)?.code || 'MLB';
  }

  function getLevelLabel(sportId) {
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

  class SafeHtml {
    /** @param {string} value */
    constructor(value) {
      this.value = value;
    }
    toString() {
      return this.value;
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Mark a trusted string as already-safe markup. */
  function raw(str) {
    return new SafeHtml(String(str ?? ''));
  }

  function renderValue(v) {
    if (v instanceof SafeHtml) return v.value;
    if (Array.isArray(v)) return v.map(renderValue).join('');
    if (v === null || v === undefined || v === false) return '';
    return escapeHtml(v);
  }

  /** Tagged template: escapes every interpolation unless it is SafeHtml. */
  function html(strings, ...values) {
    let out = strings[0];
    for (let i = 0; i < values.length; i++) {
      out += renderValue(values[i]) + strings[i + 1];
    }
    return new SafeHtml(out);
  }

  /** Replace an element's content with SafeHtml. Throws on plain strings. */
  function setHtml(el, safe) {
    if (!(safe instanceof SafeHtml)) {
      throw new TypeError('setHtml expects SafeHtml; build it with html`…` or raw()');
    }
    el.innerHTML = safe.value;
  }

  function clearHtml(el) {
    el.textContent = '';
  }
  // --- src/url.js ---
  // Pure (DOM-free) encode/decode of the shareable URL state. Unit-tested in test/urlcodec.test.js.
  // Kept intentionally clean and friendly: just the root URL or ?date=YYYY-MM-DD.

  const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

  /**
   * Parse a query string into a validated partial state. Unknown / malformed values are dropped.
   * @param {string} search e.g. location.search
   */
  function decodeUrlState(search) {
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
  function encodeUrlState(snap) {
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
  function applyUrlState(search = window.location.search) {
    const u = decodeUrlState(search);

    state.season = u.season || getInitialSeason();
    state.pendingUrlDate = u.date || null;

    return u;
  }

  let syncTimer = null;

  /** Debounced history.replaceState so the address bar reflects only ?date=YYYY-MM-DD (or root). */
  function scheduleUrlSync() {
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
  // --- src/sidebar.js ---
  // --------------------------------------------------------------------------
  // 9. Collapsible Filter Sidebar (MLB Organizations + Minor League Clubs)
  // --------------------------------------------------------------------------
  function syncLevelControlsUI() {
    document.querySelectorAll('.sidebar-level-cb').forEach(cb => {
      const id = Number(cb.dataset.sportId);
      const active = state.enabledLevels.has(id);
      const loading = state.loadingLevels.has(id);
      cb.checked = active;
      const chip = cb.closest('.level-check-chip');
      if (chip) chip.classList.toggle('is-loading', loading);
    });
  }

  function clearMilbOverridesForOrgs(orgIds) {
    if (state.milbOverrides.size === 0) return;
    const orgSet = new Set(orgIds);
    for (const lvl of LEVELS) {
      if (lvl.id === 1) continue;
      const sched = state.levelCache.get(cacheKey(state.season, lvl.id));
      if (!sched?.teams) continue;
      for (const club of Object.values(sched.teams)) {
        if (orgSet.has(club.parentOrgId)) {
          state.milbOverrides.delete(teamKey(lvl.id, club.id));
          state.milbOverrides.delete(club.id);
        }
      }
    }
  }

  const TRACE_ICON_SVG = raw(
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19h5a3.5 3.5 0 0 0 0-7h-3a3.5 3.5 0 0 1 0-7h5"/></svg>`
  );

  const SIDEBAR_CHEVRON_SVG = raw(
    `<svg class="collapse-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>`
  );

  function bindTraceButtons(container) {
    container.querySelectorAll('.team-trace-btn[data-trace-key]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const key = btn.dataset.traceKey;
        const next = state.fullSeasonRouteTeamKey === key ? '' : key;
        state.fullSeasonRouteTeamKey = next;
        if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = next;
        syncFilterUI();
        renderTimelineDecorations();
        renderCurrentDate();
      });
    });
  }

  function buildOrgSidebarList() {
    const listHtml = DIVISIONS_ORDER.map(leagueBlock => {
      const divHtml = leagueBlock.divisions.map(divName => {
        const teams = MLB_TEAMS.filter(t => t.division === divName);
        const rows = teams.map(team => html`
          <label class="team-row" style="--team-color: ${team.color}" data-team-row="${team.id}" data-search="${(team.name + ' ' + team.abbr + ' ' + team.venue.city).toLowerCase()}">
            <input type="checkbox" class="org-checkbox" data-team-id="${team.id}" data-division="${divName}" data-league="${team.league}" checked />
            <span class="team-mini-logo-wrap">
              ${buildLogoImgHtml(team.id, team.abbr, 'team-mini-logo', { lazy: true })}
            </span>
            <span class="team-row-text">
              <span class="team-row-name">${team.name}</span>
            </span>
            <button type="button" class="team-star-btn" data-star-key="1_${team.id}" data-star-name="${team.name}">${STAR_ICON_SVG}</button>
            <button type="button" class="team-trace-btn" data-trace-key="1_${team.id}" title="Trace ${team.shortName} full-season route" aria-label="Trace ${team.name} full-season route">${TRACE_ICON_SVG}</button>
            <span class="team-status-tag" data-org-status="${team.id}">Off</span>
          </label>
        `);

        return html`
          <div class="division-block" data-division-block="${divName}">
            <div class="division-header">
              <label class="division-toggle-label">
                <input type="checkbox" class="division-checkbox" data-division="${divName}" checked />
                <span>${divName}</span>
              </label>
              <span class="division-count" data-division-count="${divName}">5/5</span>
            </div>
            <div class="division-teams">${rows}</div>
          </div>
        `;
      });

      return html`<div class="league-heading">${leagueBlock.leagueName}</div>${divHtml}`;
    });

    setHtml(dom.sidebarDivisions, html`${listHtml}`);

    dom.sidebarDivisions.querySelectorAll('.org-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = Number(cb.dataset.teamId);
        if (cb.checked) state.selectedOrgs.add(id);
        else state.selectedOrgs.delete(id);
        clearMilbOverridesForOrgs([id]);
        syncFilterUI();
        renderCurrentDate();
      });
    });

    dom.sidebarDivisions.querySelectorAll('.division-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const divName = cb.dataset.division;
        const checked = cb.checked;
        const toggledIds = [];
        MLB_TEAMS.filter(t => t.division === divName).forEach(t => {
          toggledIds.push(t.id);
          if (checked) state.selectedOrgs.add(t.id);
          else state.selectedOrgs.delete(t.id);
        });
        clearMilbOverridesForOrgs(toggledIds);
        syncFilterUI();
        renderCurrentDate();
      });
    });

    bindTraceButtons(dom.sidebarDivisions);
    bindStarButtons(dom.sidebarDivisions);
    syncFilterUI();
  }

  function rebuildMilbSidebarList() {
    const enabledMilbLevels = LEVELS.filter(l => l.id !== 1 && state.enabledLevels.has(l.id));

    if (enabledMilbLevels.length === 0) {
      state.sidebarClubLevelFilter = 'all';
      setHtml(dom.sidebarMilbList, html`
        <div class="empty-sidebar-note">
          <p>Enable AAA, AA, A+, A, D1, LMB, WBC, or AFL above to browse and filter clubs.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-enable-aaa-shortcut">Enable Triple-A</button>
        </div>
      `);
      const btn = document.getElementById('btn-enable-aaa-shortcut');
      if (btn) btn.addEventListener('click', () => toggleLevel(11, true));
      return;
    }

    if (
      state.sidebarClubLevelFilter !== 'all' &&
      !enabledMilbLevels.some(l => l.id === state.sidebarClubLevelFilter)
    ) {
      state.sidebarClubLevelFilter = 'all';
    }

    const levelsToShow = state.sidebarClubLevelFilter === 'all'
      ? enabledMilbLevels
      : enabledMilbLevels.filter(l => l.id === state.sidebarClubLevelFilter);

    const totalVisibleClubs = levelsToShow.reduce((sum, lvl) => {
      const sched = state.levelCache.get(cacheKey(state.season, lvl.id));
      return sum + Object.keys(sched?.teams || {}).length;
    }, 0);
    const startOpen = totalVisibleClubs <= 35;

    const pillBar = enabledMilbLevels.length > 1
      ? html`
          <div class="club-level-pills" role="group" aria-label="Filter clubs by league">
            <button type="button" class="club-level-pill ${state.sidebarClubLevelFilter === 'all' ? 'active' : ''}" data-club-level="all">All</button>
            ${enabledMilbLevels.map(lvl => html`
              <button type="button" class="club-level-pill ${state.sidebarClubLevelFilter === lvl.id ? 'active' : ''}" data-club-level="${lvl.id}" data-tooltip="${lvl.label}">${lvl.code}</button>
            `)}
          </div>
        `
      : '';

    const sections = [];

    for (const lvl of levelsToShow) {
      const sched = state.levelCache.get(cacheKey(state.season, lvl.id));
      const clubs = Object.values(sched?.teams || {}).sort((a, b) => a.name.localeCompare(b.name));
      if (clubs.length === 0) continue;

      // Group by league name inside this level
      const byLeague = new Map();
      for (const c of clubs) {
        const lg = c.leagueName || lvl.label;
        if (!byLeague.has(lg)) byLeague.set(lg, []);
        byLeague.get(lg).push(c);
      }

      const leagueBlocks = Array.from(byLeague.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([leagueName, list]) => {
          const selectedCount = list.filter(c => isTeamSelected(c.id, lvl.id, c.parentOrgId)).length;
          const allChecked = selectedCount === list.length;
          const leagueKey = `${lvl.id}:${leagueName}`;
          const rows = list.map(club => {
            const checked = isTeamSelected(club.id, lvl.id, club.parentOrgId);
            const color = getTeamAccentColor(club.id, club.parentOrgId, club.color);
            const sub = club.parentOrgAbbr ? `${club.parentOrgAbbr} affiliate` : lvl.code;
            const searchStr = `${club.name} ${club.abbr} ${club.parentOrgName} ${club.parentOrgAbbr} ${leagueName} ${lvl.code} ${lvl.label}`.toLowerCase();
            return html`
              <label class="team-row" style="--team-color: ${color}" data-milb-row="${club.id}" data-search="${searchStr}">
                <input type="checkbox" class="milb-checkbox" data-team-id="${club.id}" data-sport-id="${lvl.id}" data-league-key="${leagueKey}" ${checked ? 'checked' : ''} />
                <span class="team-mini-logo-wrap">
                  ${buildLogoImgHtml(club.id, club.abbr, 'team-mini-logo', { lazy: true, sportId: lvl.id, logo: club.logo || '' })}
                </span>
                <span class="team-row-text">
                  <span class="team-row-name">${club.name}</span>
                  <span class="team-row-sub">${sub}</span>
                </span>
                <button type="button" class="team-star-btn" data-star-key="${lvl.id}_${club.id}" data-star-name="${club.name}">${STAR_ICON_SVG}</button>
                <button type="button" class="team-trace-btn ${state.fullSeasonRouteTeamKey === `${lvl.id}_${club.id}` ? 'is-active' : ''}" data-trace-key="${lvl.id}_${club.id}" title="Trace ${club.name} full-season route" aria-label="Trace ${club.name} full-season route">${TRACE_ICON_SVG}</button>
                <span class="team-status-tag" data-milb-status="${teamKey(lvl.id, club.id)}">Off</span>
              </label>
            `;
          });

          return html`
            <details class="division-block league-details" data-milb-league-block="${leagueKey}" ${startOpen ? raw('open') : ''}>
              <summary class="division-header league-summary">
                <span class="league-summary-toggle">
                  ${SIDEBAR_CHEVRON_SVG}
                  <span class="league-summary-name">${leagueName}</span>
                </span>
                <span class="league-summary-right">
                  <span class="division-count" data-milb-league-count="${leagueKey}">${selectedCount}/${list.length}</span>
                  <label class="league-cb-hit" data-tooltip="Toggle all in ${leagueName}">
                    <input type="checkbox" class="milb-league-checkbox" data-league-key="${leagueKey}" ${allChecked ? 'checked' : ''} aria-label="Toggle all clubs in ${leagueName}" />
                  </label>
                </span>
              </summary>
              <div class="division-teams">${rows}</div>
            </details>
          `;
        });

      sections.push(html`<div class="league-heading">${lvl.label} (${lvl.code})</div>${leagueBlocks}`);
    }

    setHtml(dom.sidebarMilbList, sections.length > 0
      ? html`${pillBar}${sections}`
      : html`${pillBar}<div class="empty-sidebar-note"><p>No clubs found for the selected leagues in ${state.season}.</p></div>`);

    if (dom.btnMilbToggleCollapse) {
      dom.btnMilbToggleCollapse.textContent = startOpen ? 'Collapse all' : 'Expand all';
      dom.btnMilbToggleCollapse.dataset.collapsed = String(!startOpen);
    }

    dom.sidebarMilbList.querySelectorAll('.club-level-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.clubLevel;
        state.sidebarClubLevelFilter = val === 'all' ? 'all' : Number(val);
        rebuildMilbSidebarList();
      });
    });

    dom.sidebarMilbList.querySelectorAll('.milb-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = Number(cb.dataset.teamId);
        const sp = Number(cb.dataset.sportId);
        state.milbOverrides.set(teamKey(sp, id), cb.checked);
        syncFilterUI();
        renderCurrentDate();
      });
    });

    dom.sidebarMilbList.querySelectorAll('.league-cb-hit').forEach(lbl => {
      lbl.addEventListener('click', e => e.stopPropagation());
    });

    dom.sidebarMilbList.querySelectorAll('.milb-league-checkbox').forEach(cb => {
      cb.addEventListener('click', e => e.stopPropagation());
      cb.addEventListener('change', () => {
        const leagueKey = cb.dataset.leagueKey;
        const checked = cb.checked;
        dom.sidebarMilbList.querySelectorAll(`.milb-checkbox[data-league-key="${CSS.escape(leagueKey)}"]`).forEach(itemCb => {
          state.milbOverrides.set(teamKey(Number(itemCb.dataset.sportId), Number(itemCb.dataset.teamId)), checked);
        });
        syncFilterUI();
        renderCurrentDate();
      });
    });

    bindTraceButtons(dom.sidebarMilbList);
    bindStarButtons(dom.sidebarMilbList);
    syncFilterUI();
    applySidebarSearch();
  }

  function applySidebarSearch() {
    const q = state.searchQuery.trim().toLowerCase();
    const container = state.sidebarTab === 'orgs' ? dom.sidebarDivisions : dom.sidebarMilbList;

    container.querySelectorAll('.team-row').forEach(row => {
      const hay = row.dataset.search || '';
      row.classList.toggle('hidden', Boolean(q) && !hay.includes(q));
    });

    container.querySelectorAll('.division-block').forEach(block => {
      const anyVisible = block.querySelector('.team-row:not(.hidden)') !== null;
      block.classList.toggle('hidden', !anyVisible);
      if (q && anyVisible && block.tagName === 'DETAILS') {
        block.open = true;
      }
    });
  }

  function setSidebarMainTab(tab) {
    state.sidebarMainTab = tab;
    const tabs = [
      ['teams', dom.mainTabTeams, dom.panelTeams],
      ['appearance', dom.mainTabAppearance, dom.panelAppearance],
      ['more', dom.mainTabMore, dom.panelMore]
    ];
    for (const [key, btn, panel] of tabs) {
      const active = key === tab;
      if (btn) {
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
      }
      if (panel) panel.classList.toggle('hidden', !active);
    }
  }

  function setSidebarTab(tab) {
    state.sidebarTab = tab;
    const isOrgs = tab === 'orgs';
    dom.tabOrgsBtn.classList.toggle('active', isOrgs);
    dom.tabOrgsBtn.setAttribute('aria-selected', String(isOrgs));
    dom.tabOrgsBtn.tabIndex = isOrgs ? 0 : -1;
    dom.tabMilbBtn.classList.toggle('active', !isOrgs);
    dom.tabMilbBtn.setAttribute('aria-selected', String(!isOrgs));
    dom.tabMilbBtn.tabIndex = isOrgs ? -1 : 0;

    dom.sidebarDivisions.classList.toggle('hidden', !isOrgs);
    dom.sidebarMilbList.classList.toggle('hidden', isOrgs);
    dom.orgQuickActions.classList.toggle('hidden', !isOrgs);
    dom.milbQuickActions.classList.toggle('hidden', isOrgs);

    applySidebarSearch();
  }

  function syncFilterUI() {
    const orgCount = state.selectedOrgs.size;
    const hasOverrides = state.milbOverrides.size > 0;
    const isFiltered = orgCount < MLB_TEAMS.length || hasOverrides;

    dom.filterCountBadge.textContent = hasOverrides ? `${orgCount}*` : String(orgCount);
    dom.btnSidebarToggle.classList.toggle('is-filtered', isFiltered);

    const levelsStr = Array.from(state.enabledLevels).map(getLevelCode).join(', ');
    if (orgCount === MLB_TEAMS.length && !hasOverrides) {
      dom.sidebarSelectionSummary.textContent = `All 30 orgs · ${levelsStr}`;
    } else if (orgCount === 0 && !hasOverrides) {
      dom.sidebarSelectionSummary.textContent = `0 orgs · ${levelsStr}`;
    } else {
      dom.sidebarSelectionSummary.textContent = `${orgCount} of 30 orgs · ${levelsStr}`;
    }

    dom.sidebarDivisions.querySelectorAll('.org-checkbox').forEach(cb => {
      cb.checked = state.selectedOrgs.has(Number(cb.dataset.teamId));
    });

    dom.sidebarDivisions.querySelectorAll('.division-checkbox').forEach(cb => {
      const divName = cb.dataset.division;
      const divTeams = MLB_TEAMS.filter(t => t.division === divName);
      const checkedCount = divTeams.filter(t => state.selectedOrgs.has(t.id)).length;
      cb.checked = checkedCount === divTeams.length;
      cb.indeterminate = checkedCount > 0 && checkedCount < divTeams.length;
      const countEl = dom.sidebarDivisions.querySelector(`[data-division-count="${CSS.escape(divName)}"]`);
      if (countEl) countEl.textContent = `${checkedCount}/${divTeams.length}`;
    });

    dom.sidebarMilbList.querySelectorAll('.milb-checkbox').forEach(cb => {
      const id = Number(cb.dataset.teamId);
      const sp = Number(cb.dataset.sportId);
      const sched = state.levelCache.get(cacheKey(state.season, sp));
      const club = sched?.teams?.[id];
      cb.checked = isTeamSelected(id, sp, club?.parentOrgId);
    });

    dom.sidebarMilbList.querySelectorAll('.milb-league-checkbox').forEach(cb => {
      const leagueKey = cb.dataset.leagueKey;
      const items = Array.from(dom.sidebarMilbList.querySelectorAll(`.milb-checkbox[data-league-key="${CSS.escape(leagueKey)}"]`));
      const checkedCount = items.filter(i => i.checked).length;
      cb.checked = items.length > 0 && checkedCount === items.length;
      cb.indeterminate = checkedCount > 0 && checkedCount < items.length;
      const countEl = dom.sidebarMilbList.querySelector(`[data-milb-league-count="${CSS.escape(leagueKey)}"]`);
      if (countEl) countEl.textContent = `${checkedCount}/${items.length}`;
    });

    ['AL', 'NL'].forEach(league => {
      const leagueTeams = MLB_TEAMS.filter(t => t.league === league);
      const allIn = leagueTeams.every(t => state.selectedOrgs.has(t.id));
      const btn = league === 'AL' ? dom.btnToggleAL : dom.btnToggleNL;
      btn.classList.toggle('is-active', allIn);
    });

    document.querySelectorAll('.team-trace-btn[data-trace-key]').forEach(btn => {
      const active = state.fullSeasonRouteTeamKey === btn.dataset.traceKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (state.activeDates.length > 0) {
      renderTimelineDecorations();
    }
  }

  function updateSidebarDailyStatuses(dayGames) {
    const statusMap = new Map();
    const setStatus = (key, next) => {
      const cur = statusMap.get(key);
      if (cur && cur.cls !== 'status-ppd' && next.cls === 'status-ppd') return;
      statusMap.set(key, next);
    };

    for (const g of dayGames) {
      const ppd = isPostponedOrCancelled(g);
      setStatus(teamKey(g.sp, g.home.id), ppd ? { text: 'PPD', cls: 'status-ppd' } : { text: 'Home', cls: 'status-home' });
      setStatus(teamKey(g.sp, g.away.id), ppd ? { text: 'PPD', cls: 'status-ppd' } : { text: 'Away', cls: 'status-away' });
    }

    const mlbEnabled = state.enabledLevels.has(1);
    for (const team of MLB_TEAMS) {
      const el = dom.sidebarDivisions.querySelector(`[data-org-status="${team.id}"]`);
      if (!el) continue;
      const st = mlbEnabled
        ? (statusMap.get(teamKey(1, team.id)) || { text: 'Off', cls: '' })
        : { text: '—', cls: '' };
      el.textContent = st.text;
      el.className = `team-status-tag ${st.cls}`.trim();
    }

    dom.sidebarMilbList.querySelectorAll('[data-milb-status]').forEach(el => {
      const key = el.dataset.milbStatus;
      const st = statusMap.get(key) || { text: 'Off', cls: '' };
      el.textContent = st.text;
      el.className = `team-status-tag ${st.cls}`.trim();
    });
  }

  function setSidebarOpen(open) {
    state.sidebarOpen = open;
    dom.teamSidebar.classList.toggle('is-open', open);
    if (!open && dom.teamSidebar.contains(document.activeElement)) dom.btnSidebarToggle.focus();
    dom.teamSidebar.toggleAttribute('inert', !open);
    dom.btnSidebarToggle.setAttribute('aria-expanded', String(open));
    dom.sidebarBackdrop.classList.toggle('hidden', !open || window.innerWidth > 880);

    // Move focus into the panel container on open (not the text input, so pressing F toggles it right back closed)
    if (open) {
      setTimeout(() => dom.teamSidebar?.focus({ preventScroll: true }), 60);
    }

    // Resize Leaflet cleanly after desktop docked sidebar transition
    if (view.map && window.innerWidth > 880) {
      setTimeout(() => view.map.invalidateSize({ pan: false }), 240);
    }
  }

  // --------------------------------------------------------------------------
  // Desktop sidebar width: drag the right-edge handle (or arrow keys); remembered in localStorage.
  // --------------------------------------------------------------------------
  const SIDEBAR_WIDTH_DEFAULT = 360;
  const SIDEBAR_WIDTH_MIN = 300;
  const SIDEBAR_WIDTH_MAX = 560;

  function clampSidebarWidth(px, viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440) {
    const n = Number(px);
    if (!Number.isFinite(n)) return SIDEBAR_WIDTH_DEFAULT;
    // Never let the panel eat more than half the window, so the map stays usable
    const max = Math.max(SIDEBAR_WIDTH_MIN, Math.min(SIDEBAR_WIDTH_MAX, Math.floor(viewportWidth * 0.5)));
    return Math.round(Math.min(max, Math.max(SIDEBAR_WIDTH_MIN, n)));
  }

  function applySidebarWidth(px, { save = false } = {}) {
    const w = clampSidebarWidth(px);
    dom.teamSidebar.style.setProperty('--sidebar-w', `${w}px`);
    document.getElementById('sidebar-resize-handle')?.setAttribute('aria-valuenow', String(w));
    if (save) {
      try {
        localStorage.setItem(STORAGE_SIDEBAR_WIDTH_KEY, String(w));
      } catch {
        // Ignore storage errors
      }
    }
    return w;
  }

  function resizeMapSoon() {
    if (view.map) view.map.invalidateSize({ pan: false });
  }

  function bindSidebarResize() {
    const handle = document.getElementById('sidebar-resize-handle');
    if (!handle || !dom.teamSidebar) return;

    let saved = SIDEBAR_WIDTH_DEFAULT;
    try {
      saved = Number(localStorage.getItem(STORAGE_SIDEBAR_WIDTH_KEY)) || SIDEBAR_WIDTH_DEFAULT;
    } catch {
      // Ignore storage errors
    }
    applySidebarWidth(saved);

    let startX = null;
    let startW = 0;
    let raf = null;

    handle.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      startX = e.clientX;
      startW = dom.teamSidebar.getBoundingClientRect().width;
      handle.setPointerCapture(e.pointerId);
      handle.classList.add('is-dragging');
      dom.teamSidebar.classList.add('is-resizing');
      e.preventDefault();
    });
    handle.addEventListener('pointermove', e => {
      if (startX === null) return;
      applySidebarWidth(startW + (e.clientX - startX));
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = null;
          resizeMapSoon();
        });
      }
    });
    const end = () => {
      if (startX === null) return;
      startX = null;
      handle.classList.remove('is-dragging');
      dom.teamSidebar.classList.remove('is-resizing');
      applySidebarWidth(dom.teamSidebar.getBoundingClientRect().width, { save: true });
      resizeMapSoon();
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);

    handle.addEventListener('dblclick', () => {
      applySidebarWidth(SIDEBAR_WIDTH_DEFAULT, { save: true });
      resizeMapSoon();
    });

    handle.addEventListener('keydown', e => {
      const cur = dom.teamSidebar.getBoundingClientRect().width;
      let next = null;
      if (e.key === 'ArrowLeft') next = cur - (e.shiftKey ? 48 : 16);
      else if (e.key === 'ArrowRight') next = cur + (e.shiftKey ? 48 : 16);
      else if (e.key === 'Home') next = SIDEBAR_WIDTH_MIN;
      else if (e.key === 'End') next = SIDEBAR_WIDTH_MAX;
      if (next === null) return;
      e.preventDefault();
      e.stopPropagation(); // don't also change the date
      applySidebarWidth(next, { save: true });
      resizeMapSoon();
    });

    // Re-clamp if the window shrinks below what the saved width allows
    window.addEventListener('resize', () => {
      const cur = parseInt(dom.teamSidebar.style.getPropertyValue('--sidebar-w'), 10) || SIDEBAR_WIDTH_DEFAULT;
      applySidebarWidth(cur);
    });
  }
  // --- src/detail.js ---
  // --------------------------------------------------------------------------
  // 8. Right-Docked Ballpark Detail Drawer
  // --------------------------------------------------------------------------
  let returnFocusEl = null;

  function openDetailDrawer(group) {
    closeGamesListDrawer();
    const wasOpen = !dom.detailDrawer.classList.contains('hidden');
    if (!wasOpen) returnFocusEl = document.activeElement;
    state.activeVenueKey = group.key;
    renderDetailDrawerContent(group);
    dom.detailDrawer.classList.remove('hidden');
    dom.detailDrawer.parentElement?.classList.add('has-detail-open');
    // Move focus into the drawer so keyboard / screen-reader users land on the new content
    dom.detailDrawer.focus({ preventScroll: true });

    // Zoom closer & center the selected ballpark in the visible map area (accounting for the open drawer)
    if (view.map && group.venue?.lat != null && group.venue?.lng != null) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const curZoom = view.map.getZoom();
      const isMobile = window.innerWidth <= 680;
      const targetZoom = Math.max(curZoom, isMobile ? 7.5 : 6.5);
      const targetPt = view.map.project([group.venue.lat, group.venue.lng], targetZoom);

      if (isMobile) {
        const mapSize = view.map.getSize();
        const drawerH = dom.detailDrawer.offsetHeight || Math.round(mapSize.y * 0.42);
        // Shift map center downward in screen space so the ballpark sits centered ABOVE the bottom sheet
        targetPt.y += drawerH * 0.5;
      } else {
        // Shift map center right in screen space so the ballpark sits centered LEFT of the 380px right drawer
        targetPt.x += 190;
      }

      const centeredLatLng = view.map.unproject(targetPt, targetZoom);
      if (reduced) {
        view.map.setView(centeredLatLng, targetZoom, { animate: false });
      } else {
        view.map.flyTo(centeredLatLng, targetZoom, { duration: 0.45 });
      }
    }

    document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
      .forEach(el => el.classList.remove('is-selected'));
    const activeEl = document.querySelector(`[data-venue-key="${CSS.escape(group.key)}"]`);
    if (activeEl) activeEl.classList.add('is-selected');

    if (group.type === 'game' && group.entries?.length) {
      const pks = group.entries
        .filter(e => getLevelSource(e.game.sp).supportsDetailHydration)
        .map(e => e.game.pk)
        .filter(Boolean);
      if (pks.length > 0) {
        fetchGameDetails(pks)
          .then(() => {
            if (state.activeVenueKey === group.key) renderDetailDrawerContent(group);
          })
          .catch(() => {
            // On-demand enrichment is best-effort
          });
      }
    }
  }

  function refreshActiveDrawerDetails() {
    if (!state.activeVenueKey || dom.detailDrawer?.classList.contains('hidden')) return;
    const active = state.currentRenderedVenues.find(v => v.key === state.activeVenueKey);
    if (!active || active.type !== 'game' || !active.entries?.length) return;
    const pks = active.entries
      .filter(e => getLevelSource(e.game.sp).supportsDetailHydration)
      .map(e => e.game.pk)
      .filter(Boolean);
    if (pks.length === 0) return;
    fetchGameDetails(pks)
      .then(() => {
        if (state.activeVenueKey === active.key) renderDetailDrawerContent(active);
      })
      .catch(() => {
        // Best-effort refresh
      });
  }

  function closeDetailDrawer() {
    if (!state.activeVenueKey && dom.detailDrawer.classList.contains('hidden')) return;
    state.activeVenueKey = null;
    const hadFocusInside = dom.detailDrawer.contains(document.activeElement) || document.activeElement === dom.detailDrawer;
    dom.detailDrawer.classList.add('hidden');
    dom.detailDrawer.parentElement?.classList.remove('has-detail-open');
    if (hadFocusInside && returnFocusEl && document.contains(returnFocusEl)) {
      returnFocusEl.focus({ preventScroll: true });
    }
    returnFocusEl = null;
    document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
      .forEach(el => el.classList.remove('is-selected'));
  }

  function renderDetailDrawerContent(group) {
    const v = group.venue;
    dom.detailVenueName.textContent = v.name;
    const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
    dom.detailVenueLocation.textContent = locParts.length > 0 ? `· ${locParts.join(', ')}` : '';
    dom.detailVenueLocation.title = v.approx === 'campus' ? 'Approximate location (school campus)' : '';
    if (v.approx === 'campus') dom.detailVenueLocation.textContent += ' · approx. location';

    if (group.type === 'offday') {
      const levelText = getLevelLabel(group.team.sportId);
      const affNote = group.team.sportId !== 1 && group.team.parentOrgAbbr
        ? ` · ${group.team.parentOrgAbbr} affiliate`
        : '';
      const offUrl = getTeamHomepageUrl(group.team.id, group.team.parentOrgId);
      const offNameHtml = offUrl
        ? html`<a class="team-homepage-link" href="${offUrl}" target="_blank" rel="noopener" title="Open team homepage">${group.team.name}</a>`
        : html`<strong>${group.team.name}</strong>`;
      setHtml(dom.detailBadges, html`
        <span class="detail-badge badge-level">${getLevelCode(group.team.sportId)}</span>
        <span class="detail-badge">Off day</span>
      `);
      setHtml(dom.detailBody, html`
        <div class="offday-card">
          <div class="matchup-logo-disc">
            ${buildLogoImgHtml(group.team.id, group.team.abbr, '', { sportId: group.team.sportId })}
          </div>
          <div>
            <span class="offday-name-row">${offNameHtml}<button type="button" class="team-star-btn" data-star-key="${group.team.sportId}_${group.team.id}" data-star-name="${group.team.name}">${STAR_ICON_SVG}</button></span>
            <p>${levelText + affNote}</p>
            <p>No game scheduled on ${formatDisplayDate(state.selectedDate)}</p>
          </div>
        </div>
      `);
      bindStarButtons(dom.detailBody);
      return;
    }

    const games = group.entries.map(e => e.game);
    const primary = games[0];
    const badges = [];

    badges.push(html`<span class="detail-badge badge-level">${getLevelCode(primary.sp)}</span>`);
    if (primary.league && primary.sp !== 1) {
      badges.push(html`<span class="detail-badge">${primary.league}</span>`);
    }
    const isTrueDoubleheader = games.length > 1 && (
      games.some(g => g.dh) ||
      new Set(games.map(g => `${g.sp}_${g.home.id}_${g.away.id}`)).size === 1
    );
    if (games.length > 1) {
      const label = isTrueDoubleheader ? `Doubleheader · ${games.length} games` : `${games.length} games at venue`;
      badges.push(html`<span class="detail-badge badge-dh">${label}</span>`);
    }
    if (games.some(isNeutralSiteGame)) {
      badges.push(html`<span class="detail-badge">Neutral site</span>`);
    }
    const primaryType = gameTypeLabel(primary.gt);
    if (primary.gt !== 'R') {
      badges.push(html`<span class="detail-badge">${primaryType}</span>`);
    }
    setHtml(dom.detailBadges, html`${badges}`);

    setHtml(dom.detailBody, html`${games.map((g, idx) => {
      const postponed = isPostponedOrCancelled(g);
      const suspended = isSuspendedGame(g);
      const delayed = isDelayedGame(g);
      const live = isLiveGame(g);
      const final = isFinalGame(g);
      const showScore = (live || final || suspended || delayed) && g.away.score !== null && g.home.score !== null;

      let statusClass = '';
      let statusLabel = g.dst || 'Scheduled';
      if (postponed || suspended || delayed) statusClass = 'st-postponed';
      else if (live) {
        statusClass = 'st-live';
        statusLabel = g.dst === 'In Progress' ? 'Live' : g.dst;
      }

      const firstPitch = formatLocalFirstPitch(g);
      const gameHeaderLeft = isTrueDoubleheader
        ? `Game ${g.gnum || idx + 1} · ${firstPitch}`
        : (games.length > 1 ? `${getLevelCode(g.sp)} · ${firstPitch}` : firstPitch);

      const awayLoser = final && g.home.win && !g.away.win;
      const homeLoser = final && g.away.win && !g.home.win;

      const awayMetaParts = ['Away'];
      if (g.sp !== 1 && g.away.parentOrgAbbr) awayMetaParts.push(`${g.away.parentOrgAbbr} affiliate`);
      if (g.away.rec) awayMetaParts.push(g.away.rec);

      const homeMetaParts = ['Home'];
      if (g.sp !== 1 && g.home.parentOrgAbbr) homeMetaParts.push(`${g.home.parentOrgAbbr} affiliate`);
      if (g.home.rec) homeMetaParts.push(g.home.rec);

      const notes = [];
      if (g.sgn > 0 && g.gis > 1) {
        notes.push(`Game ${g.sgn} of ${g.gis}`);
      }
      if (g.desc && g.desc !== primaryType && !g.desc.toLowerCase().includes('regular season')) {
        notes.push(g.desc);
      }
      if (postponed && g.reason) {
        notes.push(`Reason: ${g.reason}`);
      }
      if (g.rescheduleDate) {
        notes.push(`Rescheduled to ${formatDisplayDate(g.rescheduleDate.slice(0, 10))}`);
      } else if (g.rescheduledFrom) {
        notes.push(`Makeup from ${formatDisplayDate(g.rescheduledFrom.slice(0, 10))}`);
      }

      const awayRouteKey = `${g.sp}_${g.away.id}`;
      const homeRouteKey = `${g.sp}_${g.home.id}`;
      const awayTracing = state.fullSeasonRouteTeamKey === awayRouteKey;
      const homeTracing = state.fullSeasonRouteTeamKey === homeRouteKey;

      const detail = getCachedGameDetail(g.pk);
      if (final && detail?.linescore?.inningsCount > 9) {
        statusLabel = `Final/${detail.linescore.inningsCount}`;
      }

      const awayUrl = getTeamHomepageUrl(g.away.id, g.away.parentOrgId);
      const homeUrl = getTeamHomepageUrl(g.home.id, g.home.parentOrgId);
      const awayNameHtml = awayUrl
        ? html`<a class="matchup-team-name team-homepage-link" href="${awayUrl}" target="_blank" rel="noopener" title="Open team homepage">${g.away.name}</a>`
        : html`<span class="matchup-team-name">${g.away.name}</span>`;
      const homeNameHtml = homeUrl
        ? html`<a class="matchup-team-name team-homepage-link" href="${homeUrl}" target="_blank" rel="noopener" title="Open team homepage">${g.home.name}</a>`
        : html`<span class="matchup-team-name">${g.home.name}</span>`;
      const homeSlug = g.sp === 1 ? TEAM_BY_ID.get(g.home.id)?.slug : '';
      const ticketUrl = !final && !postponed && homeSlug
        ? `https://www.mlb.com/${homeSlug}/tickets/single-game-tickets`
        : '';

      let liveBarHtml = '';
      if (live && detail?.linescore?.currentInningOrdinal) {
        const ls = detail.linescore;
        const halfArrow = ls.inningState === 'Top' ? '▲' : (ls.inningState === 'Bottom' ? '▼' : ls.inningState);
        const outsText = ls.outs != null ? `${ls.outs} ${ls.outs === 1 ? 'out' : 'outs'}` : '';
        const diamondSvg = raw(
          `<svg class="base-diamond" viewBox="0 0 24 24" aria-hidden="true">` +
          `<polygon points="12,3 15.5,6.5 12,10 8.5,6.5" class="${ls.second ? 'base-on' : 'base-off'}"/>` +
          `<polygon points="17.5,8.5 21,12 17.5,15.5 14,12" class="${ls.first ? 'base-on' : 'base-off'}"/>` +
          `<polygon points="6.5,8.5 10,12 6.5,15.5 3,12" class="${ls.third ? 'base-on' : 'base-off'}"/>` +
          `</svg>`
        );
        liveBarHtml = html`
          <div class="live-linescore-bar">
            <span>${halfArrow} ${ls.currentInningOrdinal}${outsText ? ` · ${outsText}` : ''}</span>
            ${diamondSvg}
          </div>
        `;
      }

      const extraInfo = [];
      if (!live && !final && detail && (detail.awayPitcher || detail.homePitcher)) {
        extraInfo.push(`SP: ${detail.awayPitcher || 'TBD'} vs ${detail.homePitcher || 'TBD'}`);
      }
      if (final && detail?.decisions?.winner) {
        const decParts = [`W: ${detail.decisions.winner}`];
        if (detail.decisions.loser) decParts.push(`L: ${detail.decisions.loser}`);
        if (detail.decisions.save) decParts.push(`S: ${detail.decisions.save}`);
        extraInfo.push(decParts.join(' · '));
      }
      if (detail?.broadcasts?.length) {
        extraInfo.push(`TV: ${detail.broadcasts.join(', ')}`);
      }

      const src = getLevelSource(g.sp);
      const gameLinkUrl = src.gameUrl ? src.gameUrl(g) : '';
      const gameLinkLabel = src.gameUrlLabel || 'Gameday';

      return html`
        <article class="matchup-card">
          <div class="matchup-card-top">
            <span class="matchup-time">${gameHeaderLeft}</span>
            <span class="game-status-text ${statusClass}">${statusLabel}</span>
          </div>

          ${liveBarHtml}

          <div class="matchup-teams">
            <div class="matchup-team-row ${awayLoser ? 'is-loser' : ''}">
              <div class="matchup-team-left">
                <span class="matchup-logo-disc">
                  ${buildLogoImgHtml(g.away.id, g.away.abbr, '', { sportId: g.sp })}
                </span>
                <div class="matchup-team-info">
                  ${awayNameHtml}
                  <span class="matchup-team-meta">${awayMetaParts.join(' · ')}</span>
                </div>
              </div>
              <div class="matchup-team-actions">
                <button type="button" class="team-star-btn" data-star-key="${awayRouteKey}" data-star-name="${g.away.name}">${STAR_ICON_SVG}</button>
                <button type="button" class="trace-team-btn ${awayTracing ? 'is-active' : ''}" data-trace-key="${awayRouteKey}" title="Focus map &amp; timeline on this team's full season">${awayTracing ? 'Show all' : 'Season map'}</button>
                <span class="matchup-team-score">${showScore ? g.away.score : ''}</span>
              </div>
            </div>

            <div class="matchup-team-row ${homeLoser ? 'is-loser' : ''}">
              <div class="matchup-team-left">
                <span class="matchup-logo-disc">
                  ${buildLogoImgHtml(g.home.id, g.home.abbr, '', { sportId: g.sp })}
                </span>
                <div class="matchup-team-info">
                  ${homeNameHtml}
                  <span class="matchup-team-meta">${homeMetaParts.join(' · ')}</span>
                </div>
              </div>
              <div class="matchup-team-actions">
                <button type="button" class="team-star-btn" data-star-key="${homeRouteKey}" data-star-name="${g.home.name}">${STAR_ICON_SVG}</button>
                <button type="button" class="trace-team-btn ${homeTracing ? 'is-active' : ''}" data-trace-key="${homeRouteKey}" title="Focus map &amp; timeline on this team's full season">${homeTracing ? 'Show all' : 'Season map'}</button>
                <span class="matchup-team-score">${showScore ? g.home.score : ''}</span>
              </div>
            </div>
          </div>

          ${extraInfo.length > 0 ? html`<div class="matchup-note">${extraInfo.join(' · ')}</div>` : ''}
          ${notes.length > 0 ? html`<div class="matchup-note">${notes.join(' · ')}</div>` : ''}

          <div class="matchup-card-footer">
            ${ticketUrl ? html`<a class="gameday-link" href="${ticketUrl}" target="_blank" rel="noopener">Tickets ↗</a>` : ''}
            ${gameLinkUrl ? html`<a class="gameday-link" href="${gameLinkUrl}" target="_blank" rel="noopener">${gameLinkLabel} ↗</a>` : ''}
          </div>
        </article>
      `;
    })}`);

    bindStarButtons(dom.detailBody);

    dom.detailBody.querySelectorAll('.trace-team-btn[data-trace-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.traceKey;
        const next = state.fullSeasonRouteTeamKey === key ? '' : key;
        state.fullSeasonRouteTeamKey = next;
        if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = next;
        document.querySelectorAll('.team-trace-btn[data-trace-key]').forEach(traceBtn => {
          const active = state.fullSeasonRouteTeamKey === traceBtn.dataset.traceKey;
          traceBtn.classList.toggle('is-active', active);
          traceBtn.setAttribute('aria-pressed', String(active));
        });
        renderTimelineDecorations();
        renderCurrentDate();
      });
    });
  }

  /** Swipe the bottom-sheet handle (mobile) down to dismiss the drawer. */
  function bindDrawerSwipe() {
    const grab = dom.detailGrab;
    if (!grab) return;
    let startY = null;
    let dy = 0;

    grab.addEventListener('pointerdown', e => {
      startY = e.clientY;
      dy = 0;
      dom.detailDrawer.style.transition = 'none';
      grab.setPointerCapture(e.pointerId);
    });
    grab.addEventListener('pointermove', e => {
      if (startY === null) return;
      dy = Math.max(0, e.clientY - startY);
      dom.detailDrawer.style.transform = `translateY(${dy}px)`;
    });
    const end = () => {
      if (startY === null) return;
      startY = null;
      dom.detailDrawer.style.transition = '';
      dom.detailDrawer.style.transform = '';
      if (dy > 80) closeDetailDrawer();
    };
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
  }

  // --------------------------------------------------------------------------
  // 8b. Toggleable "Games Today" List Drawer
  // --------------------------------------------------------------------------
  function openGamesListDrawer() {
    if (!dom.gamesListDrawer) return;
    closeDetailDrawer();
    renderGamesListContent();
    dom.gamesListDrawer.classList.remove('hidden');
    dom.gamesListDrawer.parentElement?.classList.add('has-detail-open');
    dom.btnGamesList?.setAttribute('aria-expanded', 'true');
    dom.gamesListDrawer.focus({ preventScroll: true });
  }

  function closeGamesListDrawer() {
    if (!dom.gamesListDrawer || dom.gamesListDrawer.classList.contains('hidden')) return;
    dom.gamesListDrawer.classList.add('hidden');
    if (dom.detailDrawer?.classList.contains('hidden')) {
      dom.gamesListDrawer.parentElement?.classList.remove('has-detail-open');
    }
    dom.btnGamesList?.setAttribute('aria-expanded', 'false');
  }

  function toggleGamesListDrawer() {
    if (!dom.gamesListDrawer) return;
    if (dom.gamesListDrawer.classList.contains('hidden')) openGamesListDrawer();
    else closeGamesListDrawer();
  }

  function renderGamesListContent() {
    if (!dom.gamesListDrawer || !dom.gamesListBody) return;
    const rows = [];
    for (const grp of state.currentRenderedVenues) {
      if (grp.type !== 'game') continue;
      for (const entry of grp.entries) {
        if (entry.dimmed) continue;
        rows.push({ grp, g: entry.game });
      }
    }
    for (const g of state.currentUnplacedGames) rows.push({ grp: null, g });

    const rank = g => {
      if (isLiveGame(g)) return 0;
      if (!isFinalGame(g) && !isPostponedOrCancelled(g)) return 1;
      if (isFinalGame(g)) return 2;
      return 3;
    };
    rows.sort((a, b) => rank(a.g) - rank(b.g) || a.g.sp - b.g.sp || (a.g.dt || '').localeCompare(b.g.dt || ''));

    if (dom.gamesListTitle) {
      dom.gamesListTitle.textContent = `${rows.length} ${rows.length === 1 ? 'game' : 'games'}`;
    }
    if (dom.gamesListSub) {
      dom.gamesListSub.textContent = state.selectedDate ? formatDisplayDate(state.selectedDate) : '';
    }

    if (rows.length === 0) {
      setHtml(dom.gamesListBody, html`<div class="empty-sidebar-note"><p>No matching games on this date.</p></div>`);
      return;
    }

    const showLevel = state.enabledLevels.size > 1;
    setHtml(dom.gamesListBody, html`${rows.map(({ grp, g }) => {
      const live = isLiveGame(g);
      const final = isFinalGame(g);
      const ppd = isPostponedOrCancelled(g);
      const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
      const statusText = ppd ? 'PPD' : (live ? 'Live' : (final ? 'Final' : formatLocalFirstPitch(g)));
      const statusCls = live ? 'st-live' : (ppd ? 'st-postponed' : '');
      const scoreText = showScore ? `${g.away.score}–${g.home.score}` : '@';

      // Unknown-site neutral games: the event name is the most useful label; dashed border marks "off-map"
      const placeLabel = grp ? (grp.venue.city || grp.venue.name) : g.venue.name;
      return html`
        <button type="button" class="games-list-row ${grp ? '' : 'is-unplaced'}" data-venue-key="${grp ? grp.key : ''}" ${grp ? '' : html`disabled title="${g.venue.name} — neutral site, location unknown (not on map)"`}>
          <span class="games-list-matchup">
            ${showLevel ? html`<span class="detail-badge badge-level">${getLevelCode(g.sp)}</span>` : ''}
            <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.away.id, g.away.abbr, 'team-mini-logo', { sportId: g.sp })}</span>
            <span class="games-list-abbr">${g.away.abbr}</span>
            <span class="games-list-score">${scoreText}</span>
            <span class="games-list-abbr">${g.home.abbr}</span>
            <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.home.id, g.home.abbr, 'team-mini-logo', { sportId: g.sp })}</span>
          </span>
          <span class="games-list-meta">
            <span class="game-status-text ${statusCls}">${statusText}</span>
            <span class="games-list-venue">${placeLabel}</span>
          </span>
        </button>
      `;
    })}`);

    dom.gamesListBody.querySelectorAll('.games-list-row:not(.is-unplaced)').forEach(btn => {
      btn.addEventListener('click', () => {
        const grp = state.currentRenderedVenues.find(v => v.key === btn.dataset.venueKey);
        if (!grp) return;
        closeGamesListDrawer();
        if (state.viewMode !== 'map') {
          setViewMode('map');
        }
        openDetailDrawer(grp);
      });
    });

    if (dom.btnGamesOpenMap) {
      dom.btnGamesOpenMap.classList.toggle('hidden', state.viewMode === 'map');
    }
  }

  const TABLE_CHEVRON_SVG = raw(
    `<svg class="collapse-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>`
  );

  // --------------------------------------------------------------------------
  // 8c. Full-Stage Schedule Table View (Grouped by Day & League)
  // --------------------------------------------------------------------------
  function setViewMode(mode) {
    const next = mode === 'table' || mode === 'calendar' ? mode : 'map';
    state.viewMode = next;
    const isTable = next === 'table';
    const isCalendar = next === 'calendar';

    if (dom.scheduleTableView) {
      dom.scheduleTableView.classList.toggle('hidden', !isTable);
    }
    if (dom.scheduleCalendarView) {
      dom.scheduleCalendarView.classList.toggle('hidden', !isCalendar);
    }
    dom.scheduleTableView?.parentElement?.classList.toggle('is-table-mode', isTable || isCalendar);
    document.getElementById('app-shell')?.classList.toggle('is-calendar-mode', isCalendar);

    document.querySelectorAll('.view-mode-btn').forEach(btn => {
      const active = btn.dataset.viewMode === next;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (isTable) {
      closeDetailDrawer();
      closeGamesListDrawer();
      renderScheduleTableView();
    } else if (isCalendar) {
      closeDetailDrawer();
      closeGamesListDrawer();
      syncCalendarMonthToSelected();
      renderCalendarView();
    } else if (view.map) {
      renderCurrentDate();
      setTimeout(() => view.map.invalidateSize({ pan: false }), 60);
    }
  }

  function setTableDays(days) {
    const next = days === 'all' ? 'all' : Number(days);
    if (next !== 'all' && ![1, 7, 14].includes(next)) return;
    state.tableDays = next;
    state.tableRenderLimit = 250;
    document.querySelectorAll('.table-days-btn').forEach(btn => {
      const active = String(btn.dataset.days) === String(next);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (state.viewMode === 'table') {
      renderScheduleTableView();
    }
  }

  function gameMatchesTableSearch(g, ymd, displayDateLower, queryTokens) {
    if (queryTokens.length === 0) return true;
    const v = g.venue;
    const hay = [
      displayDateLower,
      ymd,
      g.away.name,
      g.away.abbr,
      g.home.name,
      g.home.abbr,
      v.name,
      v.city,
      v.state,
      v.country,
      getLevelCode(g.sp),
      getLevelLabel(g.sp),
      g.dst
    ].filter(Boolean).join(' ').toLowerCase();
    return queryTokens.every(tok => hay.includes(tok));
  }

  function renderScheduleTableView() {
    if (!dom.scheduleTableView || !dom.scheduleTableBody) return;

    if (!state.selectedDate || state.activeDates.length === 0) {
      if (dom.scheduleTableSummary) dom.scheduleTableSummary.textContent = 'No games scheduled';
      setHtml(dom.scheduleTableBody, html`<div class="empty-sidebar-note"><p>No games available for the selected league in ${state.season}.</p></div>`);
      return;
    }

    const isFullSeason = state.tableDays === 'all';
    const startIdx = Math.max(0, state.selectedDateIndex);
    const windowDates = isFullSeason
      ? state.activeDates
      : state.activeDates.slice(startIdx, startIdx + state.tableDays);
    const multiLeague = state.enabledLevels.size > 1;
    const levelOrder = new Map(LEVELS.map((l, idx) => [l.id, idx]));
    const queryTokens = (state.tableSearchQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);

    const rank = g => {
      if (isLiveGame(g)) return 0;
      if (!isFinalGame(g) && !isPostponedOrCancelled(g)) return 1;
      if (isFinalGame(g)) return 2;
      return 3;
    };

    let totalMatchedGames = 0;
    let renderedGames = 0;
    const maxRender = state.tableRenderLimit || 250;
    const dayBlocks = [];

    for (const ymd of windowDates) {
      const rawMatching = getVisibleGamesForDate(ymd).filter(isGameMatchingFilter);
      if (rawMatching.length === 0) continue;

      const displayDate = formatDisplayDate(ymd);
      const displayDateLower = displayDate.toLowerCase();
      const matching = queryTokens.length > 0
        ? rawMatching.filter(g => gameMatchesTableSearch(g, ymd, displayDateLower, queryTokens))
        : rawMatching;
      if (matching.length === 0) continue;

      totalMatchedGames += matching.length;
      if (renderedGames >= maxRender) continue;

      const remaining = maxRender - renderedGames;
      const slice = matching.length > remaining ? matching.slice(0, remaining) : matching;
      renderedGames += slice.length;

      const renderRows = list => {
        list.sort((a, b) => rank(a) - rank(b) || (a.dt || '').localeCompare(b.dt || ''));
        return list.map(g => {
          const live = isLiveGame(g);
          const final = isFinalGame(g);
          const ppd = isPostponedOrCancelled(g);
          const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
          const statusText = ppd ? 'PPD' : (live ? 'Live' : (final ? 'Final' : formatLocalFirstPitch(g)));
          const statusCls = live ? 'st-live' : (ppd ? 'st-postponed' : '');
          const v = g.venue;
          const unplaced = isUnplacedGame(g);
          const venueKey = unplaced ? '' : `v-${v.id}-${v.lat.toFixed(3)}-${v.lng.toFixed(3)}`;
          const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
          const venueSub = unplaced ? 'Neutral site · location unknown' : locParts.join(', ');

          return html`
            <button type="button" class="schedule-table-row ${unplaced ? 'is-unplaced' : ''}" data-date="${ymd}" data-venue-key="${venueKey}" data-lat="${unplaced ? '' : v.lat}" data-lng="${unplaced ? '' : v.lng}">
              <span class="st-col-status">
                <span class="game-status-text ${statusCls}">${statusText}</span>
              </span>
              <span class="st-col-matchup">
                <span class="st-team ${final && g.home.win && !g.away.win ? 'is-loser' : ''}">
                  <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.away.id, g.away.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
                  <span class="st-team-name">${g.away.name}</span>
                  ${showScore ? html`<span class="st-score">${g.away.score}</span>` : ''}
                </span>
                <span class="st-at">@</span>
                <span class="st-team ${final && g.away.win && !g.home.win ? 'is-loser' : ''}">
                  <span class="team-mini-logo-wrap">${buildLogoImgHtml(g.home.id, g.home.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
                  <span class="st-team-name">${g.home.name}</span>
                  ${showScore ? html`<span class="st-score">${g.home.score}</span>` : ''}
                </span>
              </span>
              <span class="st-col-venue">
                <span class="st-venue-name">${v.name}</span>
                ${venueSub ? html`<span class="st-venue-city">${venueSub}</span>` : ''}
              </span>
              <span class="st-col-action">${unplaced ? 'Day ↗' : 'Map ↗'}</span>
            </button>
          `;
        });
      };

      let dayContent;
      if (multiLeague) {
        const byLevel = new Map();
        for (const g of slice) {
          if (!byLevel.has(g.sp)) byLevel.set(g.sp, []);
          byLevel.get(g.sp).push(g);
        }
        const sortedLevels = Array.from(byLevel.entries()).sort(
          ([a], [b]) => (levelOrder.get(a) ?? 99) - (levelOrder.get(b) ?? 99)
        );
        dayContent = sortedLevels.map(([sp, list]) => html`
          <details class="table-league-group" open>
            <summary class="table-league-header">
              ${TABLE_CHEVRON_SVG}
              <span class="detail-badge badge-level">${getLevelCode(sp)}</span>
              <span class="table-league-name">${getLevelLabel(sp)}</span>
              <span class="table-league-count">${list.length}</span>
            </summary>
            <div class="table-rows">${renderRows(list)}</div>
          </details>
        `);
      } else {
        dayContent = html`<div class="table-rows">${renderRows(slice)}</div>`;
      }

      dayBlocks.push(html`
        <details class="table-day-group" open>
          <summary class="table-day-header">
            <span class="table-day-title">
              ${TABLE_CHEVRON_SVG}
              <span>${displayDate}</span>
            </span>
            <span class="table-day-count">${matching.length} ${matching.length === 1 ? 'game' : 'games'}</span>
          </summary>
          <div class="table-day-content">${dayContent}</div>
        </details>
      `);
    }

    if (dom.scheduleTableSummary) {
      const first = windowDates[0];
      const last = windowDates[windowDates.length - 1];
      const rangeLabel = isFullSeason
        ? `${state.season} season`
        : (first === last ? formatShortDate(first) : `${formatShortDate(first)} – ${formatShortDate(last)}`);
      dom.scheduleTableSummary.textContent = `${rangeLabel} · ${totalMatchedGames.toLocaleString()} ${totalMatchedGames === 1 ? 'game' : 'games'}`;
    }

    if (dayBlocks.length === 0) {
      const msg = queryTokens.length > 0
        ? `No games matching "${state.tableSearchQuery.trim()}" in this range.`
        : 'No matching games in this date range.';
      setHtml(dom.scheduleTableBody, html`<div class="empty-sidebar-note"><p>${msg}</p></div>`);
      return;
    }

    const moreFooter = totalMatchedGames > renderedGames
      ? html`
          <div class="table-load-more">
            <span class="table-load-more-note">Showing ${renderedGames.toLocaleString()} of ${totalMatchedGames.toLocaleString()} games</span>
            <button type="button" id="btn-table-load-more" class="btn btn-secondary btn-sm">Load more games</button>
          </div>
        `
      : '';

    setHtml(dom.scheduleTableBody, html`${dayBlocks}${moreFooter}`);

    if (dom.btnTableToggleCollapse) {
      dom.btnTableToggleCollapse.textContent = 'Collapse all';
      dom.btnTableToggleCollapse.dataset.collapsed = 'false';
    }

    const loadMoreBtn = document.getElementById('btn-table-load-more');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        state.tableRenderLimit = (state.tableRenderLimit || 250) + 250;
        renderScheduleTableView();
      });
    }

    dom.scheduleTableBody.querySelectorAll('.schedule-table-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetDate = btn.dataset.date;
        const venueKey = btn.dataset.venueKey;
        const lat = btn.dataset.lat ? Number(btn.dataset.lat) : NaN;
        const lng = btn.dataset.lng ? Number(btn.dataset.lng) : NaN;

        setViewMode('map');
        if (targetDate && targetDate !== state.selectedDate) {
          setDateByYMD(targetDate);
        }
        const grp = venueKey ? state.currentRenderedVenues.find(v => v.key === venueKey) : null;
        if (grp) {
          openDetailDrawer(grp);
        } else if (view.map && Number.isFinite(lat) && Number.isFinite(lng)) {
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const targetZoom = Math.max(view.map.getZoom(), 6);
          if (reduced) view.map.setView([lat, lng], targetZoom, { animate: false });
          else view.map.flyTo([lat, lng], targetZoom, { duration: 0.55 });
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8d. Full-Stage Month Calendar View (Single-Team Pocket Schedule + Multi-League Overview)
  // --------------------------------------------------------------------------
  let calendarAnchoredSeason = null;

  function syncCalendarMonthToSelected() {
    if (state.selectedDate) {
      const d = parseYMD(state.selectedDate);
      state.calendarYear = d.getFullYear();
      state.calendarMonth = d.getMonth();
    } else {
      state.calendarYear = state.season;
      state.calendarMonth = 3; // April fallback
    }
  }

  function stepCalendarMonth(delta) {
    if (state.calendarYear == null || state.calendarMonth == null) {
      syncCalendarMonthToSelected();
    }
    const next = new Date(state.calendarYear, state.calendarMonth + delta, 1, 12);
    state.calendarYear = next.getFullYear();
    state.calendarMonth = next.getMonth();
    renderCalendarView();
  }

  function setCalendarYearMonth(year, month) {
    state.calendarYear = year;
    state.calendarMonth = month;
    renderCalendarView();
  }

  function renderCalendarView() {
    if (!dom.scheduleCalendarView || !dom.calendarGrid) return;

    if (state.calendarYear == null || state.calendarMonth == null) {
      syncCalendarMonthToSelected();
    }

    // Re-anchor after a season switch. Keep the adjacent-year guard so stepping
    // from December into January (or the reverse) does not snap back.
    if (state.selectedDate) {
      const selYear = Number(state.selectedDate.slice(0, 4));
      if (calendarAnchoredSeason !== state.season) {
        syncCalendarMonthToSelected();
        calendarAnchoredSeason = state.season;
      } else if (Math.abs(state.calendarYear - selYear) > 1) {
        syncCalendarMonthToSelected();
      }
    }

    const year = state.calendarYear;
    const month = state.calendarMonth;
    const monthStart = new Date(year, month, 1, 12);
    const monthLabel = getDateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(monthStart);

    if (dom.calendarMonthTitle) dom.calendarMonthTitle.textContent = monthLabel;

    // Render quick month pills for all months present in activeDates
    if (dom.calendarMonthPills) {
      const monthKeys = [];
      const seen = new Set();
      for (const ymd of state.activeDates) {
        const ym = ymd.slice(0, 7);
        if (!seen.has(ym)) {
          seen.add(ym);
          const [y, m] = ym.split('-').map(Number);
          const shortM = getDateTimeFormat(undefined, { month: 'short' }).format(new Date(y, m - 1, 1, 12));
          monthKeys.push({ y, m: m - 1, label: shortM });
        }
      }
      setHtml(dom.calendarMonthPills, html`${monthKeys.map(item => html`
        <button
          type="button"
          class="cal-month-pill ${item.y === year && item.m === month ? 'active' : ''}"
          data-cal-year="${item.y}"
          data-cal-month="${item.m}"
        >${item.label}</button>
      `)}`);
      dom.calendarMonthPills.querySelectorAll('.cal-month-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          setCalendarYearMonth(Number(btn.dataset.calYear), Number(btn.dataset.calMonth));
        });
      });
    }

    const focused = getSingleFocusedTeam();
    let focusedColors = null;
    let focusedTeamName = '';
    if (focused) {
      const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
      const teamMeta = sched?.teams?.[focused.teamId] || TEAM_BY_ID.get(focused.teamId);
      focusedTeamName = teamMeta?.name || '';
      focusedColors = getTeamHomeAwayColors(focused.teamId, teamMeta?.parentOrgId);
    }

    const todayYMD = getTodayYMD();
    const firstDow = monthStart.getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
    const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;
    const gridStart = new Date(year, month, 1 - firstDow, 12);

    const levelOrder = new Map(LEVELS.map((l, idx) => [l.id, idx]));
    const multiLeague = state.enabledLevels.size > 1;
    let monthGameCount = 0;
    let monthHomeCount = 0;
    let monthAwayCount = 0;

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      const cellDate = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i, 12);
      const ymd = formatYMD(cellDate);
      const inMonth = cellDate.getMonth() === month;
      const isSelected = ymd === state.selectedDate;
      const isToday = ymd === todayYMD;
      const special = state.specialDatesMap.get(ymd);

      const matching = inMonth ? getVisibleGamesForDate(ymd).filter(isGameMatchingFilter) : [];
      if (inMonth) monthGameCount += matching.length;

      let bodyHtml = '';
      let cellStyle = '';
      let cellExtraClass = '';

      if (inMonth && focused) {
        const teamGames = matching.filter(g => g.sp === focused.sportId && (g.home.id === focused.teamId || g.away.id === focused.teamId));
        if (teamGames.length > 0) {
          const g = teamGames[0];
          const isHome = g.home.id === focused.teamId;
          if (isHome) monthHomeCount += teamGames.length;
          else monthAwayCount += teamGames.length;

          const opp = isHome ? g.away : g.home;
          const ppd = isPostponedOrCancelled(g);
          const final = isFinalGame(g);
          const live = isLiveGame(g);
          const teamSide = isHome ? g.home : g.away;
          const oppSide = isHome ? g.away : g.home;
          const accent = isHome ? focusedColors.home : focusedColors.away;
          cellStyle = `--cal-accent: ${accent}`;
          cellExtraClass = isHome ? 'cal-is-home' : 'cal-is-away';

          let subLine = formatLocalFirstPitch(g);
          if (ppd) subLine = 'PPD';
          else if (final && teamSide.score !== null && oppSide.score !== null) {
            subLine = `${teamSide.win ? 'W' : 'L'} ${teamSide.score}–${oppSide.score}`;
          } else if (live && teamSide.score !== null && oppSide.score !== null) {
            subLine = `Live ${teamSide.score}–${oppSide.score}`;
          }

          bodyHtml = html`
            <div class="cal-team-card">
              <span class="cal-team-top">
                <span class="cal-ha-tag">${isHome ? 'vs' : '@'}</span>
                <span class="team-mini-logo-wrap">${buildLogoImgHtml(opp.id, opp.abbr, 'team-mini-logo', { lazy: true, sportId: g.sp })}</span>
                <span class="cal-opp-abbr">${opp.abbr}</span>
                ${teamGames.length > 1 ? html`<span class="cal-dh-tag">${teamGames.length}x</span>` : ''}
              </span>
              <span class="cal-team-sub ${live ? 'st-live' : (ppd ? 'st-postponed' : '')}">${subLine}</span>
            </div>
          `;
        } else {
          bodyHtml = html`<span class="cal-off-label">Off</span>`;
        }
      } else if (inMonth) {
        if (matching.length > 0 && matching.length <= 5) {
          bodyHtml = html`
            <div class="cal-bars-list">
              ${matching.map(g => {
                const homeMeta = state.levelCache.get(cacheKey(state.season, g.sp))?.teams?.[g.home.id];
                const barColor = getTeamAccentColor(g.home.id, g.home.parentOrgId, homeMeta?.color);
                const live = isLiveGame(g);
                const final = isFinalGame(g);
                const ppd = isPostponedOrCancelled(g);
                const showScore = (live || final) && g.away.score !== null && g.home.score !== null;
                const right = ppd
                  ? 'PPD'
                  : (showScore ? `${g.away.score}–${g.home.score}` : formatLocalFirstPitch(g, { showZone: false }));
                return html`
                  <span class="cal-game-bar" style="--bar-color: ${barColor}">
                    <span class="cal-bar-teams">${g.away.abbr}@${g.home.abbr}</span>
                    <span class="cal-bar-meta ${live ? 'st-live' : (ppd ? 'st-postponed' : '')}">${right}</span>
                  </span>
                `;
              })}
            </div>
          `;
        } else if (matching.length > 5) {
          const anyLive = matching.some(isLiveGame);
          let badgesHtml = '';
          if (multiLeague) {
            const counts = new Map();
            for (const g of matching) counts.set(g.sp, (counts.get(g.sp) || 0) + 1);
            const sorted = Array.from(counts.entries())
              .sort(([a], [b]) => (levelOrder.get(a) ?? 99) - (levelOrder.get(b) ?? 99))
              .slice(0, 3);
            badgesHtml = html`
              <span class="cal-league-pills">
                ${sorted.map(([sp, cnt]) => html`<span class="cal-lg-chip">${cnt} ${getLevelCode(sp)}</span>`)}
              </span>
            `;
          }
          bodyHtml = html`
            <div class="cal-multi-body">
              <span class="cal-game-count">
                ${anyLive ? html`<span class="cal-live-dot" aria-label="Live games"></span>` : ''}
                ${matching.length} games
              </span>
              ${badgesHtml}
            </div>
          `;
        } else {
          bodyHtml = html`<span class="cal-off-label">Off</span>`;
        }
      }

      const classes = ['cal-cell'];
      if (!inMonth) classes.push('is-outside');
      if (isSelected) classes.push('is-selected');
      if (isToday) classes.push('is-today');
      if (cellExtraClass) classes.push(cellExtraClass);

      cells.push(html`
        <button
          type="button"
          class="${classes.join(' ')}"
          style="${cellStyle}"
          data-cal-date="${ymd}"
          ${!inMonth ? raw('tabindex="-1"') : ''}
        >
          <span class="cal-cell-head">
            <span class="cal-day-num">${cellDate.getDate()}</span>
            ${special && inMonth ? html`<span class="cal-special-tag" title="${special.label}">${special.label}</span>` : ''}
          </span>
          ${bodyHtml}
        </button>
      `);
    }

    const showFilterTip = !focused && (
      (state.enabledLevels.has(1) && state.selectedOrgs.size > 5) ||
      (!state.enabledLevels.has(1) && monthGameCount > 120)
    );
    if (dom.calendarFilterTip) {
      dom.calendarFilterTip.classList.toggle('hidden', !showFilterTip);
    }

    if (dom.calendarSummary) {
      if (focused && focusedTeamName) {
        dom.calendarSummary.textContent = `${focusedTeamName} · ${monthHomeCount} Home · ${monthAwayCount} Away`;
      } else {
        dom.calendarSummary.textContent = `${monthGameCount.toLocaleString()} ${monthGameCount === 1 ? 'game' : 'games'} in ${monthLabel}`;
      }
    }

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    setHtml(dom.calendarGrid, html`
      <div class="cal-weekdays" aria-hidden="true">
        ${weekdays.map(d => html`<span>${d}</span>`)}
      </div>
      <div class="cal-days">
        ${cells}
      </div>
    `);

    dom.calendarGrid.querySelectorAll('.cal-cell:not(.is-outside)').forEach(btn => {
      btn.addEventListener('click', () => {
        const ymd = btn.dataset.calDate;
        if (!ymd) return;
        setDateByYMD(ymd);
        openGamesListDrawer();
      });
    });
  }
  // --- src/smoothzoom.js ---
  // --------------------------------------------------------------------------
  // Continuous mouse-wheel / trackpad zoom for Leaflet.
  //
  // Leaflet's built-in scrollWheelZoom batches wheel events (wheelDebounceTime) and
  // then runs a separate ~250ms zoom animation per batch, stopping the previous one.
  // During a long scroll that reads as "zoom, stop, zoom, stop". This handler instead
  // accumulates wheel input into a target zoom and eases the map toward it every
  // animation frame, anchored on the cursor, so zoom glides for as long as you scroll.
  // Touch pinch and the +/- buttons are untouched (Leaflet handles those well).
  // --------------------------------------------------------------------------

  // Wheel pixels per zoom level. Mouse wheels send ~100px per notch, trackpads send
  // many small deltas, and ctrl+wheel (trackpad pinch) sends small precise deltas.
  const PX_PER_LEVEL = 260;
  const PINCH_PX_PER_LEVEL = 90;
  // Fraction of the remaining distance covered per 16.7ms frame (frame-rate independent).
  const EASE_PER_FRAME = 0.22;
  const SETTLE_EPS = 0.002;
  const SETTLE_DELAY_MS = 140;

  /** Pure: normalize a WheelEvent delta to pixels (deltaMode 1 = lines, 2 = pages). */
  function wheelDeltaPx(deltaY, deltaMode, pageHeight = 800) {
    if (deltaMode === 1) return deltaY * 33;
    if (deltaMode === 2) return deltaY * pageHeight;
    return deltaY;
  }

  /** Pure: zoom change for one wheel event (negative delta = zoom in). Capped so one flick can't jump far. */
  function wheelZoomStep(deltaPx, { pinch = false } = {}) {
    const per = pinch ? PINCH_PX_PER_LEVEL : PX_PER_LEVEL;
    const step = -deltaPx / per;
    return Math.max(-1, Math.min(1, step));
  }

  /** Pure: next zoom after `dtMs` of easing from `current` toward `target`. */
  function easeZoom(current, target, dtMs) {
    const k = 1 - Math.pow(1 - EASE_PER_FRAME, Math.max(0, dtMs) / 16.7);
    const next = current + (target - current) * k;
    return Math.abs(target - next) < SETTLE_EPS ? target : next;
  }

  /**
   * Attach to a Leaflet map. Disables Leaflet's own scrollWheelZoom.
   * @param {L.Map} map
   * @param {{ onStart?: () => void, onFrame?: () => void, onSettle?: () => void }} hooks
   */
  function enableSmoothWheelZoom(map, { onStart, onFrame, onSettle } = {}) {
    map.scrollWheelZoom.disable();
    const container = map.getContainer();

    let target = null;     // zoom we're easing toward
    let anchor = null;     // container point under the cursor
    let raf = null;
    let lastT = 0;
    let settleTimer = null;
    let active = false;
    let applying = false;  // true while we call setZoomAround ourselves

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      target = null;
      clearTimeout(settleTimer);
      settleTimer = null;
      if (active) {
        active = false;
        container.classList.remove('is-zooming');
        onSettle?.();
      }
    };

    const tick = t => {
      raf = null;
      if (target === null) return;
      const dt = lastT ? t - lastT : 16.7;
      lastT = t;
      const cur = map.getZoom();
      const next = easeZoom(cur, target, Math.min(dt, 50));
      if (next !== cur) {
        // setZoomAround keeps the point under the cursor fixed; no Leaflet animation.
        // Leaflet still fires zoomstart/zoom/zoomend/moveend on every frame.
        applying = true;
        try {
          map.setZoomAround(anchor, next, { animate: false });
        } finally {
          applying = false;
        }
        onFrame?.();
      }
      if (next === target) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(stop, SETTLE_DELAY_MS);
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    container.addEventListener('wheel', e => {
      // Let scrollable overlays inside the map (drawers, lists) scroll normally
      if (e.target instanceof Element && e.target.closest('.leaflet-control, .no-map-wheel')) return;
      e.preventDefault();
      map.stop(); // cancel any in-flight flyTo/animated zoom so they don't fight

      const px = wheelDeltaPx(e.deltaY, e.deltaMode, container.clientHeight);
      const step = wheelZoomStep(px, { pinch: e.ctrlKey });
      if (!step) return;

      const base = target ?? map.getZoom();
      target = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), base + step));
      const rect = container.getBoundingClientRect();
      anchor = L.point(e.clientX - rect.left, e.clientY - rect.top);

      if (!active) {
        active = true;
        container.classList.add('is-zooming');
        onStart?.();
      }
      clearTimeout(settleTimer);
      if (!raf) {
        lastT = 0;
        raf = requestAnimationFrame(tick);
      }
    }, { passive: false });

    // Dragging the map ends a wheel zoom in progress
    map.on('dragstart', stop);
    // +/- buttons, flyTo, and other zooms should cancel an in-flight wheel ease
    map.on('zoomstart', () => {
      if (active && !applying) stop();
    });
  }
  // --- src/map.js ---
  // Marker size grows smoothly with zoom (was stepped at whole zoom levels, which made pins "pop").
  // Same anchor values as before at integer zooms: z4 = 1.0 … z9+ = 1.62.
  const ZOOM_SCALE_STOPS = [[4, 1.0], [5, 1.1], [6, 1.22], [7, 1.35], [8, 1.48], [9, 1.62]];

  function zoomScaleBoost(zoom) {
    if (!Number.isFinite(zoom)) return 1.0;
    if (zoom <= ZOOM_SCALE_STOPS[0][0]) return ZOOM_SCALE_STOPS[0][1];
    for (let i = 1; i < ZOOM_SCALE_STOPS.length; i++) {
      const [z1, s1] = ZOOM_SCALE_STOPS[i];
      if (zoom <= z1) {
        const [z0, s0] = ZOOM_SCALE_STOPS[i - 1];
        return s0 + ((zoom - z0) / (z1 - z0)) * (s1 - s0);
      }
    }
    return ZOOM_SCALE_STOPS[ZOOM_SCALE_STOPS.length - 1][1];
  }

  function getEffectiveMarkerScale() {
    const base = MARKER_SIZE_SCALES[state.markerSize] || 1.0;
    const zoom = view.map ? view.map.getZoom() : 4;
    return Number((base * zoomScaleBoost(zoom)).toFixed(3));
  }

  function applyMarkerScale() {
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.style.setProperty('--marker-scale', String(getEffectiveMarkerScale()));
    }
  }

  // --------------------------------------------------------------------------
  // 7. Map Initialization & Marker Rendering
  // --------------------------------------------------------------------------
  function initMap() {
    const isNarrow = window.innerWidth < 768;
    view.map = L.map('map', {
      center: DEFAULT_MAP_CENTER,
      zoom: isNarrow ? 3 : 4,
      minZoom: 2,
      maxZoom: 16,
      // Any fractional level is allowed; wheel/trackpad zoom is handled by smoothzoom.js
      // (continuous easing), touch pinch by Leaflet, +/- buttons step by 0.5
      zoomSnap: 0,
      zoomDelta: 0.5,
      zoomControl: false,
      worldCopyJump: true
    });

    L.control.zoom({ position: 'topright' }).addTo(view.map);
    view.haloLayer = L.layerGroup().addTo(view.map);
    view.travelLayer = L.layerGroup().addTo(view.map);
    view.leaderLayer = L.layerGroup().addTo(view.map);
    view.markerLayer = L.layerGroup().addTo(view.map);

    applyTheme(state.theme);
    syncMapStyleUI();
    syncMarkerSizeUI();
    applyMarkerScale();

    view.map.on('click', () => {
      closeDetailDrawer();
      closeGamesListDrawer();
    });
    // Leaflet fires zoom/zoomend/moveend on every setZoomAround frame during smooth
    // wheel zoom. Skip the heavy listeners then; onFrame/onSettle own that work.
    let wheelZoomActive = false;

    view.map.on('moveend', () => {
      if (wheelZoomActive) return;
      updateOutOfViewChips();
    });

    const mapEl = view.map.getContainer();
    view.map.on('zoomstart', () => mapEl.classList.add('is-zooming'));

    // Wheel zoom changes zoom every frame; it drives the same marker updates
    // directly: live scale each frame, full re-layout once it settles.
    let wheelLayoutRaf = null;
    enableSmoothWheelZoom(view.map, {
      onStart: () => {
        wheelZoomActive = true;
      },
      onFrame: () => {
        applyMarkerScale();
        if (view.activeMarkerRecords.length <= 50 && !wheelLayoutRaf) {
          wheelLayoutRaf = requestAnimationFrame(() => {
            wheelLayoutRaf = null;
            repositionExistingMarkers();
          });
        }
      },
      onSettle: () => {
        wheelZoomActive = false;
        applyMarkerScale();
        updateOutOfViewChips();
        repositionExistingMarkers();
      }
    });

    let zoomRaf = null;
    view.map.on('zoom', () => {
      if (wheelZoomActive) return;
      if (zoomRaf) return;
      zoomRaf = requestAnimationFrame(() => {
        zoomRaf = null;
        applyMarkerScale();
        if (view.activeMarkerRecords.length <= 50) {
          repositionExistingMarkers();
        }
      });
    });

    view.map.on('zoomend', () => {
      if (wheelZoomActive) return;
      mapEl.classList.remove('is-zooming');
      applyMarkerScale();
      updateOutOfViewChips();
      repositionExistingMarkers();
    });
  }

  function syncMapStyleUI() {
    if (dom.selectMapStyle) {
      dom.selectMapStyle.value = state.mapStyle;
    }
  }

  function syncMarkerSizeUI() {
    document.querySelectorAll('.marker-size-btn').forEach(btn => {
      const on = btn.dataset.size === state.markerSize;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function setMarkerSize(size) {
    if (!MARKER_SIZE_SCALES[size]) return;
    state.markerSize = size;
    try {
      localStorage.setItem(STORAGE_MARKER_SIZE_KEY, size);
    } catch {
      // Ignore storage errors
    }
    syncMarkerSizeUI();
    applyMarkerScale();
    repositionExistingMarkers();
  }

  function applyBasemapLayers() {
    if (!view.map) return;
    if (view.activeTileLayer) view.map.removeLayer(view.activeTileLayer);

    const styleGroup = TILE_LAYERS[state.mapStyle] || TILE_LAYERS.terrain;
    const cfg = styleGroup[state.theme] || styleGroup.dark;

    const layers = [
      L.tileLayer(cfg.baseUrl, {
        attribution: cfg.attribution,
        className: cfg.className || '',
        maxZoom: 16,
        keepBuffer: 8,
        updateWhenIdle: false,
        updateWhenZooming: true
      })
    ];

    if (cfg.refUrl) {
      layers.push(
        L.tileLayer(cfg.refUrl, {
          maxZoom: 16,
          pane: 'overlayPane',
          keepBuffer: 8,
          updateWhenIdle: false,
          updateWhenZooming: true
        })
      );
    }

    view.activeTileLayer = L.layerGroup(layers).addTo(view.map);
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f4f4f5' : '#18181b');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    applyBasemapLayers();
    if (state.activeDates.length > 0) {
      renderTimelineDecorations();
    }
    if (state.lastRenderPayload) {
      repositionExistingMarkers();
    }
    renderTravelRoutes();
  }

  function setMapStyle(style) {
    state.mapStyle = style;
    try {
      localStorage.setItem(STORAGE_MAP_STYLE_KEY, style);
    } catch {
      // Ignore storage errors
    }
    syncMapStyleUI();
    applyBasemapLayers();
    renderTravelRoutes();
  }

  function resetMapView() {
    if (!view.map) return;
    const isNarrow = window.innerWidth < 768;
    const targetZoom = isNarrow ? 3 : 4;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      view.map.setView(DEFAULT_MAP_CENTER, targetZoom, { animate: false });
    } else {
      view.map.flyTo(DEFAULT_MAP_CENTER, targetZoom, { duration: 0.6 });
    }
  }
  // --- src/events.js ---
  // --------------------------------------------------------------------------
  // 12. Season Dropdown & Event Wiring
  // --------------------------------------------------------------------------
  function populateSeasonSelect() {
    const nowYear = new Date().getFullYear();
    const maxYear = Math.max(2027, nowYear + 1, state.season);
    const minYear = Math.min(2005, state.season);
    const sorted = [];
    for (let yr = maxYear; yr >= minYear; yr--) {
      sorted.push(yr);
    }

    setHtml(dom.seasonSelect, html`${sorted.map(yr => html`<option value="${yr}">${yr}</option>`)}`);
    dom.seasonSelect.value = String(state.season);
  }

  /** Reflect persisted boolean filters in their checkboxes (they used to rely on HTML defaults). */
  function syncToggleUI() {
    if (dom.toggleFullCalendar) dom.toggleFullCalendar.checked = state.includeFullCalendar;
    if (dom.toggleTravelRoutes) dom.toggleTravelRoutes.checked = state.showTravelRoutes;
    if (dom.toggleOffDayTeams) dom.toggleOffDayTeams.checked = state.showOffDayTeams;
    if (dom.toggleDimUnselected) dom.toggleDimUnselected.checked = state.dimUnselected;
  }

  function syncDayNightUI() {
    document.querySelectorAll('.day-night-btn').forEach(btn => {
      const on = btn.dataset.dn === state.dayNightFilter;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function populateFullSeasonRouteSelect() {
    if (!dom.selectFullSeasonRoute) return;
    const prev = state.fullSeasonRouteTeamKey;

    const mlbOpts = MLB_TEAMS
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(t => html`<option value="1_${t.id}">${t.name}</option>`);

    const milbGroups = [];
    for (const lvl of LEVELS) {
      if (lvl.id === 1 || !state.enabledLevels.has(lvl.id)) continue;
      const sched = state.levelCache.get(cacheKey(state.season, lvl.id));
      const clubs = Object.values(sched?.teams || {}).sort((a, b) => a.name.localeCompare(b.name));
      if (clubs.length === 0) continue;
      const opts = clubs
        .map(c => html`<option value="${lvl.id}_${c.id}">${c.name} (${lvl.code})</option>`);
      milbGroups.push(html`<optgroup label="${`${lvl.label} (${lvl.code})`}">${opts}</optgroup>`);
    }

    setHtml(dom.selectFullSeasonRoute, html`
      <option value="">Off (recent trail only)</option>
      <optgroup label="MLB">${mlbOpts}</optgroup>
      ${milbGroups}
    `);

    const hasPrev = Array.from(dom.selectFullSeasonRoute.options).some(o => o.value === prev);
    state.fullSeasonRouteTeamKey = hasPrev ? prev : '';
    dom.selectFullSeasonRoute.value = state.fullSeasonRouteTeamKey;
  }

  function bindEvents() {
    dom.btnSidebarToggle.addEventListener('click', () => setSidebarOpen(!state.sidebarOpen));
    dom.btnSidebarClose.addEventListener('click', () => setSidebarOpen(false));
    dom.sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));

    // Sidebar level checkboxes
    document.querySelectorAll('.sidebar-level-cb').forEach(cb => {
      cb.addEventListener('change', () => toggleLevel(Number(cb.dataset.sportId), cb.checked));
    });

    // Sidebar top-level tabs (Teams / Appearance / More)
    const mainOrder = ['teams', 'appearance', 'more'];
    const mainBtns = { teams: dom.mainTabTeams, appearance: dom.mainTabAppearance, more: dom.mainTabMore };
    dom.mainTabTeams?.addEventListener('click', () => setSidebarMainTab('teams'));
    dom.mainTabAppearance?.addEventListener('click', () => setSidebarMainTab('appearance'));
    dom.mainTabMore?.addEventListener('click', () => setSidebarMainTab('more'));
    document.getElementById('sidebar-main-tablist')?.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const curIdx = mainOrder.indexOf(state.sidebarMainTab);
      let nextIdx = curIdx;
      if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = mainOrder.length - 1;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + mainOrder.length) % mainOrder.length;
      else if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % mainOrder.length;
      const next = mainOrder[nextIdx];
      setSidebarMainTab(next);
      mainBtns[next]?.focus();
      e.preventDefault();
    });

    // Sidebar sub-tabs
    dom.tabOrgsBtn.addEventListener('click', () => setSidebarTab('orgs'));
    document.getElementById('sidebar-tablist').addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const next = e.key === 'ArrowLeft' || e.key === 'Home' ? 'orgs' : 'milb';
      // two tabs: left/home -> first, right/end -> last
      setSidebarTab(next);
      (next === 'orgs' ? dom.tabOrgsBtn : dom.tabMilbBtn).focus();
      e.preventDefault();
    });
    dom.tabMilbBtn.addEventListener('click', () => setSidebarTab('milb'));

    dom.teamSearchInput.addEventListener('input', () => {
      state.searchQuery = dom.teamSearchInput.value;
      dom.btnClearSearch?.classList.toggle('hidden', !state.searchQuery);
      applySidebarSearch();
    });

    dom.btnClearSearch?.addEventListener('click', () => {
      dom.teamSearchInput.value = '';
      state.searchQuery = '';
      dom.btnClearSearch.classList.add('hidden');
      applySidebarSearch();
      dom.teamSearchInput.focus();
    });

    dom.seasonSelect.addEventListener('change', () => {
      closeDetailDrawer();
      state.season = Number(dom.seasonSelect.value);
      loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: false, preferResetDate: true });
    });

    dom.toggleFullCalendar.addEventListener('change', () => {
      stopTimelapse();
      state.includeFullCalendar = dom.toggleFullCalendar.checked;
      rebuildActiveDateRange({ preferResetDate: false });
      renderCurrentDate();
    });

    dom.selectMapStyle.addEventListener('change', () => {
      setMapStyle(dom.selectMapStyle.value);
    });

    document.querySelectorAll('.marker-size-btn').forEach(btn => {
      btn.addEventListener('click', () => setMarkerSize(btn.dataset.size));
    });

    const setMoreMenuOpen = isOpen => {
      if (!dom.navMoreMenu || !dom.btnMoreMenu) return;
      dom.navMoreMenu.classList.toggle('hidden', !isOpen);
      dom.btnMoreMenu.setAttribute('aria-expanded', String(isOpen));
    };

    dom.btnMoreMenu?.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = dom.navMoreMenu && !dom.navMoreMenu.classList.contains('hidden');
      setMoreMenuOpen(!isOpen);
    });

    document.addEventListener('click', e => {
      if (dom.navMoreWrap && !dom.navMoreWrap.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    });

    dom.btnResetView?.addEventListener('click', () => {
      setMoreMenuOpen(false);
      resetMapView();
    });

    dom.btnRefreshData?.addEventListener('click', () => {
      setMoreMenuOpen(false);
      loadEnabledLevels({ forceRefresh: true, allowSeasonFallback: false, preferResetDate: false });
    });

    dom.btnShortcuts?.addEventListener('click', () => {
      setMoreMenuOpen(false);
      openWelcomeDialog('shortcuts');
    });

    dom.btnHelpGuide?.addEventListener('click', () => {
      setMoreMenuOpen(false);
      openWelcomeDialog('guide');
    });

    dom.welcomeTabGuide?.addEventListener('click', () => setWelcomeTab('guide'));
    dom.welcomeTabShortcuts?.addEventListener('click', () => setWelcomeTab('shortcuts'));

    dom.welcomeDialog?.addEventListener('close', markWelcomeSeen);
    dom.welcomeDialog?.addEventListener('click', e => {
      if (e.target === dom.welcomeDialog) {
        dom.welcomeDialog.close();
      }
    });

    dom.navMoreMenu?.querySelectorAll('a.nav-more-item').forEach(link => {
      link.addEventListener('click', () => setMoreMenuOpen(false));
    });

    dom.btnShareView?.addEventListener('click', async () => {
      setMoreMenuOpen(false);
      const url = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, url });
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
          // Fallback to clipboard if share fails
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard');
      } catch {
        showToast('Copy URL from address bar');
      }
    });

    document.querySelectorAll('.day-night-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.dayNightFilter = btn.dataset.dn || 'all';
        syncDayNightUI();
        renderTimelineDecorations();
        renderCurrentDate();
      });
    });

    dom.btnThemeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    dom.btnRetryStale.addEventListener('click', () => {
      loadEnabledLevels({ forceRefresh: true, allowSeasonFallback: false, preferResetDate: false });
    });

    dom.btnRetryFetch.addEventListener('click', () => {
      loadEnabledLevels({ forceRefresh: true, allowSeasonFallback: false, preferResetDate: false });
    });

    dom.btnJumpNextGame.addEventListener('click', jumpToNextGameDay);
    dom.btnClearTracing?.addEventListener('click', () => {
      state.fullSeasonRouteTeamKey = '';
      if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = '';
      syncFilterUI();
      renderTimelineDecorations();
      renderCurrentDate();
    });
    dom.btnDetailClose.addEventListener('click', closeDetailDrawer);
    dom.btnGamesList?.addEventListener('click', toggleGamesListDrawer);
    dom.btnGamesListClose?.addEventListener('click', closeGamesListDrawer);
    dom.btnGamesOpenMap?.addEventListener('click', () => {
      closeGamesListDrawer();
      setViewMode('map');
    });

    document.querySelectorAll('.view-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.viewMode));
    });

    dom.btnCalPrev?.addEventListener('click', () => stepCalendarMonth(-1));
    dom.btnCalNext?.addEventListener('click', () => stepCalendarMonth(1));
    dom.btnCalOpenFilters?.addEventListener('click', () => setSidebarOpen(!state.sidebarOpen));

    document.querySelectorAll('.table-days-btn').forEach(btn => {
      btn.addEventListener('click', () => setTableDays(btn.dataset.days));
    });

    let tableSearchTimer = null;
    dom.tableSearchInput?.addEventListener('input', () => {
      state.tableSearchQuery = dom.tableSearchInput.value;
      state.tableRenderLimit = 250;
      dom.btnClearTableSearch?.classList.toggle('hidden', !state.tableSearchQuery);
      clearTimeout(tableSearchTimer);
      tableSearchTimer = setTimeout(() => {
        if (state.viewMode === 'table') renderScheduleTableView();
      }, 120);
    });

    dom.btnClearTableSearch?.addEventListener('click', () => {
      if (!dom.tableSearchInput) return;
      dom.tableSearchInput.value = '';
      state.tableSearchQuery = '';
      state.tableRenderLimit = 250;
      dom.btnClearTableSearch.classList.add('hidden');
      if (state.viewMode === 'table') renderScheduleTableView();
      dom.tableSearchInput.focus();
    });

    dom.btnTableToggleCollapse?.addEventListener('click', () => {
      if (!dom.scheduleTableBody) return;
      const isCollapsed = dom.btnTableToggleCollapse.dataset.collapsed === 'true';
      const nextOpen = isCollapsed;
      dom.scheduleTableBody.querySelectorAll('details.table-day-group').forEach(el => {
        el.open = nextOpen;
      });
      dom.btnTableToggleCollapse.dataset.collapsed = String(!nextOpen);
      dom.btnTableToggleCollapse.textContent = nextOpen ? 'Collapse all' : 'Expand all';
    });

    // Org quick actions
    dom.btnSelectAll.addEventListener('click', () => {
      MLB_TEAMS.forEach(t => state.selectedOrgs.add(t.id));
      state.milbOverrides.clear();
      syncFilterUI();
      renderCurrentDate();
    });

    dom.btnClearAll.addEventListener('click', () => {
      state.selectedOrgs.clear();
      state.milbOverrides.clear();
      syncFilterUI();
      renderCurrentDate();
    });

    const toggleLeague = league => {
      const leagueTeams = MLB_TEAMS.filter(t => t.league === league);
      const allIn = leagueTeams.every(t => state.selectedOrgs.has(t.id));
      leagueTeams.forEach(t => {
        if (allIn) state.selectedOrgs.delete(t.id);
        else state.selectedOrgs.add(t.id);
      });
      state.milbOverrides.clear();
      syncFilterUI();
      renderCurrentDate();
    };

    dom.btnToggleAL.addEventListener('click', () => toggleLeague('AL'));
    dom.btnToggleNL.addEventListener('click', () => toggleLeague('NL'));

    // League club quick actions
    dom.btnMilbSelectAll.addEventListener('click', () => {
      dom.sidebarMilbList.querySelectorAll('.milb-checkbox').forEach(cb => {
        state.milbOverrides.set(teamKey(Number(cb.dataset.sportId), Number(cb.dataset.teamId)), true);
      });
      syncFilterUI();
      renderCurrentDate();
    });

    dom.btnMilbClearAll.addEventListener('click', () => {
      dom.sidebarMilbList.querySelectorAll('.milb-checkbox').forEach(cb => {
        state.milbOverrides.set(teamKey(Number(cb.dataset.sportId), Number(cb.dataset.teamId)), false);
      });
      syncFilterUI();
      renderCurrentDate();
    });

    dom.btnMilbToggleCollapse?.addEventListener('click', () => {
      const isCollapsed = dom.btnMilbToggleCollapse.dataset.collapsed === 'true';
      const nextOpen = isCollapsed;
      dom.sidebarMilbList.querySelectorAll('details.league-details').forEach(el => {
        el.open = nextOpen;
      });
      dom.btnMilbToggleCollapse.dataset.collapsed = String(!nextOpen);
      dom.btnMilbToggleCollapse.textContent = nextOpen ? 'Collapse all' : 'Expand all';
    });

    dom.toggleTravelRoutes.addEventListener('change', () => {
      state.showTravelRoutes = dom.toggleTravelRoutes.checked;
      renderTravelRoutes();
      savePrefs(state);
    });

    dom.selectFullSeasonRoute.addEventListener('change', () => {
      state.fullSeasonRouteTeamKey = dom.selectFullSeasonRoute.value;
      syncFilterUI();
      renderTimelineDecorations();
      renderCurrentDate();
    });

    dom.toggleOffDayTeams.addEventListener('change', () => {
      state.showOffDayTeams = dom.toggleOffDayTeams.checked;
      renderCurrentDate();
    });

    document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
      // Back to a first-visit view (keeps My Team starred; that has its own clear action)
      applyPrefsToState(state, { filters: defaultFilterPrefs(), myTeam: state.myTeamKey });
      state.fullSeasonRouteTeamKey = '';
      if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = '';
      syncToggleUI();
      syncDayNightUI();
      syncLevelControlsUI();
      syncFilterUI();
      loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: false, preferResetDate: false });
      showToast('Filters reset');
    });

    dom.toggleDimUnselected.addEventListener('change', () => {
      state.dimUnselected = dom.toggleDimUnselected.checked;
      renderCurrentDate();
    });

    // Scrubber & transport
    dom.dateSlider.addEventListener('pointerdown', () => {
      state.isScrubbing = true;
    });
    const endScrub = () => {
      state.isScrubbing = false;
    };
    dom.dateSlider.addEventListener('pointerup', endScrub);
    dom.dateSlider.addEventListener('pointercancel', endScrub);
    dom.dateSlider.addEventListener('change', endScrub);

    dom.dateSlider.addEventListener('input', () => {
      stopTimelapse();
      setDateByIndex(Number(dom.dateSlider.value));
    });

    dom.datePicker.addEventListener('change', () => {
      stopTimelapse();
      if (dom.datePicker.value) setDateByYMD(dom.datePicker.value);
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

    const speeds = [1, 2, 4];
    dom.btnSpeedCycle?.addEventListener('click', () => {
      const next = speeds[(speeds.indexOf(state.playSpeed) + 1) % speeds.length];
      setPlaySpeed(next);
    });

    window.addEventListener('popstate', () => {
      const u = applyUrlState(window.location.search);
      if (dom.seasonSelect) dom.seasonSelect.value = String(state.season);
      syncLevelControlsUI();
      loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: false, preferResetDate: !u.date });
    });

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        if (state.sidebarOpen) {
          dom.sidebarBackdrop.classList.toggle('hidden', window.innerWidth > 880);
        }
        if (view.map) view.map.invalidateSize({ pan: false });
        if (state.activeDates.length > 0) renderTimelineDecorations();
      });
    });
  }
  // --- src/schedule.js ---
  // --------------------------------------------------------------------------
  // 6. Filtering, Game Status & Phase Helpers
  // --------------------------------------------------------------------------
  function isTeamSelected(teamId, sportId, parentOrgId) {
    if (sportId === 1) {
      return state.selectedOrgs.has(teamId);
    }
    const composite = teamKey(sportId, teamId);
    if (state.milbOverrides.has(composite)) {
      return state.milbOverrides.get(composite);
    }
    if (state.milbOverrides.has(teamId)) {
      return state.milbOverrides.get(teamId);
    }
    if (parentOrgId && TEAM_BY_ID.has(parentOrgId)) {
      return state.selectedOrgs.has(parentOrgId);
    }
    return state.selectedOrgs.size > 0;
  }

  function isDayGame(game) {
    if (game?.dn === 'day') return true;
    if (game?.dn === 'night') return false;
    // Fallback when the API has no dayNight flag: before 5 PM at the ballpark (not in the viewer's zone)
    const hour = getBallparkLocalHour(game);
    return hour === null ? null : hour < 17;
  }

  function isGameMatchingFilter(game) {
    if (state.dayNightFilter && state.dayNightFilter !== 'all') {
      const day = isDayGame(game);
      if (day !== null) {
        if (state.dayNightFilter === 'day' && !day) return false;
        if (state.dayNightFilter === 'night' && day) return false;
      }
    }

    // When viewing a single team's full-season route, focus pins on that team alone
    if (state.fullSeasonRouteTeamKey) {
      const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
      const sp = Number(spStr);
      const tid = Number(idStr);
      return game.sp === sp && (game.away.id === tid || game.home.id === tid);
    }

    const allOrgsAndNoOverrides =
      state.selectedOrgs.size === MLB_TEAMS.length &&
      state.milbOverrides.size === 0;

    if (allOrgsAndNoOverrides) return true;
    if (game.gt === 'A' && state.selectedOrgs.size > 0) return true;

    return (
      isTeamSelected(game.away.id, game.sp, game.away.parentOrgId) ||
      isTeamSelected(game.home.id, game.sp, game.home.parentOrgId)
    );
  }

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

  function isSuspendedGame(game) {
    const code = game.sc;
    const dst = (game.dst || '').toLowerCase();
    return code === 'UR' || code === 'UI' || code === 'TR' || code === 'SR' || dst.includes('suspended');
  }

  function isDelayedGame(game) {
    const code = game.sc;
    const dst = (game.dst || '').toLowerCase();
    return code === 'IR' || code === 'PR' || code === 'IW' || code === 'PW' || dst.includes('delayed') || dst.includes('delay');
  }

  function isLiveGame(game) {
    return game.abs === 'Live' && !isPostponedOrCancelled(game) && !isSuspendedGame(game);
  }

  function isFinalGame(game) {
    return game.abs === 'Final' && !isPostponedOrCancelled(game);
  }

  /** Game is at a neutral site whose location we don't know: list it, but don't pin it on the map. */
  function isUnplacedGame(game) {
    return game?.venue?.approx === 'neutral';
  }

  function isNeutralSiteGame(game) {
    if (game.gt === 'A' || game.neutral) return true;
    if (SPRING_TYPES.has(game.gt)) return false;
    const sched = state.levelCache.get(cacheKey(state.season, game.sp));
    const expected = sched?.homeVenues?.[game.home.id];
    if (!expected) return false;
    return String(expected.id) !== String(game.venue.id);
  }

  function isRemoteInternationalCoords(lat, lng) {
    return lat < 23.5 || lat > 50.5 || lng < -126.5 || lng > -64.5;
  }

  function detectDayPhase(ymd, games) {
    if (games.some(g => g.gt === 'A')) {
      return { label: 'All-Star Game', className: '' };
    }
    if (games.some(g => POSTSEASON_TYPES.has(g.gt))) {
      return { label: 'Postseason', className: 'phase-postseason' };
    }
    if (games.some(g => g.gt === 'R')) {
      return { label: 'Regular season', className: '' };
    }
    if (games.some(g => SPRING_TYPES.has(g.gt))) {
      return { label: 'Spring training', className: 'phase-spring' };
    }

    const mlbSched = state.levelCache.get(cacheKey(state.season, 1));
    if (mlbSched && ymd) {
      const target = parseYMD(ymd).getTime();
      for (const [d, list] of Object.entries(mlbSched.gamesByDate)) {
        if (list.some(g => g.gt === 'A')) {
          const diffDays = Math.abs(target - parseYMD(d).getTime()) / (24 * 60 * 60 * 1000);
          if (diffDays <= 3.5) {
            return { label: 'All-Star break', className: '' };
          }
        }
      }
    }

    return { label: 'Off day', className: '' };
  }

  function gameTypeLabel(gt) {
    switch (gt) {
      case 'S': return 'Spring training';
      case 'E': return 'Exhibition';
      case 'A': return 'All-Star Game';
      case 'F': return 'Wild Card';
      case 'D': return 'Division Series';
      case 'L': return 'League Championship';
      case 'W': return 'World Series';
      default: return 'Regular season';
    }
  }

  function getLoadedSchedulesForEnabledLevels() {
    const list = [];
    for (const sportId of state.enabledLevels) {
      const sched = state.levelCache.get(cacheKey(state.season, sportId));
      if (sched) list.push(sched);
    }
    return list;
  }

  // --------------------------------------------------------------------------
  // 5. Loading Levels, Season Switching & Combined Date Range
  // --------------------------------------------------------------------------
  function getVisibleGamesForDate(ymd) {
    const games = [];
    for (const sched of getLoadedSchedulesForEnabledLevels()) {
      const list = sched.gamesByDate?.[ymd] || [];
      for (const g of list) {
        if (state.includeFullCalendar || REGULAR_GAME_TYPES.has(g.gt)) {
          games.push(g);
        }
      }
    }
    return games;
  }

  function computeCombinedActiveDates() {
    const schedules = getLoadedSchedulesForEnabledLevels();
    if (schedules.length === 0) return [];

    let minDate = null;
    let maxDate = null;
    let minRegDate = null;
    let maxRegDate = null;

    for (const sched of schedules) {
      for (const [d, list] of Object.entries(sched.gamesByDate)) {
        if (!minDate || d < minDate) minDate = d;
        if (!maxDate || d > maxDate) maxDate = d;

        if (list.some(g => g.gt === 'R')) {
          if (!minRegDate || d < minRegDate) minRegDate = d;
          if (!maxRegDate || d > maxRegDate) maxRegDate = d;
        }
      }
    }

    if (state.includeFullCalendar) {
      return minDate && maxDate ? buildDateRange(minDate, maxDate) : [];
    }

    if (minRegDate && maxRegDate) {
      return buildDateRange(minRegDate, maxRegDate);
    }
    return minDate && maxDate ? buildDateRange(minDate, maxDate) : [];
  }

  function pickDefaultDate(activeDates) {
    if (activeDates.length === 0) return null;

    const today = getTodayYMD();
    if (activeDates.includes(today)) return today;

    // Prefer Traditional Opening Day (first Regular Season date with >= 5 games across enabled levels)
    for (const d of activeDates) {
      const games = getVisibleGamesForDate(d).filter(g => g.gt === 'R');
      if (games.length >= 5) return d;
    }

    for (const d of activeDates) {
      if (getVisibleGamesForDate(d).some(g => g.gt === 'R')) return d;
    }

    return activeDates[0];
  }

  let currentLoadSeq = 0;

  async function loadEnabledLevels({ forceRefresh = false, allowSeasonFallback = false, preferResetDate = false } = {}) {
    const seq = ++currentLoadSeq;
    stopTimelapse();
    hideError();
    state.usingStaleData = false;

    const targetLevels = Array.from(state.enabledLevels);
    targetLevels.forEach(id => state.loadingLevels.add(id));
    syncLevelControlsUI();

    const levelLabels = targetLevels.map(getLevelCode).join(', ');
    showLoading(`Loading ${state.season} ${levelLabels} schedule`);

    try {
      const results = await Promise.all(
        targetLevels.map(sportId => fetchLevelSchedule(state.season, sportId, { forceRefresh }))
      );
      if (seq !== currentLoadSeq) return;

      // If upcoming season has zero games published yet, fall back to previous year
      const totalDates = results.reduce((sum, s) => sum + Object.keys(s.gamesByDate).length, 0);
      if (totalDates === 0 && allowSeasonFallback && state.season > 2005) {
        targetLevels.forEach(id => state.loadingLevels.delete(id));
        state.season = state.season - 1;
        dom.seasonSelect.value = String(state.season);
        return await loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: false, preferResetDate: true });
      }

      // Notify if any newly loaded level has no published schedule for the selected season (while other levels do)
      if (totalDates > 0) {
        const emptyLevels = targetLevels.filter((id, i) => Object.keys(results[i]?.gamesByDate || {}).length === 0);
        if (emptyLevels.length > 0) {
          const names = emptyLevels.map(getLevelCode).join(', ');
          showToast(
            state.season > 2005
              ? `No ${state.season} ${names} schedule available yet — try ${state.season - 1}`
              : `No ${state.season} ${names} schedule available yet`,
            4200
          );
        }
      }

      targetLevels.forEach(id => state.loadingLevels.delete(id));
      syncLevelControlsUI();
      rebuildMilbSidebarList();
      populateFullSeasonRouteSelect();
      rebuildActiveDateRange({ preferResetDate });
      hideLoading();
      updateStaleBanner();
      renderCurrentDate();
    } catch (err) {
      targetLevels.forEach(id => state.loadingLevels.delete(id));
      if (seq !== currentLoadSeq) return;
      syncLevelControlsUI();
      hideLoading();
      showError(`Could not load ${state.season} schedule (${err.message})`);
    } finally {
      targetLevels.forEach(id => state.loadingLevels.delete(id));
    }
  }

  async function toggleLevel(sportId, explicitState) {
    const id = Number(sportId);
    const shouldEnable = typeof explicitState === 'boolean'
      ? explicitState
      : !state.enabledLevels.has(id);

    if (!shouldEnable && state.enabledLevels.size <= 1 && state.enabledLevels.has(id)) {
      // Always keep at least one level selected
      syncLevelControlsUI();
      return;
    }

    const seasonAtStart = state.season;
    const seqAtStart = currentLoadSeq;

    if (shouldEnable) {
      state.enabledLevels.add(id);
    } else {
      state.enabledLevels.delete(id);
    }

    syncLevelControlsUI();

    if (shouldEnable && !state.levelCache.has(cacheKey(seasonAtStart, id))) {
      state.loadingLevels.add(id);
      syncLevelControlsUI();
      showLoading(`Loading ${seasonAtStart} ${getLevelLabel(id)} schedule`);
      hideError();
      try {
        const sched = await fetchLevelSchedule(seasonAtStart, id, { forceRefresh: false });
        if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
        if (Object.keys(sched?.gamesByDate || {}).length === 0) {
          showToast(
            seasonAtStart > 2005
              ? `No ${seasonAtStart} ${getLevelLabel(id)} schedule available yet — try ${seasonAtStart - 1}`
              : `No ${seasonAtStart} ${getLevelLabel(id)} schedule available yet`,
            4200
          );
        }
      } catch (err) {
        state.loadingLevels.delete(id);
        if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
        state.enabledLevels.delete(id);
        showError(`Could not load ${getLevelLabel(id)} schedule (${err.message})`);
      } finally {
        state.loadingLevels.delete(id);
        if (state.season === seasonAtStart && seqAtStart === currentLoadSeq) {
          syncLevelControlsUI();
          if (state.loadingLevels.size === 0) hideLoading();
        }
      }
    }

    if (state.season !== seasonAtStart || seqAtStart !== currentLoadSeq) return;
    updateStaleBanner();
    rebuildMilbSidebarList();
    populateFullSeasonRouteSelect();
    rebuildActiveDateRange({ preferResetDate: false });
    renderCurrentDate();
  }

  function rebuildActiveDateRange({ preferResetDate = false } = {}) {
    const prevDate = state.selectedDate;
    state.activeDates = computeCombinedActiveDates();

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

    let targetDate;
    if (state.pendingUrlDate && state.activeDates.includes(state.pendingUrlDate)) {
      targetDate = state.pendingUrlDate;
    } else if (!preferResetDate && prevDate) {
      if (state.activeDates.includes(prevDate)) targetDate = prevDate;
      else if (prevDate < first) targetDate = first;
      else targetDate = last;
    } else {
      targetDate = (preferResetDate && getMyTeamDefaultDate()) || pickDefaultDate(state.activeDates);
    }

    state.pendingUrlDate = null;
    const idx = Math.max(0, state.activeDates.indexOf(targetDate));
    state.selectedDateIndex = idx;
    state.selectedDate = state.activeDates[idx];

    renderTimelineDecorations();
  }
  // --- src/scrubber.js ---
  // --------------------------------------------------------------------------
  // 10. Timelapse Playback Engine
  // --------------------------------------------------------------------------
  function startTimelapse() {
    if (state.activeDates.length <= 1) return;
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
    if (dom.btnSpeedCycle) {
      dom.btnSpeedCycle.textContent = `${state.playSpeed}x`;
      dom.btnSpeedCycle.setAttribute('aria-label', `Timelapse speed: ${state.playSpeed}x`);
    }
    if (state.isPlaying) scheduleNextTimelapseTick();
  }

  function updatePlayButtonUI() {
    dom.btnPlayPause.classList.toggle('is-playing', state.isPlaying);
    dom.playIcon.classList.toggle('hidden', state.isPlaying);
    dom.pauseIcon.classList.toggle('hidden', !state.isPlaying);
    dom.playPauseLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
  }

  function jumpToNextGameDay() {
    if (state.activeDates.length === 0) return;

    const findFrom = (start, end) => {
      for (let i = start; i < end; i++) {
        const games = getVisibleGamesForDate(state.activeDates[i]);
        if (games.some(isGameMatchingFilter)) return i;
      }
      return -1;
    };

    let nextIdx = findFrom(state.selectedDateIndex + 1, state.activeDates.length);
    if (nextIdx === -1) nextIdx = findFrom(0, state.selectedDateIndex);
    if (nextIdx !== -1) setDateByIndex(nextIdx);
  }

  function computeSpecialDates(dates) {
    const mapSpecial = new Map();
    if (!dates || dates.length === 0) return mapSpecial;

    const addSpecial = (ymd, label, kind) => {
      if (!ymd || !dates.includes(ymd)) return;
      const existing = mapSpecial.get(ymd);
      if (existing) {
        if (!existing.label.includes(label)) {
          existing.label = `${existing.label} · ${label}`;
        }
      } else {
        mapSpecial.set(ymd, { label, kind });
      }
    };

    // Calendar & baseball holidays
    for (const ymd of dates) {
      const d = parseYMD(ymd);
      const m = d.getMonth();
      const day = d.getDate();
      const dow = d.getDay();

      if (m === 3 && day === 15) addSpecial(ymd, 'Jackie Robinson Day', 'holiday');
      if (m === 4 && day >= 25 && dow === 1) addSpecial(ymd, 'Memorial Day', 'holiday');
      if (m === 6 && day === 4) addSpecial(ymd, 'Independence Day', 'holiday');
      if (m === 8 && day <= 7 && dow === 1) addSpecial(ymd, 'Labor Day', 'holiday');
    }

    // Schedule-driven milestones (Opening Day, All-Star Game, Postseason)
    let openingDay = null;
    let firstPostseason = null;
    let firstWorldSeries = null;

    for (const ymd of dates) {
      const games = getVisibleGamesForDate(ymd);
      const regCount = games.filter(g => g.gt === 'R').length;
      if (!openingDay && regCount >= 5) openingDay = ymd;
      if (games.some(g => g.gt === 'A')) addSpecial(ymd, 'All-Star Game', 'peak');
      if (!firstPostseason && games.some(g => POSTSEASON_TYPES.has(g.gt))) firstPostseason = ymd;
      if (!firstWorldSeries && games.some(g => g.gt === 'W')) firstWorldSeries = ymd;
    }

    if (openingDay) addSpecial(openingDay, 'Opening Day', 'holiday');
    if (firstPostseason) addSpecial(firstPostseason, 'Postseason starts', 'postseason');
    if (firstWorldSeries) addSpecial(firstWorldSeries, 'World Series Game 1', 'postseason');

    return mapSpecial;
  }

  function getSingleFocusedTeam() {
    if (state.fullSeasonRouteTeamKey) {
      const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
      return { sportId: Number(spStr), teamId: Number(idStr) };
    }
    if (
      state.selectedOrgs.size === 1 &&
      state.milbOverrides.size === 0 &&
      state.enabledLevels.size === 1 &&
      state.enabledLevels.has(1)
    ) {
      const onlyId = Array.from(state.selectedOrgs)[0];
      return { sportId: 1, teamId: onlyId };
    }
    return null;
  }

  let timelineSeriesCache = { key: '', counts: null, specialDatesMap: null };

  function getTimelineSeriesKey(dates) {
    const levels = Array.from(state.enabledLevels).sort((a, b) => a - b).join(',');
    const orgs = Array.from(state.selectedOrgs).sort((a, b) => a - b).join(',');
    const milb = Array.from(state.milbOverrides.entries()).sort(([a], [b]) => String(a).localeCompare(String(b))).map(([k, v]) => `${k}:${v}`).join(',');
    return `${state.season}|${levels}|${state.includeFullCalendar}|${state.dayNightFilter}|${orgs}|${milb}|${state.fullSeasonRouteTeamKey}|${dates[0]}-${dates[dates.length - 1]}|${state.lastUpdatedAt || 0}`;
  }

  function renderTimelineDecorations() {
    if (!dom.scrubberHistogram || !dom.scrubberTicks) return;

    const dates = state.activeDates;
    const canvas = dom.scrubberHistogram;
    const ctx = canvas.getContext('2d');

    if (!dates || dates.length <= 1) {
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      clearHtml(dom.scrubberTicks);
      if (dom.timelineLegend) dom.timelineLegend.classList.add('hidden');
      state.specialDatesMap = new Map();
      return;
    }

    const focused = getSingleFocusedTeam();
    const seriesKey = getTimelineSeriesKey(dates);
    if (timelineSeriesCache.key !== seriesKey) {
      timelineSeriesCache = {
        key: seriesKey,
        counts: null,
        specialDatesMap: computeSpecialDates(dates)
      };
    }

    if (focused && ctx) {
      // Single-team Home (primary team color) / Away (secondary team color) / Off (blank) strip
      canvas.classList.remove('hidden');
      const rect = canvas.getBoundingClientRect();
      const cssWidth = Math.max(120, Math.round(rect.width || canvas.parentElement?.clientWidth || 400));
      const cssHeight = 6;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = cssWidth * dpr;
      canvas.height = cssHeight * dpr;

      const inset = 10;
      const usableW = Math.max(10, cssWidth - inset * 2);
      const step = usableW / (dates.length - 1);
      const barW = Math.max(1.5, Math.min(5, step * 0.72));

      const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
      const teamMeta = sched?.teams?.[focused.teamId] || TEAM_BY_ID.get(focused.teamId);
      const colors = getTeamHomeAwayColors(focused.teamId, teamMeta?.parentOrgId);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      for (let idx = 0; idx < dates.length; idx++) {
        const d = dates[idx];
        const games = (sched?.gamesByDate?.[d] || []).filter(g =>
          (state.includeFullCalendar || REGULAR_GAME_TYPES.has(g.gt)) &&
          !isPostponedOrCancelled(g) &&
          (g.home.id === focused.teamId || g.away.id === focused.teamId)
        );
        if (games.length === 0) continue; // Off-day = blank

        const isHome = games.some(g => g.home.id === focused.teamId);
        const x = inset + idx * step - barW * 0.5;

        ctx.fillStyle = isHome ? colors.home : colors.away;
        ctx.fillRect(x, 0, barW, cssHeight);
      }

      if (dom.legendSwatchHome) dom.legendSwatchHome.style.backgroundColor = colors.home;
      if (dom.legendSwatchAway) dom.legendSwatchAway.style.backgroundColor = colors.away;
      updateFocusedTeamLegend(focused);
    } else {
      canvas.classList.add('hidden');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (dom.timelineLegend) dom.timelineLegend.classList.add('hidden');
    }

    // Render clickable special-day tick marks aligned with the 20px baseball thumb
    state.specialDatesMap = timelineSeriesCache.specialDatesMap;
    const maxIdx = dates.length - 1;
    const ticksHtml = [];

    for (const [ymd, info] of state.specialDatesMap.entries()) {
      const idx = dates.indexOf(ymd);
      if (idx === -1) continue;
      const frac = idx / maxIdx;
      const leftExpr = `calc(10px + (100% - 20px) * ${frac.toFixed(5)})`;
      const cls = info.kind === 'peak'
        ? 'tick-peak'
        : (info.kind === 'postseason' ? 'tick-postseason' : 'tick-holiday');

      ticksHtml.push(
        html`<button type="button" class="scrubber-tick ${cls}" style="left: ${leftExpr}" data-date="${ymd}" title="${`${formatShortDate(ymd)} · ${info.label}`}" aria-label="${`${formatShortDate(ymd)}: ${info.label}`}"></button>`
      );
    }

    setHtml(dom.scrubberTicks, html`${ticksHtml}`);
    dom.scrubberTicks.querySelectorAll('.scrubber-tick').forEach(btn => {
      btn.addEventListener('click', () => {
        stopTimelapse();
        setDateByYMD(btn.dataset.date);
      });
    });
  }

  function updateFocusedTeamLegend(focusedOverride) {
    if (!dom.timelineLegend) return;
    const focused = focusedOverride || getSingleFocusedTeam();
    if (!focused || !state.selectedDate) {
      dom.timelineLegend.classList.add('hidden');
      return;
    }

    const sched = state.levelCache.get(cacheKey(state.season, focused.sportId));
    if (!sched) {
      dom.timelineLegend.classList.add('hidden');
      return;
    }

    let homeSoFar = 0;
    let awaySoFar = 0;
    let springHome = 0;
    let springAway = 0;
    let postHome = 0;
    let postAway = 0;
    let totalRegGames = 0;
    let playedRegToday = false;
    let playedSpringToday = false;
    let playedPostToday = false;
    let latestRecord = '';
    const todayYMD = getTodayYMD();

    for (const d of state.activeDates) {
      const games = (sched.gamesByDate?.[d] || []).filter(g =>
        !isPostponedOrCancelled(g) &&
        (g.home.id === focused.teamId || g.away.id === focused.teamId)
      );
      for (const g of games) {
        if (g.gt === 'R') totalRegGames += 1;
        if (d > state.selectedDate) continue;

        const isHome = g.home.id === focused.teamId;
        if (g.gt === 'R') {
          if (isHome) homeSoFar += 1;
          else awaySoFar += 1;
          if (d === state.selectedDate) playedRegToday = true;
          if (isFinalGame(g)) {
            const rec = isHome ? g.home.rec : g.away.rec;
            if (rec && rec !== '0-0') latestRecord = rec;
          }
        } else if (state.includeFullCalendar) {
          if (POSTSEASON_TYPES.has(g.gt)) {
            if (isHome) postHome += 1;
            else postAway += 1;
            if (d === state.selectedDate) playedPostToday = true;
          } else if (g.gt === 'S' || g.gt === 'E') {
            if (isHome) springHome += 1;
            else springAway += 1;
            if (d === state.selectedDate) playedSpringToday = true;
          }
        }
      }
    }

    const totalRegSoFar = homeSoFar + awaySoFar;
    const totalSpring = springHome + springAway;
    const totalPost = postHome + postAway;
    const denom = totalRegGames > 0 ? totalRegGames : 162;

    const inPostseason = totalPost > 0 && (playedPostToday || totalRegSoFar >= totalRegGames);
    const inSpring = !inPostseason && totalRegSoFar === 0 && totalSpring > 0;

    if (dom.legendHomeCount) {
      const hCount = inPostseason ? postHome : (inSpring ? springHome : homeSoFar);
      dom.legendHomeCount.textContent = `Home (${hCount})`;
    }
    if (dom.legendAwayCount) {
      const aCount = inPostseason ? postAway : (inSpring ? springAway : awaySoFar);
      dom.legendAwayCount.textContent = `Away (${aCount})`;
    }
    if (dom.legendGameProgress) {
      let progressText;
      if (inPostseason) {
        progressText = playedPostToday ? `Postseason Game ${totalPost}` : `${totalPost} postseason games`;
      } else if (inSpring) {
        progressText = playedSpringToday ? `Spring Game ${totalSpring}` : `${totalSpring} spring games`;
      } else if (totalRegSoFar === 0) {
        progressText = `0 of ${denom}`;
      } else if (playedRegToday) {
        progressText = `Game ${totalRegSoFar} of ${denom}`;
      } else {
        const verb = state.selectedDate > todayYMD ? 'scheduled' : 'played';
        progressText = `${totalRegSoFar} of ${denom} ${verb}`;
      }
      if (latestRecord && !inSpring) {
        const parts = latestRecord.split('-');
        const formattedRec = parts.length === 2 ? `${parts[0]}W-${parts[1]}L` : latestRecord;
        progressText += ` · Record: ${formattedRec}`;
      }
      dom.legendGameProgress.textContent = progressText;
    }
    dom.timelineLegend.classList.remove('hidden');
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
    if (ymd < state.activeDates[0]) setDateByIndex(0);
    else setDateByIndex(state.activeDates.length - 1);
  }
  // --- src/ui.js ---
  // --------------------------------------------------------------------------
  // 11. Status Banner Helpers
  // --------------------------------------------------------------------------
  function showLoading(message) {
    dom.statusLoadingText.textContent = message;
    dom.statusLoading.classList.remove('hidden');
    document.getElementById('app-shell')?.classList.add('is-loading');
  }

  function hideLoading() {
    dom.statusLoading.classList.add('hidden');
    document.getElementById('app-shell')?.classList.remove('is-loading');
  }

  function showError(message) {
    dom.statusErrorText.textContent = message;
    dom.statusError.classList.remove('hidden');
  }

  function hideError() {
    dom.statusError.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // Stale-data banner, freshness label & screen-reader announcements
  // --------------------------------------------------------------------------
  function updateStaleBanner() {
    if (!dom.statusStale) return;
    dom.statusStale.classList.toggle('hidden', !state.usingStaleData);
  }

  let toastTimer = null;
  function showToast(message, durationMs = 2400) {
    if (!dom.statusToast || !dom.statusToastText) return;
    dom.statusToastText.textContent = message;
    dom.statusToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.statusToast.classList.add('hidden');
    }, durationMs);
  }

  let announceTimer = null;
  /** Debounced polite announcement for assistive tech (e.g. "14 games on Thursday, March 25"). */
  function announce(message) {
    if (!dom.srAnnouncer) return;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      dom.srAnnouncer.textContent = message;
    }, 700);
  }

  // --------------------------------------------------------------------------
  // Keyboard shortcuts (disabled while typing in form fields)
  //   ← / →  previous / next day      Space  play / pause
  //   T      today / opening day      N      next game day
  //   F      toggle filters           Esc    close drawer / filters / help
  //   ?      show this help
  // --------------------------------------------------------------------------
  const SHORTCUTS = [
    { keys: '← / →', label: 'Previous / next day' },
    { keys: 'Space', label: 'Play / pause timelapse' },
    { keys: 'T', label: 'Jump to today or Opening Day' },
    { keys: 'N', label: 'Jump to next game day' },
    { keys: 'F', label: 'Open / close filters' },
    { keys: 'Esc', label: 'Close drawer, filters or this dialog' },
    { keys: '?', label: 'Show keyboard shortcuts' }
  ];

  function isTextTypingTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = (el.type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'range', 'button', 'submit', 'reset'].includes(type);
    }
    return false;
  }

  function isNativeControlForKey(el, key) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'SELECT') return true;
    if (tag === 'INPUT') {
      const type = (el.type || '').toLowerCase();
      if (type === 'range' && (key === 'ArrowLeft' || key === 'ArrowRight')) return true;
      if ((type === 'checkbox' || type === 'radio') && key === ' ') return true;
    }
    if ((tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') && key === ' ') return true;
    return false;
  }

  function setWelcomeTab(tab = 'guide') {
    const isGuide = tab !== 'shortcuts';
    dom.welcomeTabGuide?.classList.toggle('active', isGuide);
    dom.welcomeTabGuide?.setAttribute('aria-selected', String(isGuide));
    dom.welcomeTabShortcuts?.classList.toggle('active', !isGuide);
    dom.welcomeTabShortcuts?.setAttribute('aria-selected', String(!isGuide));
    dom.welcomePanelGuide?.classList.toggle('hidden', !isGuide);
    dom.welcomePanelShortcuts?.classList.toggle('hidden', isGuide);
  }

  function openWelcomeDialog(tab = 'guide') {
    if (!dom.welcomeDialog) return;
    setWelcomeTab(tab);
    if (typeof dom.welcomeDialog.showModal === 'function') {
      if (!dom.welcomeDialog.open) dom.welcomeDialog.showModal();
    } else {
      dom.welcomeDialog.setAttribute('open', '');
    }
  }

  function markWelcomeSeen() {
    try {
      localStorage.setItem(STORAGE_WELCOME_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  function maybeShowWelcomeOnFirstVisit() {
    if (!dom.welcomeDialog) return;
    try {
      if (localStorage.getItem(STORAGE_WELCOME_KEY) === '1') return;
    } catch {
      // Show once if storage unavailable
    }
    openWelcomeDialog();
  }

  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

      // Escape works everywhere (dialogs close themselves natively)
      if (e.key === 'Escape') {
        if (dom.welcomeDialog?.open) return;
        if (state.activeVenueKey) {
          closeDetailDrawer();
          e.preventDefault();
        } else if (dom.gamesListDrawer && !dom.gamesListDrawer.classList.contains('hidden')) {
          closeGamesListDrawer();
          e.preventDefault();
        } else if (state.sidebarOpen) {
          setSidebarOpen(false);
          dom.btnSidebarToggle.focus();
          e.preventDefault();
        }
        return;
      }

      if (isTextTypingTarget(e.target)) return;

      // Allow '?' to toggle the Help modal both open and closed (starting on Quick guide)
      if (e.key === '?') {
        if (dom.welcomeDialog?.open) dom.welcomeDialog.close();
        else openWelcomeDialog('guide');
        e.preventDefault();
        return;
      }

      if (dom.welcomeDialog?.open) return;
      if (isNativeControlForKey(e.target, e.key)) return;

      switch (e.key) {
        case 'ArrowLeft':
          stopTimelapse();
          setDateByIndex(state.selectedDateIndex - 1);
          e.preventDefault();
          break;
        case 'ArrowRight':
          stopTimelapse();
          setDateByIndex(state.selectedDateIndex + 1);
          e.preventDefault();
          break;
        case ' ':
          toggleTimelapse();
          e.preventDefault();
          break;
        case 't':
        case 'T': {
          stopTimelapse();
          const target = pickDefaultDate(state.activeDates);
          if (target) setDateByYMD(target);
          break;
        }
        case 'n':
        case 'N':
          stopTimelapse();
          jumpToNextGameDay();
          break;
        case 'f':
        case 'F':
          setSidebarOpen(!state.sidebarOpen);
          break;
        default:
      }
    });
  }

  // --------------------------------------------------------------------------
  // Viewport-clamped floating tooltip (never clips inside sidebars or off-screen)
  // --------------------------------------------------------------------------
  function initFloatingTooltips() {
    if (typeof document === 'undefined') return;
    let tip = document.getElementById('ui-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'ui-tooltip';
      tip.className = 'ui-tooltip hidden';
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
    }

    let activeTarget = null;

    const hide = () => {
      activeTarget = null;
      tip.classList.add('hidden');
    };

    const show = target => {
      const text = target?.getAttribute?.('data-tooltip');
      if (!text) {
        hide();
        return;
      }
      activeTarget = target;
      tip.textContent = text;
      tip.classList.remove('hidden');

      const rect = target.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      const margin = 8;
      const gap = 8;

      let left = rect.left + (rect.width - tipRect.width) / 2;
      left = Math.max(margin, Math.min(window.innerWidth - tipRect.width - margin, left));

      let top = rect.top - tipRect.height - gap;
      if (top < margin) {
        top = rect.bottom + gap;
      }
      if (top + tipRect.height > window.innerHeight - margin) {
        top = Math.max(margin, window.innerHeight - tipRect.height - margin);
      }

      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    };

    document.addEventListener('pointerover', e => {
      if (e.pointerType === 'touch') return;
      const target = e.target?.closest?.('[data-tooltip]');
      if (target) show(target);
      else if (activeTarget) hide();
    });

    document.addEventListener('pointerout', e => {
      if (!activeTarget) return;
      const next = e.relatedTarget?.closest?.('[data-tooltip]');
      if (next !== activeTarget) {
        if (next) show(next);
        else hide();
      }
    });

    document.addEventListener('focusin', e => {
      const target = e.target?.closest?.('[data-tooltip]');
      if (target) show(target);
    });

    document.addEventListener('focusout', () => {
      if (activeTarget) hide();
    });

    document.addEventListener('pointerdown', hide, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
  }

  // --------------------------------------------------------------------------
  // Build version in the ⋮ menu (version.json is written at deploy time)
  // --------------------------------------------------------------------------
  /** Pure: "v2.1.0 · a1b2c3d · Dec 15" on an Actions deploy; just "v2.1.0" from the committed fallback. */
  function formatVersionLabel(info, locale) {
    if (!info || typeof info !== 'object') return 'Version unknown';
    const parts = [`v${info.version || '?'}`];
    if (info.commit) parts.push(info.commit);
    const when = info.committedAt || info.builtAt;
    if (when && info.commit) {
      const d = new Date(when);
      if (!Number.isNaN(d.getTime())) {
        parts.push(getDateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d));
      }
    }
    return parts.join(' · ');
  }

  async function loadAppVersion() {
    const el = document.getElementById('app-version');
    if (!el) return;
    try {
      const res = await fetch('./version.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(String(res.status));
      const info = await res.json();
      el.textContent = formatVersionLabel(info);
      const full = [info.commit && `commit ${info.commit}`, info.builtAt && `deployed ${new Date(info.builtAt).toLocaleString()}`].filter(Boolean).join(', ');
      if (full) el.title = full;
    } catch {
      el.textContent = 'Version: local build';
    }
  }
  // --- src/markers.js ---
  function buildLogoImgHtml(teamId, abbr, sizeClass = 'marker-logo-img', { lazy = false, sportId = 1, logo = '' } = {}) {
    const label = abbr || 'TM';
    const resolvedLogo = logo || state.levelCache.get(cacheKey(state.season, sportId))?.teams?.[teamId]?.logo || '';
    const url = teamLogoUrl(teamId, sportId, resolvedLogo);
    if (!url) {
      return html`<span class="marker-logo-fallback">${label}</span>`;
    }
    // Broken images are swapped for the text fallback by a delegated listener (see installLogoFallback).
    return html`
      <img
        class="${sizeClass}"
        data-team-logo
        ${lazy ? raw('loading="lazy"') : ''}
        src="${url}"
        alt="${label}"
      /><span class="marker-logo-fallback" style="display:none;">${label}</span>
    `;
  }

  function formatVenueCityLine(venue) {
    if (!venue) return '';
    const locParts = [
      venue.city,
      venue.state,
      venue.country && venue.country !== 'USA' ? venue.country : ''
    ].filter(Boolean);
    const cityStr = locParts.join(', ');
    if (venue.name && cityStr) return `${venue.name} · ${cityStr}`;
    return venue.name || cityStr || '';
  }

  // Pin-spreading strength by zoom. Anchors match the old stepped values (z<=4, z5-6, z>=7),
  // blended linearly in between so fractional zoom changes layout gradually.
  const DEOVERLAP_STOPS = [
    [4, { boxScale: 0.28, pad: 2, maxDisp: 20 }],
    [5, { boxScale: 0.56, pad: 4, maxDisp: 44 }],
    [6, { boxScale: 0.56, pad: 4, maxDisp: 44 }],
    [7, { boxScale: 1.0, pad: 6, maxDisp: 120 }]
  ];

  function deoverlapParamsForZoom(zoom) {
    const first = DEOVERLAP_STOPS[0];
    const last = DEOVERLAP_STOPS[DEOVERLAP_STOPS.length - 1];
    if (!Number.isFinite(zoom) || zoom <= first[0]) return { ...first[1] };
    if (zoom >= last[0]) return { ...last[1] };
    for (let i = 1; i < DEOVERLAP_STOPS.length; i++) {
      const [z1, b] = DEOVERLAP_STOPS[i];
      if (zoom <= z1) {
        const [z0, a] = DEOVERLAP_STOPS[i - 1];
        const t = (zoom - z0) / (z1 - z0);
        const mix = k => a[k] + (b[k] - a[k]) * t;
        return { boxScale: mix('boxScale'), pad: mix('pad'), maxDisp: mix('maxDisp') };
      }
    }
    return { ...last[1] };
  }

  function computeDeoverlappedPositions(items) {
    if (!view.map || items.length === 0) return [];

    const zoom = view.map.getZoom();

    // Scale separation & displacement cap by zoom level:
    // - Far zoom (<= 4): allow natural city overlap; only nudge coincident parks into a tight stack
    // - Mid zoom (5-6): moderate fan-out capped tightly to land
    // - Close zoom (>= 7): full separation for dense metro / Spring Training clusters
    // Interpolated so fractional (smooth) zoom doesn't make the layout jump at z4/z6 boundaries
    const { boxScale, pad, maxDisp } = deoverlapParamsForZoom(zoom);
    const leaderThreshold = 2;

    const scale = getEffectiveMarkerScale();
    let maxDim = 24;
    const nodes = items.map((item, idx) => {
      const origin = view.map.latLngToLayerPoint([item.lat, item.lng]);
      const w = item.w * boxScale * scale;
      const h = item.h * boxScale * scale;
      if (w > maxDim) maxDim = w;
      if (h > maxDim) maxDim = h;
      return {
        idx,
        ox: origin.x,
        oy: origin.y,
        x: origin.x,
        y: origin.y,
        w,
        h
      };
    });

    const resolvePair = (a, b, i, j) => {
      const minDx = (a.w + b.w) * 0.5 + pad;
      const minDy = (a.h + b.h) * 0.5 + pad;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx < minDx && absDy < minDy) {
        const overlapX = minDx - absDx;
        const overlapY = minDy - absDy;

        let pushX = 0;
        let pushY = 0;

        if (absDx < 0.01 && absDy < 0.01) {
          // Coincident coordinates: deterministic compact stack offset
          const angle = (i * 2.39996) + (j * 1.15);
          pushX = Math.cos(angle) * minDx * 0.55;
          pushY = Math.sin(angle) * minDy * 0.55;
        } else if (overlapX < overlapY) {
          pushX = (dx >= 0 ? 1 : -1) * overlapX * 0.52;
        } else {
          pushY = (dy >= 0 ? 1 : -1) * overlapY * 0.52;
        }

        a.x -= pushX;
        a.y -= pushY;
        b.x += pushX;
        b.y += pushY;
      }
    };

    const ITERATIONS = zoom <= 4.5 ? 14 : (nodes.length > 60 ? 22 : 34);
    const useGrid = nodes.length > 32;
    const cellSize = Math.max(24, maxDim + pad + 4);

    for (let iter = 0; iter < ITERATIONS; iter++) {
      for (const n of nodes) {
        n.x += (n.ox - n.x) * 0.1;
        n.y += (n.oy - n.y) * 0.1;
      }

      if (useGrid) {
        const grid = new Map();
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const cx = Math.floor(n.x / cellSize);
          const cy = Math.floor(n.y / cellSize);
          const key = `${cx},${cy}`;
          let bucket = grid.get(key);
          if (!bucket) {
            bucket = [];
            grid.set(key, bucket);
          }
          bucket.push(i);
        }
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const cx = Math.floor(a.x / cellSize);
          const cy = Math.floor(a.y / cellSize);
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = -1; oy <= 1; oy++) {
              const bucket = grid.get(`${cx + ox},${cy + oy}`);
              if (!bucket) continue;
              for (const j of bucket) {
                if (j > i) resolvePair(a, nodes[j], i, j);
              }
            }
          }
        }
      } else {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            resolvePair(a, nodes[j], i, j);
          }
        }
      }

      // Clamp max pixel displacement so markers never drift into the ocean
      for (const n of nodes) {
        const vx = n.x - n.ox;
        const vy = n.y - n.oy;
        const dist = Math.hypot(vx, vy);
        if (dist > maxDisp) {
          const ratio = maxDisp / dist;
          n.x = n.ox + vx * ratio;
          n.y = n.oy + vy * ratio;
        }
      }
    }

    return nodes.map(n => {
      const dist = Math.hypot(n.x - n.ox, n.y - n.oy);
      const displaced = dist > leaderThreshold;
      const latLng = displaced
        ? view.map.layerPointToLatLng(L.point(n.x, n.y))
        : L.latLng(items[n.idx].lat, items[n.idx].lng);
      return {
        lat: latLng.lat,
        lng: latLng.lng,
        showLeader: displaced
      };
    });
  }

  function haversineMiles(lat1, lng1, lat2, lng2) {
    const toRad = d => (d * Math.PI) / 180;
    const R = 3958.8;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function buildRouteLatLngs(a, b) {
    const rawDLng = b.lng - a.lng;
    const unwrappedBLng = rawDLng > 180 ? b.lng - 360 : (rawDLng < -180 ? b.lng + 360 : b.lng);
    const dx = unwrappedBLng - a.lng;
    const dy = b.lat - a.lat;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.25) {
      return [[[a.lat, a.lng], [b.lat, b.lng]]];
    }

    // Quadratic Bézier arc curving subtly to the right of travel so out-and-back legs never overlap
    const mx = (a.lng + unwrappedBLng) * 0.5;
    const my = (a.lat + b.lat) * 0.5;
    const height = Math.min(dist * 0.14, 7.5);
    const cx = mx + (-dy / dist) * height;
    const cy = Math.max(-85, Math.min(85, my + (dx / dist) * height));

    const STEPS = 16;
    const pts = [];
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const inv = 1 - t;
      const lng = inv * inv * a.lng + 2 * inv * t * cx + t * t * unwrappedBLng;
      const lat = inv * inv * a.lat + 2 * inv * t * cy + t * t * b.lat;
      pts.push([lat, lng]);
    }

    const normalizeLng = lng => (lng > 180 ? lng - 360 : (lng < -180 ? lng + 360 : lng));
    const segments = [[]];

    for (let i = 0; i < pts.length; i++) {
      const [lat, lng] = pts[i];
      if (i > 0) {
        const [prevLat, prevLng] = pts[i - 1];
        const prevCross = prevLng > 180 ? 1 : (prevLng < -180 ? -1 : 0);
        const curCross = lng > 180 ? 1 : (lng < -180 ? -1 : 0);
        if (prevCross !== curCross) {
          const boundary = (prevCross === 1 || curCross === 1) ? 180 : -180;
          const frac = (boundary - prevLng) / (lng - prevLng);
          const crossLat = prevLat + frac * (lat - prevLat);
          segments[segments.length - 1].push([crossLat, boundary]);
          segments.push([[crossLat, -boundary]]);
        }
      }
      segments[segments.length - 1].push([lat, normalizeLng(lng)]);
    }

    return segments.filter(seg => seg.length >= 2);
  }

  function renderFullSeasonSingleTeamRoute(teamKey) {
    const [spStr, idStr] = teamKey.split('_');
    const sportId = Number(spStr);
    const teamId = Number(idStr);
    const sched = state.levelCache.get(cacheKey(state.season, sportId));
    if (!sched || state.activeDates.length === 0) {
      dom.fullRouteMeta.classList.add('hidden');
      return;
    }

    const teamInfo = sched.teams?.[teamId] || TEAM_BY_ID.get(teamId);
    const color = getTeamAccentColor(teamId, teamInfo?.parentOrgId);
    const stops = [];

    for (const d of state.activeDates) {
      const games = sched.gamesByDate?.[d] || [];
      for (const g of games) {
        if (!state.includeFullCalendar && !REGULAR_GAME_TYPES.has(g.gt)) continue;
        if (isPostponedOrCancelled(g) || isUnplacedGame(g)) continue;
        if (g.away.id !== teamId && g.home.id !== teamId) continue;

        const last = stops[stops.length - 1];
        if (!last || String(last.venueId) !== String(g.venue.id)) {
          stops.push({
            date: d,
            venueId: g.venue.id,
            lat: g.venue.lat,
            lng: g.venue.lng
          });
        }
        break;
      }
    }

    if (stops.length < 2) {
      dom.fullRouteMeta.textContent = 'Not enough games to trace route';
      dom.fullRouteMeta.classList.remove('hidden');
      return;
    }

    const casingColor = (state.theme === 'dark' || state.mapStyle === 'satellite') ? '#09090b' : '#ffffff';

    let totalMiles = 0;
    for (let k = 0; k < stops.length - 1; k++) {
      const a = stops[k];
      const b = stops[k + 1];
      totalMiles += haversineMiles(a.lat, a.lng, b.lat, b.lng);
      const isCompleted = b.date <= state.selectedDate;

      for (const seg of buildRouteLatLngs(a, b)) {
        L.polyline(
          seg,
          {
            color: casingColor,
            weight: isCompleted ? 5.2 : 3.4,
            opacity: isCompleted ? 0.78 : 0.45,
            dashArray: isCompleted ? null : '5 6',
            lineCap: 'round',
            interactive: false
          }
        ).addTo(view.travelLayer);

        L.polyline(
          seg,
          {
            color,
            weight: isCompleted ? 3.0 : 1.9,
            opacity: isCompleted ? 0.95 : 0.6,
            dashArray: isCompleted ? null : '5 6',
            lineCap: 'round',
            interactive: false
          }
        ).addTo(view.travelLayer);
      }
    }

    for (let k = 0; k < stops.length; k++) {
      const stop = stops[k];
      const isCompleted = stop.date <= state.selectedDate;
      L.circleMarker([stop.lat, stop.lng], {
        radius: isCompleted ? 4 : 3,
        color: casingColor,
        weight: 1.5,
        opacity: isCompleted ? 0.9 : 0.55,
        fillColor: color,
        fillOpacity: isCompleted ? 0.95 : 0.6,
        interactive: false
      }).addTo(view.travelLayer);
    }

    const trips = stops.length - 1;
    const metaText = `${trips} ${trips === 1 ? 'trip' : 'trips'} · ~${Math.round(totalMiles).toLocaleString()} mi`;
    dom.fullRouteMeta.textContent = metaText;
    dom.fullRouteMeta.classList.remove('hidden');
    if (dom.statusTracingText && teamInfo?.name) {
      dom.statusTracingText.textContent = `Tracing: ${teamInfo.name} · ${metaText}`;
    }
  }

  function renderTravelRoutes() {
    if (!view.travelLayer) return;
    view.travelLayer.clearLayers();

    if (state.fullSeasonRouteTeamKey) {
      if (!state.selectedDate || state.activeDates.length === 0) return;
      renderFullSeasonSingleTeamRoute(state.fullSeasonRouteTeamKey);
      return;
    }

    if (dom.fullRouteMeta) dom.fullRouteMeta.classList.add('hidden');
    if (!state.showTravelRoutes || !state.selectedDate || state.activeDates.length === 0) return;

    const endIdx = state.selectedDateIndex;
    const startIdx = Math.max(0, endIdx - 28);
    const schedules = getLoadedSchedulesForEnabledLevels();
    if (schedules.length === 0) return;

    // Collect chronological venue stops per active team up to selectedDate
    const teamTrails = new Map(); // `${sportId}_${teamId}` -> { color, stops: [{ lat, lng, venueId }] }

    for (let i = startIdx; i <= endIdx; i++) {
      const d = state.activeDates[i];
      for (const sched of schedules) {
        const games = sched.gamesByDate?.[d] || [];
        for (const g of games) {
          if (!state.includeFullCalendar && !REGULAR_GAME_TYPES.has(g.gt)) continue;
          if (isPostponedOrCancelled(g) || isUnplacedGame(g)) continue;

          for (const side of [g.away, g.home]) {
            if (!isTeamSelected(side.id, g.sp, side.parentOrgId)) continue;
            const key = `${g.sp}_${side.id}`;
            if (!teamTrails.has(key)) {
              teamTrails.set(key, {
                color: getTeamAccentColor(side.id, side.parentOrgId),
                stops: []
              });
            }
            const trail = teamTrails.get(key);
            const last = trail.stops[trail.stops.length - 1];
            // Record whenever the team travels to a different ballpark
            if (!last || String(last.venueId) !== String(g.venue.id)) {
              trail.stops.push({
                venueId: g.venue.id,
                lat: g.venue.lat,
                lng: g.venue.lng
              });
            }
          }
        }
      }
    }

    const activeTrailCount = Array.from(teamTrails.values()).filter(t => t.stops.length > 1).length;
    if (activeTrailCount === 0) return;

    // Keep paths subtle when many teams are shown, richer when focused on 1-8 teams
    const maxOpacity = activeTrailCount <= 4 ? 0.85 : (activeTrailCount <= 10 ? 0.58 : 0.32);
    const minOpacity = activeTrailCount <= 4 ? 0.25 : 0.12;
    const weight = activeTrailCount <= 6 ? 2.5 : 1.6;
    const casingColor = (state.theme === 'dark' || state.mapStyle === 'satellite') ? '#09090b' : '#ffffff';

    for (const trail of teamTrails.values()) {
      const recent = trail.stops.slice(-8); // Last 8 ballpark stops
      if (recent.length < 2) continue;

      const legCount = recent.length - 1;
      for (let k = 0; k < legCount; k++) {
        const a = recent[k];
        const b = recent[k + 1];
        const progress = (k + 1) / legCount; // 0..1 (newest leg = 1)
        const opacity = minOpacity + (maxOpacity - minOpacity) * progress;

        for (const seg of buildRouteLatLngs(a, b)) {
          if (activeTrailCount <= 8) {
            L.polyline(
              seg,
              {
                color: casingColor,
                weight: weight + 2,
                opacity: opacity * 0.7,
                dashArray: k === legCount - 1 ? null : '4 5',
                lineCap: 'round',
                interactive: false
              }
            ).addTo(view.travelLayer);
          }
          L.polyline(
            seg,
            {
              color: trail.color,
              weight,
              opacity,
              dashArray: k === legCount - 1 ? null : '4 5',
              lineCap: 'round',
              interactive: false
            }
          ).addTo(view.travelLayer);
        }

        // Faint breadcrumb dot at previous ballpark stops
        if (activeTrailCount <= 10) {
          L.circleMarker([a.lat, a.lng], {
            radius: 2.5,
            color: trail.color,
            weight: 1,
            opacity: opacity * 0.9,
            fillColor: trail.color,
            fillOpacity: opacity * 0.7,
            interactive: false
          }).addTo(view.travelLayer);
        }
      }
    }
  }

  function renderCurrentDate() {
    if (!state.selectedDate) {
      state.currentRenderedVenues = [];
      state.currentUnplacedGames = [];
      state.lastRenderPayload = [];
      if (state.viewMode === 'map') {
        renderTravelRoutes();
        renderMapMarkers([], { animate: false });
      }
      closeDetailDrawer();
      if (dom.gamesListDrawer && !dom.gamesListDrawer.classList.contains('hidden')) {
        renderGamesListContent();
      }
      if (state.viewMode === 'table') {
        renderScheduleTableView();
      } else if (state.viewMode === 'calendar') {
        renderCalendarView();
      }
      dom.selectedDateLabel.textContent = state.loadingLevels.size > 0
        ? 'Loading schedule'
        : `No ${state.season} games found`;
      dom.gamesCountLabel.textContent = '0 games';
      dom.btnPrevDay.disabled = true;
      dom.btnNextDay.disabled = true;
      dom.phaseBadge.className = 'phase-tag hidden';
      dom.specialDayTag.classList.add('hidden');
      if (state.loadingLevels.size === 0) {
        dom.statusEmptyText.textContent = `No games available for the selected league in ${state.season}`;
        dom.btnJumpNextGame.classList.add('hidden');
        dom.statusEmpty.classList.remove('hidden');
      } else {
        dom.statusEmpty.classList.add('hidden');
      }
      updateOutOfViewChips();
      return;
    }

    const ymd = state.selectedDate;
    const allDayGames = getVisibleGamesForDate(ymd);

    // Sync scrubber UI
    dom.dateSlider.value = String(state.selectedDateIndex);
    dom.datePicker.value = ymd;
    dom.selectedDateLabel.textContent = formatDisplayDate(ymd);
    dom.btnPrevDay.disabled = state.selectedDateIndex <= 0;
    dom.btnNextDay.disabled = state.selectedDateIndex >= state.activeDates.length - 1;

    // Phase & special-day label (hide generic "Regular season" and avoid duplicate labels like All-Star Game)
    const phase = detectDayPhase(ymd, allDayGames);
    const special = state.specialDatesMap.get(ymd);
    const phaseDuplicatesSpecial = Boolean(
      special && phase.label && special.label.toLowerCase().includes(phase.label.toLowerCase())
    );
    if (phase.label === 'Regular season' || phaseDuplicatesSpecial) {
      dom.phaseBadge.className = 'phase-tag hidden';
    } else {
      dom.phaseBadge.textContent = phase.label;
      dom.phaseBadge.className = `phase-tag ${phase.className}`.trim();
    }

    if (special) {
      dom.specialDayTag.textContent = special.label;
      dom.specialDayTag.classList.remove('hidden');
    } else {
      dom.specialDayTag.classList.add('hidden');
    }

    // Filter games
    const allUnfiltered =
      state.selectedOrgs.size === MLB_TEAMS.length &&
      state.milbOverrides.size === 0;

    const matchedGames = [];
    const displayEntries = [];

    for (const game of allDayGames) {
      if (isGameMatchingFilter(game)) {
        matchedGames.push(game);
        displayEntries.push({ game, dimmed: false });
      } else if (state.dimUnselected && !state.fullSeasonRouteTeamKey) {
        displayEntries.push({ game, dimmed: true });
      }
    }

    // Quiet mono count readout
    const totalCount = allDayGames.length;
    const matchedCount = matchedGames.length;
    const ppdCount = allDayGames.filter(isPostponedOrCancelled).length;
    const levelNote = state.enabledLevels.size > 2
      ? ` · ${state.enabledLevels.size} leagues`
      : (state.enabledLevels.size === 2
        ? ` · ${Array.from(state.enabledLevels).map(getLevelCode).join(', ')}`
        : '');

    let countText;
    if (totalCount === 0) {
      countText = '0 games';
    } else if (allUnfiltered) {
      countText = `${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
    } else {
      countText = `${matchedCount} of ${totalCount} ${totalCount === 1 ? 'game' : 'games'}`;
    }
    if (ppdCount > 0 && allUnfiltered) {
      countText += ` · ${ppdCount} PPD`;
    }
    dom.gamesCountLabel.textContent = countText + levelNote;

    // Empty / All-Star break banner
    if (totalCount === 0) {
      dom.statusEmptyText.textContent = phase.label === 'All-Star break'
        ? 'All-Star break — no games scheduled today'
        : 'No games scheduled on this date';
      dom.btnJumpNextGame.classList.remove('hidden');
      dom.statusEmpty.classList.remove('hidden');
    } else if (matchedCount === 0 && !state.dimUnselected) {
      const noSelection = state.selectedOrgs.size === 0 && !Array.from(state.milbOverrides.values()).some(Boolean);
      dom.statusEmptyText.textContent = noSelection
        ? 'No teams selected in filter'
        : 'No selected teams play on this date';
      dom.btnJumpNextGame.classList.toggle('hidden', noSelection);
      dom.statusEmpty.classList.remove('hidden');
    } else {
      dom.statusEmpty.classList.add('hidden');
    }

    // Assistive tech: slider reads a real date; count changes are announced politely (debounced)
    dom.dateSlider.setAttribute('aria-valuetext', formatDisplayDate(ymd));
    if (!state.isPlaying) announce(`${formatDisplayDate(ymd)}: ${countText}`);

    if (dom.statusTracing) {
      if (state.fullSeasonRouteTeamKey) {
        const [spStr, idStr] = state.fullSeasonRouteTeamKey.split('_');
        const sp = Number(spStr);
        const tid = Number(idStr);
        const sched = state.levelCache.get(cacheKey(state.season, sp));
        const teamName = sched?.teams?.[tid]?.name || TEAM_BY_ID.get(tid)?.name || `Team ${tid}`;
        if (dom.statusTracingText) dom.statusTracingText.textContent = `Tracing: ${teamName}`;
        dom.statusTracing.classList.remove('hidden');
      } else {
        dom.statusTracing.classList.add('hidden');
      }
    }

    // Update sidebar status tags & cumulative single-team progress
    updateSidebarDailyStatuses(allDayGames);
    updateFocusedTeamLegend();

    // Group games by venue (handles doubleheaders & shared venues)
    const venueGroups = new Map();
    const occupiedVenueIds = new Set();
    const activeTeamIdsToday = new Set();

    for (const g of allDayGames) {
      activeTeamIdsToday.add(teamKey(g.sp, g.away.id));
      activeTeamIdsToday.add(teamKey(g.sp, g.home.id));
    }

    const unplacedGames = [];
    for (const entry of displayEntries) {
      if (isUnplacedGame(entry.game)) {
        if (!entry.dimmed) unplacedGames.push(entry.game);
        continue;
      }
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

    state.currentUnplacedGames = unplacedGames;
    const unplacedCount = unplacedGames.length;
    if (unplacedCount > 0) {
      dom.gamesCountLabel.textContent += ` · ${unplacedCount} off-map`;
      dom.gamesCountLabel.title = `${unplacedCount} neutral-site ${unplacedCount === 1 ? 'game has' : 'games have'} no known location — see the games list or Table`;
    } else {
      dom.gamesCountLabel.removeAttribute('title');
    }

    // Build marker items for de-overlapping layout
    state.currentRenderedVenues = [];
    const markerSpecs = [];
    let activeDrawerGroup = null;

    // 1. Off-day teams at home parks (for all enabled levels)
    if (state.showOffDayTeams || state.fullSeasonRouteTeamKey) {
      const routeParts = state.fullSeasonRouteTeamKey
        ? state.fullSeasonRouteTeamKey.split('_').map(Number)
        : null;
      for (const sched of getLoadedSchedulesForEnabledLevels()) {
        if (routeParts && sched.sportId !== routeParts[0]) continue;
        const candidates = sched.sportId === 1
          ? MLB_TEAMS.map(t => ({
              id: t.id,
              name: t.name,
              abbr: t.abbr,
              sportId: 1,
              parentOrgId: t.id,
              parentOrgAbbr: t.abbr,
              color: t.color,
              venue: sched.homeVenues?.[t.id] || { id: `fallback-${t.id}`, ...t.venue }
            }))
          : Object.values(sched.teams || {}).map(t => ({
              id: t.id,
              name: t.name,
              abbr: t.abbr,
              sportId: sched.sportId,
              parentOrgId: t.parentOrgId,
              parentOrgAbbr: t.parentOrgAbbr,
              color: getTeamAccentColor(t.id, t.parentOrgId),
              venue: sched.homeVenues?.[t.id] || null
            }));

        for (const team of candidates) {
          if (routeParts && team.id !== routeParts[1]) continue;
          if (!team.venue) continue;
          if (!routeParts && !isTeamSelected(team.id, team.sportId, team.parentOrgId)) continue;
          if (activeTeamIdsToday.has(teamKey(team.sportId, team.id))) continue;
          if (occupiedVenueIds.has(String(team.venue.id))) continue;

          const offKey = `off-${team.sportId}-${team.id}`;
          const offGroup = {
            key: offKey,
            type: 'offday',
            team,
            venue: team.venue
          };

          if (state.activeVenueKey === offKey) activeDrawerGroup = offGroup;

          markerSpecs.push({
            kind: 'offday',
            group: offGroup,
            lat: team.venue.lat,
            lng: team.venue.lng,
            w: 38,
            h: 38
          });
        }
      }
    }

    // 2. Active Game Markers
    const showLevelTagOnMarkers = Array.from(state.enabledLevels).some(id => id !== 1);

    for (const grp of venueGroups.values()) {
      const games = grp.entries.map(e => e.game);
      games.sort((a, b) => (a.sp - b.sp) || (a.gnum - b.gnum) || a.dt.localeCompare(b.dt));
      const isMilb = games[0].sp !== 1;

      if (state.activeVenueKey === grp.key) activeDrawerGroup = grp;
      if (!grp.allDimmed) state.currentRenderedVenues.push(grp);

      markerSpecs.push({
        kind: 'game',
        group: grp,
        games,
        isMilb,
        showLevelTagOnMarkers,
        lat: grp.venue.lat,
        lng: grp.venue.lng,
        w: isMilb ? 56 : 68,
        h: isMilb ? 34 : 38
      });
    }

    state.lastRenderPayload = markerSpecs;
    const mapVisible = state.viewMode === 'map';
    if (mapVisible) {
      renderTravelRoutes();
      const shouldAnimate = !state.isScrubbing && !(state.isPlaying && state.playSpeed > 1);
      renderMapMarkers(markerSpecs, { animate: shouldAnimate });
    }

    if (state.activeVenueKey) {
      if (activeDrawerGroup) renderDetailDrawerContent(activeDrawerGroup);
      else closeDetailDrawer();
    }

    if (dom.gamesListDrawer && !dom.gamesListDrawer.classList.contains('hidden')) {
      renderGamesListContent();
    }
    if (state.viewMode === 'table') {
      renderScheduleTableView();
    } else if (state.viewMode === 'calendar') {
      renderCalendarView();
    }

    if (mapVisible) updateOutOfViewChips();
    scheduleUrlSync();
    savePrefs(state); // every filter change ends in a render, so this is the single persistence point
  }

  function getLeaderColor(spec, defaultColor) {
    if (spec.kind === 'game' && !spec.group.allDimmed && spec.games?.[0]) {
      const primary = spec.games[0];
      return getTeamAccentColor(primary.home.id, primary.home.parentOrgId);
    }
    return defaultColor;
  }

  function createLeaderForRecord(spec, pos, defaultColor) {
    if (!pos.showLeader) return { leaderLine: null, anchorDot: null };
    const color = getLeaderColor(spec, defaultColor);
    const dimmed = spec.kind === 'offday' || spec.group?.allDimmed;

    const leaderLine = L.polyline(
      [[spec.lat, spec.lng], [pos.lat, pos.lng]],
      {
        color,
        weight: dimmed ? 1 : 1.5,
        opacity: dimmed ? 0.35 : 0.72,
        interactive: false
      }
    ).addTo(view.leaderLayer);

    const anchorDot = L.circleMarker([spec.lat, spec.lng], {
      radius: dimmed ? 2.5 : 3.2,
      color,
      weight: 1.25,
      fillColor: state.theme === 'dark' ? '#09090b' : '#ffffff',
      fillOpacity: 0.95,
      interactive: false
    }).addTo(view.leaderLayer);

    return { leaderLine, anchorDot };
  }

  function repositionExistingMarkers() {
    if (!view.map || !view.leaderLayer || view.activeMarkerRecords.length === 0) return;
    const specs = view.activeMarkerRecords.map(r => r.spec);
    const positions = computeDeoverlappedPositions(specs);
    const defaultColor = state.theme === 'dark' ? '#71717a' : '#a1a1aa';

    view.activeMarkerRecords.forEach((record, idx) => {
      const pos = positions[idx] || { lat: record.spec.lat, lng: record.spec.lng, showLeader: false };
      record.marker.setLatLng([pos.lat, pos.lng]);

      if (pos.showLeader) {
        if (record.leaderLine && record.anchorDot) {
          const color = getLeaderColor(record.spec, defaultColor);
          record.leaderLine.setLatLngs([[record.spec.lat, record.spec.lng], [pos.lat, pos.lng]]);
          record.leaderLine.setStyle({ color });
          record.anchorDot.setStyle({
            color,
            fillColor: state.theme === 'dark' ? '#09090b' : '#ffffff'
          });
        } else {
          const created = createLeaderForRecord(record.spec, pos, defaultColor);
          record.leaderLine = created.leaderLine;
          record.anchorDot = created.anchorDot;
        }
      } else {
        if (record.leaderLine) {
          view.leaderLayer.removeLayer(record.leaderLine);
          record.leaderLine = null;
        }
        if (record.anchorDot) {
          view.leaderLayer.removeLayer(record.anchorDot);
          record.anchorDot = null;
        }
      }
    });
  }

  function wireMarkerInteractions(marker, group, ariaLabel) {
    marker._group = group;
    marker.on('click', e => {
      L.DomEvent.stopPropagation(e);
      openDetailDrawer(marker._group);
    });

    marker.addTo(view.markerLayer);
    const el = marker.getElement();
    if (!el) return;
    el.setAttribute('aria-label', ariaLabel);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        openDetailDrawer(marker._group);
      }
    });
  }

  function computeSpecSignature(spec) {
    if (spec.kind === 'offday') {
      const isSelected = state.activeVenueKey === spec.group.key;
      return `off|${spec.group.team.id}|${isSelected}|${isMyTeam(spec.group.team.sportId, spec.group.team.id)}`;
    }
    const { group: grp, games, isMilb, showLevelTagOnMarkers } = spec;
    const isSelected = state.activeVenueKey === grp.key;
    const gameSig = games
      .map(g => `${g.pk}:${g.sc}:${g.abs}:${g.away.score ?? ''}-${g.home.score ?? ''}`)
      .join(',');
    return `game|${isMilb}|${grp.allDimmed}|${isSelected}|${showLevelTagOnMarkers}|${groupHasMyTeam(games)}|${gameSig}`;
  }

  function renderMapMarkers(markerSpecs, { animate = true } = {}) {
    if (!view.map || !view.markerLayer || !view.leaderLayer) return;

    if (view.haloLayer) view.haloLayer.clearLayers();
    view.leaderLayer.clearLayers();

    if (!markerSpecs || markerSpecs.length === 0) {
      view.markerLayer.clearLayers();
      view.activeMarkerRecords = [];
      return;
    }

    const prevByKey = new Map(view.activeMarkerRecords.map(r => [r.spec.group.key, r]));
    const nextKeys = new Set(markerSpecs.map(s => s.group.key));

    // Remove markers that are no longer present
    for (const [k, rec] of prevByKey.entries()) {
      if (!nextKeys.has(k)) {
        view.markerLayer.removeLayer(rec.marker);
        prevByKey.delete(k);
      }
    }

    view.activeMarkerRecords = [];

    const positions = computeDeoverlappedPositions(markerSpecs);
    const lineColor = state.theme === 'dark' ? '#71717a' : '#a1a1aa';

    // Compute longitude bounds for a subtle west-to-east bounce stagger
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const s of markerSpecs) {
      if (s.lng < minLng) minLng = s.lng;
      if (s.lng > maxLng) maxLng = s.lng;
    }
    const lngSpan = Math.max(1, maxLng - minLng);

    markerSpecs.forEach((spec, idx) => {
      const pos = positions[idx] || { lat: spec.lat, lng: spec.lng, showLeader: false };
      const enterDelayMs = animate
        ? Math.round(((spec.lng - minLng) / lngSpan) * 110)
        : 0;

      const leaderRefs = createLeaderForRecord(spec, pos, lineColor);
      const sig = computeSpecSignature(spec);
      const existing = prevByKey.get(spec.group.key);

      if (spec.kind === 'offday') {
        const offGroup = spec.group;
        const team = offGroup.team;
        const isSelected = state.activeVenueKey === offGroup.key;
        const zOffset = isSelected ? 500 : -200;

        if (existing && existing.sig === sig) {
          existing.marker._group = offGroup;
          existing.marker.setLatLng([pos.lat, pos.lng]);
          existing.marker.setZIndexOffset(zOffset);
          view.activeMarkerRecords.push({
            spec,
            sig,
            marker: existing.marker,
            leaderLine: leaderRefs.leaderLine,
            anchorDot: leaderRefs.anchorDot
          });
          return;
        }
        if (existing) view.markerLayer.removeLayer(existing.marker);

        const enterCls = animate ? 'is-entering' : '';

        const iconHtml = html`
          <div class="mlb-offday-marker ${isSelected ? 'is-selected' : ''} ${isMyTeam(team.sportId, team.id) ? 'is-my-team' : ''} ${enterCls}" style="--enter-delay: ${enterDelayMs}ms" data-venue-key="${offGroup.key}">
            <div class="offday-logo-disc">
              ${buildLogoImgHtml(team.id, team.abbr, 'marker-logo-img', { sportId: team.sportId })}
            </div>
            <span class="offday-tag">${team.sportId === 1 ? 'OFF' : `${getLevelCode(team.sportId)} OFF`}</span>
          </div>
        `;

        const marker = L.marker([pos.lat, pos.lng], {
          icon: L.divIcon({
            className: 'mlb-div-icon',
            html: iconHtml.value,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          }),
          zIndexOffset: zOffset
        });

        marker.bindTooltip(
          html`<div class="mlb-tooltip-title">${team.name} · Off day</div>
           <div class="mlb-tooltip-sub">${formatVenueCityLine(team.venue)}</div>`.value,
          { direction: 'top', offset: [0, -38], className: 'mlb-tooltip' }
        );

        wireMarkerInteractions(
          marker,
          offGroup,
          `${team.name}, off day, ${formatVenueCityLine(team.venue)}`
        );
        view.activeMarkerRecords.push({
          spec,
          sig,
          marker,
          leaderLine: leaderRefs.leaderLine,
          anchorDot: leaderRefs.anchorDot
        });
        return;
      }

      // Game marker
      const { group: grp, games, isMilb, showLevelTagOnMarkers } = spec;
      const primary = games[0];
      const isDoubleheader = games.length > 1;
      const allPostponed = games.every(isPostponedOrCancelled);
      const anyLive = games.some(isLiveGame);
      const isSelected = state.activeVenueKey === grp.key;

      const homeMeta = state.levelCache.get(cacheKey(state.season, primary.sp))?.teams?.[primary.home.id];
      const homeColor = getTeamAccentColor(primary.home.id, primary.home.parentOrgId, homeMeta?.color);
      const baseZ = isMilb ? 100 : 250;
      const zOffset = isSelected ? 1000 : (grp.allDimmed ? 10 : (groupHasMyTeam(games) ? 800 : (anyLive ? baseZ + 200 : baseZ)));

      // Subtle stadium ground halo on the field at the ballpark coordinates
      if (view.haloLayer && !grp.allDimmed) {
        L.circleMarker([grp.venue.lat, grp.venue.lng], {
          radius: isMilb ? 7 : 10,
          color: anyLive ? '#22c55e' : homeColor,
          weight: anyLive ? 1.5 : 1,
          opacity: anyLive ? 0.65 : 0.3,
          fillColor: anyLive ? '#22c55e' : homeColor,
          fillOpacity: anyLive ? 0.16 : 0.08,
          interactive: false
        }).addTo(view.haloLayer);
      }

      if (existing && existing.sig === sig) {
        existing.marker._group = grp;
        existing.marker.setLatLng([pos.lat, pos.lng]);
        existing.marker.setZIndexOffset(zOffset);
        view.activeMarkerRecords.push({
          spec,
          sig,
          marker: existing.marker,
          leaderLine: leaderRefs.leaderLine,
          anchorDot: leaderRefs.anchorDot
        });
        return;
      }
      if (existing) view.markerLayer.removeLayer(existing.marker);

      const classes = ['mlb-marker'];
      if (isMilb) classes.push('is-milb');
      if (grp.allDimmed) classes.push('is-dimmed');
      if (allPostponed) classes.push('is-postponed');
      if (isSelected) classes.push('is-selected');
      if (groupHasMyTeam(games)) classes.push('is-my-team');
      if (animate) classes.push('is-entering');

      const badgeHtml = [];
      if (isDoubleheader && allPostponed) {
        badgeHtml.push(html`<span class="marker-badge marker-badge-ppd" title="Postponed (${games.length} games)">${games.length}x PPD</span>`);
      } else if (isDoubleheader) {
        badgeHtml.push(html`<span class="marker-badge marker-badge-dh" title="Doubleheader (${games.length} games)">${games.length}x</span>`);
      } else if (allPostponed) {
        badgeHtml.push(html`<span class="marker-badge marker-badge-ppd" title="Postponed">PPD</span>`);
      }
      if (showLevelTagOnMarkers && isMilb) {
        badgeHtml.push(html`<span class="marker-badge marker-badge-level">${getLevelCode(primary.sp)}</span>`);
      }
      if (anyLive) {
        badgeHtml.push(html`<span class="marker-live-dot" title="Game in progress"></span>`);
      }

      const iconHtml = html`
        <div class="${classes.join(' ')}" style="--home-color: ${homeColor}; --enter-delay: ${enterDelayMs}ms" data-venue-key="${grp.key}">
          <span class="marker-logo-disc">
            ${buildLogoImgHtml(primary.away.id, primary.away.abbr, 'marker-logo-img', { sportId: primary.sp })}
          </span>
          <span class="marker-at">@</span>
          <span class="marker-logo-disc">
            ${buildLogoImgHtml(primary.home.id, primary.home.abbr, 'marker-logo-img', { sportId: primary.sp })}
          </span>
          ${badgeHtml}
        </div>
      `;

      const marker = L.marker([pos.lat, pos.lng], {
        icon: L.divIcon({
          className: 'mlb-div-icon',
          html: iconHtml.value,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        }),
        zIndexOffset: zOffset
      });

      const tooltipLines = games.map(g => {
        const prefix = showLevelTagOnMarkers ? `[${getLevelCode(g.sp)}] ` : '';
        const scorePart = (isFinalGame(g) || isLiveGame(g)) && g.away.score !== null && g.home.score !== null
          ? `${g.away.abbr} ${g.away.score}-${g.home.score} ${g.home.abbr}`
          : `${g.away.abbr} @ ${g.home.abbr}`;
        const statusPart = isPostponedOrCancelled(g)
          ? g.dst
          : isFinalGame(g)
            ? 'Final'
            : isLiveGame(g)
              ? 'Live'
              : formatLocalFirstPitch(g);
        return html`<div class="mlb-tooltip-title">${prefix + scorePart} · ${statusPart}</div>`;
      });

      marker.bindTooltip(
        html`${tooltipLines}<div class="mlb-tooltip-sub">${formatVenueCityLine(grp.venue)}</div>`.value,
        { direction: 'top', offset: [0, -38], className: 'mlb-tooltip' }
      );

      wireMarkerInteractions(
        marker,
        grp,
        `${primary.away.name} at ${primary.home.name}${games.length > 1 ? `, ${games.length} games` : ''}, ${formatVenueCityLine(grp.venue)}`
      );
      view.activeMarkerRecords.push({
        spec,
        sig,
        marker,
        leaderLine: leaderRefs.leaderLine,
        anchorDot: leaderRefs.anchorDot
      });
    });
  }

  function updateOutOfViewChips() {
    if (!view.map || state.currentRenderedVenues.length === 0) {
      dom.outOfViewBar.classList.add('hidden');
      clearHtml(dom.outOfViewBar);
      return;
    }

    const bounds = view.map.getBounds();
    const remoteOffscreen = state.currentRenderedVenues.filter(grp => {
      const primary = grp.entries?.[0]?.game;
      if (!primary || primary.sp !== 1) return false;
      const { lat, lng } = grp.venue;
      return isRemoteInternationalCoords(lat, lng) && !bounds.contains([lat, lng]);
    });

    if (remoteOffscreen.length === 0) {
      dom.outOfViewBar.classList.add('hidden');
      clearHtml(dom.outOfViewBar);
      return;
    }

    const pinSvg = raw(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`);

    setHtml(dom.outOfViewBar, html`${remoteOffscreen.map(grp => {
      const g = grp.entries[0].game;
      const city = grp.venue.city || grp.venue.name;
      return html`
        <button type="button" class="out-of-view-chip" data-lat="${grp.venue.lat}" data-lng="${grp.venue.lng}" data-key="${grp.key}">
          ${pinSvg}
          <span>${g.away.abbr} @ ${g.home.abbr} in ${city}</span>
        </button>
      `;
    })}`);

    dom.outOfViewBar.classList.remove('hidden');

    dom.outOfViewBar.querySelectorAll('.out-of-view-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const lat = Number(btn.dataset.lat);
        const lng = Number(btn.dataset.lng);
        const key = btn.dataset.key;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          view.map.setView([lat, lng], 6, { animate: false });
        } else {
          view.map.flyTo([lat, lng], 6, { duration: 0.8 });
        }
        const found = state.currentRenderedVenues.find(v => v.key === key);
        if (found) openDetailDrawer(found);
      });
    });
  }
  // --- src/api.js ---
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

  function cacheKey(season, sportId) {
    return `${season}_${sportId}`;
  }

  // Bump when the normalized game/venue shape changes so old caches are re-fetched.
  const SCHEDULE_CACHE_VERSION = 4; // v4: venue.tz (ballpark time zone)
  const STORE_PREFIX = 'sched_';
  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  // Current season in progress: patch a small date window often, re-pull the full season daily.
  const PATCH_TTL_MS = 15 * MINUTE;
  const PATCH_WINDOW_BEFORE_DAYS = 1;
  const PATCH_WINDOW_AFTER_DAYS = 10;

  function addDaysYMD(ymd, delta) {
    const d = parseYMD(ymd);
    d.setDate(d.getDate() + delta);
    return formatYMD(d);
  }

  /** True while today falls within (or just after) the cached season's game dates. */
  function isSeasonInProgress(sched, today = getTodayYMD()) {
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
  function getCacheTTLMs(season, sched = null) {
    const currentYear = new Date().getFullYear();
    if (season < currentYear) return 7 * DAY;
    if (season === currentYear) return sched && !isSeasonInProgress(sched) ? 2 * DAY : DAY;
    return 12 * HOUR;
  }

  /** Does this cached season need its near-term window re-fetched before use? */
  function needsWindowPatch(sched, now = Date.now()) {
    if (!sched || !isSeasonInProgress(sched)) return false;
    return now - (sched.patchedAt || sched.fetchedAt || 0) > PATCH_TTL_MS;
  }

  async function readCachedSchedule(season, sportId, { allowStale = false } = {}) {
    try {
      const entry = await storeGet(STORE_PREFIX + cacheKey(season, sportId));
      if (!entry || entry.v !== SCHEDULE_CACHE_VERSION || !entry.gamesByDate) return null;
      if (!allowStale && Date.now() - (entry.fetchedAt || 0) > getCacheTTLMs(season, entry)) return null;
      return entry;
    } catch {
      return null;
    }
  }

  async function writeCachedSchedule(season, sportId, normalized) {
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
  function purgeLegacyLocalStorageCache() {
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

  function resolveCoordinates(apiVenue, homeTeamId, sportId, extraVenueCoords) {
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

  async function fetchMissingVenueCoords(venueIds) {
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

  async function normalizeSchedulePayload(season, sportId, rawJson) {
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

  function getCachedGameDetail(pk) {
    return gameDetailCache.get(pk)?.data || null;
  }

  async function fetchGameDetails(gamePks) {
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
  async function fetchJsonWithRetry(url, { retries = FETCH_RETRIES, timeoutMs = FETCH_TIMEOUT_MS, baseDelayMs = 600 } = {}) {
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
  function spliceScheduleRange(base, fresh, startYMD, endYMD) {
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

  async function fetchLevelSchedule(season, sportId, { forceRefresh = false } = {}) {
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
  async function refreshScheduleDate(season, sportId, ymd) {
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

  function shouldLiveRefresh() {
    if (state.isPlaying || !state.selectedDate) return false;
    if (state.selectedDate !== getTodayYMD()) return false;
    const games = getVisibleGamesForDate(state.selectedDate);
    if (games.length === 0) return false;
    // Nothing left to change once every game is final or off
    return games.some(g => !isFinalGame(g) && !isPostponedOrCancelled(g)) || games.some(isLiveGame);
  }

  async function liveRefreshTick({ force = false } = {}) {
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

  function startLiveRefresh() {
    stopLiveRefresh();
    timerId = setInterval(() => liveRefreshTick(), LIVE_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('online', onOnline);
  }

  function stopLiveRefresh() {
    clearInterval(timerId);
    timerId = null;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('online', onOnline);
  }
  // --- src/myteam.js ---
  // --------------------------------------------------------------------------
  // My Team: one starred team (any league) remembered across visits.
  // Header chip jumps to its next game; its pins get an accent ring.
  // --------------------------------------------------------------------------
  const STAR_ICON_SVG = raw(
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 15 8.8 21.8 9.6 16.8 14.3 18.1 21 12 17.7 5.9 21 7.2 14.3 2.2 9.6 9 8.8"/></svg>`
  );

  function parseTeamKey(key) {
    if (!key || typeof key !== 'string' || !/^\d+_\d+$/.test(key)) return null;
    const [sp, id] = key.split('_').map(Number);
    return { sportId: sp, teamId: id };
  }

  function isMyTeam(sportId, teamId) {
    return state.myTeamKey === `${sportId}_${teamId}`;
  }

  function gameInvolvesMyTeam(g) {
    const t = parseTeamKey(state.myTeamKey);
    return Boolean(t) && g.sp === t.sportId && (g.home.id === t.teamId || g.away.id === t.teamId);
  }

  /**
   * Pure: first date >= fromYMD on which the team plays (skipping postponed games), or null.
   * Falls back to the team's last game if the season is over.
   * @param {Record<string, any[]>} gamesByDate
   */
  function findTeamGameDate(gamesByDate, teamId, fromYMD, { includeAllTypes = false } = {}) {
    const dates = Object.keys(gamesByDate || {}).sort();
    const plays = d => (gamesByDate[d] || []).some(g =>
      (g.home.id === teamId || g.away.id === teamId) &&
      !isPostponedOrCancelled(g) &&
      (includeAllTypes || REGULAR_GAME_TYPES.has(g.gt))
    );
    const next = dates.find(d => d >= fromYMD && plays(d));
    if (next) return next;
    for (let i = dates.length - 1; i >= 0; i--) if (plays(dates[i])) return dates[i];
    return null;
  }

  function getMyTeamInfo() {
    const t = parseTeamKey(state.myTeamKey);
    if (!t) return null;
    const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
    const meta = sched?.teams?.[t.teamId] || (t.sportId === 1 ? TEAM_BY_ID.get(t.teamId) : null);
    return {
      ...t,
      name: meta?.name || 'My team',
      abbr: meta?.abbr || '★',
      logo: meta?.logo || ''
    };
  }

  /** Default date for a starred team: today if they play, else their next game (else last game). */
  function getMyTeamDefaultDate() {
    const t = parseTeamKey(state.myTeamKey);
    if (!t || !state.enabledLevels.has(t.sportId)) return null;
    const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
    if (!sched) return null;
    const d = findTeamGameDate(sched.gamesByDate, t.teamId, getTodayYMD(), { includeAllTypes: state.includeFullCalendar });
    return d && state.activeDates.includes(d) ? d : null;
  }

  function addDay(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, m - 1, d + 1, 12);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  let deps = null;
  /** Late-bound UI hooks (avoids import cycles with markers/scrubber/detail). */
  function initMyTeam(hooks) {
    deps = hooks;
    dom.myTeamChip?.addEventListener('click', jumpToMyTeam);
    renderMyTeamChip();
  }

  async function setMyTeam(key) {
    const next = state.myTeamKey === key ? '' : key;
    state.myTeamKey = next;
    savePrefs(state, { immediate: true });
    const t = parseTeamKey(next);
    if (t && !state.enabledLevels.has(t.sportId)) {
      await toggleLevel(t.sportId, true); // starring a club turns its league on
    }
    renderMyTeamChip();
    syncStarButtons();
    deps?.rerender?.();
    if (next) {
      const info = getMyTeamInfo();
      showToast(`${info?.name || 'Team'} is your team — tap the ★ chip to jump to their next game`, 3200);
    }
  }

  function syncStarButtons(root = document) {
    root.querySelectorAll('[data-star-key]').forEach(btn => {
      const on = btn.dataset.starKey === state.myTeamKey;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      const label = btn.dataset.starName || 'team';
      btn.setAttribute('aria-label', on ? `Unstar ${label} (my team)` : `Star ${label} as my team`);
      btn.title = on ? 'My team — click to unstar' : 'Star as my team';
    });
  }

  /** Delegated click handling for every star button (sidebar rows, drawer). */
  function bindStarButtons(container) {
    container.querySelectorAll('[data-star-key]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation(); // star sits inside a <label>; don't toggle the checkbox
        setMyTeam(btn.dataset.starKey);
      });
    });
    syncStarButtons(container);
  }

  function renderMyTeamChip() {
    if (!dom.myTeamChip) return;
    const info = getMyTeamInfo();
    if (!info) {
      dom.myTeamChip.classList.add('hidden');
      return;
    }
    const logoHtml = deps?.logoHtml ? deps.logoHtml(info) : '';
    setHtml(dom.myTeamChip, html`
      <span class="my-team-star">${STAR_ICON_SVG}</span>
      <span class="team-mini-logo-wrap">${logoHtml}</span>
      <span class="my-team-abbr">${info.abbr}</span>
      ${info.sportId !== 1 ? html`<span class="detail-badge badge-level">${getLevelCode(info.sportId)}</span>` : ''}
    `);
    dom.myTeamChip.setAttribute('aria-label', `Jump to ${info.name}'s next game`);
    dom.myTeamChip.dataset.tooltip = `${info.name}: jump to next game`;
    dom.myTeamChip.classList.remove('hidden');
  }

  /** Header chip: go to the team's next game day, center on that ballpark and open its drawer. */
  async function jumpToMyTeam() {
    const t = parseTeamKey(state.myTeamKey);
    if (!t || !deps) return;
    if (!state.enabledLevels.has(t.sportId)) await toggleLevel(t.sportId, true);
    const sched = state.levelCache.get(cacheKey(state.season, t.sportId));
    if (!sched) return;

    // First tap: today (or the viewed day, if later). Tapping again while already looking at
    // your team's game steps forward to the following game; after the last game it wraps to the next.
    const today = getTodayYMD();
    const viewed = state.selectedDate || today;
    const onTeamGameNow = (sched.gamesByDate[viewed] || []).some(g =>
      (g.home.id === t.teamId || g.away.id === t.teamId) && !isPostponedOrCancelled(g)
    );
    let from = viewed > today ? viewed : today;
    if (onTeamGameNow && viewed >= today && state.activeVenueKey) from = addDay(viewed);
    let target = findTeamGameDate(sched.gamesByDate, t.teamId, from, { includeAllTypes: state.includeFullCalendar });
    if (target && target < from) {
      // Past the last game: wrap around to the team's next game from today
      target = findTeamGameDate(sched.gamesByDate, t.teamId, today, { includeAllTypes: state.includeFullCalendar });
    }
    if (!target) {
      showToast(`No ${state.season} games found for ${getMyTeamInfo()?.name || 'your team'}`);
      return;
    }
    if (state.viewMode !== 'map') deps.setViewMode('map');
    if (target !== state.selectedDate) deps.setDateByYMD(target);

    const grp = state.currentRenderedVenues.find(v =>
      v.type === 'game' && v.entries.some(e => !e.dimmed && gameInvolvesMyTeam(e.game))
    );
    if (grp) {
      deps.openDetailDrawer(grp);
    } else {
      const g = (sched.gamesByDate[target] || []).find(x => x.home.id === t.teamId || x.away.id === t.teamId);
      if (g && isUnplacedGame(g)) {
        showToast(`${getMyTeamInfo()?.name}: ${g.venue.name} (neutral site, location unknown)`, 3600);
      } else if (g && view.map && Number.isFinite(g.venue?.lat) && Number.isFinite(g.venue?.lng)) {
        // Team is filtered out today: still show where they play
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const targetZoom = Math.max(view.map.getZoom(), 6);
        if (reduced) view.map.setView([g.venue.lat, g.venue.lng], targetZoom, { animate: false });
        else view.map.flyTo([g.venue.lat, g.venue.lng], targetZoom, { duration: 0.6 });
        showToast('Your team is hidden by the current filters', 2800);
      }
    }
  }

  /** For marker rendering: does this venue group include the starred team? */
  function groupHasMyTeam(games) {
    return Boolean(state.myTeamKey) && games.some(gameInvolvesMyTeam);
  }
  // --- src/main.js ---
  // --------------------------------------------------------------------------
  // 13. Bootstrap
  // --------------------------------------------------------------------------
  function cacheDomReferences() {
    dom.seasonSelect = document.getElementById('season-select');
    dom.toggleFullCalendar = document.getElementById('toggle-full-calendar');
    dom.btnSidebarToggle = document.getElementById('btn-sidebar-toggle');
    dom.btnSidebarClose = document.getElementById('btn-sidebar-close');
    dom.filterCountBadge = document.getElementById('filter-count-badge');
    dom.selectMapStyle = document.getElementById('select-map-style');
    dom.btnMoreMenu = document.getElementById('btn-more-menu');
    dom.navMoreMenu = document.getElementById('nav-more-menu');
    dom.navMoreWrap = document.getElementById('nav-more-wrap');
    dom.btnResetView = document.getElementById('btn-reset-view');
    dom.btnRefreshData = document.getElementById('btn-refresh-data');
    dom.btnShareView = document.getElementById('btn-share-view');
    dom.btnThemeToggle = document.getElementById('btn-theme-toggle');
    dom.myTeamChip = document.getElementById('btn-my-team');

    dom.mainTabTeams = document.getElementById('main-tab-teams');
    dom.mainTabAppearance = document.getElementById('main-tab-appearance');
    dom.mainTabMore = document.getElementById('main-tab-more');
    dom.panelTeams = document.getElementById('sidebar-panel-teams');
    dom.panelAppearance = document.getElementById('sidebar-panel-appearance');
    dom.panelMore = document.getElementById('sidebar-panel-more');
    dom.tabOrgsBtn = document.getElementById('tab-orgs-btn');
    dom.tabMilbBtn = document.getElementById('tab-milb-btn');
    dom.teamSearchInput = document.getElementById('team-search-input');
    dom.btnClearSearch = document.getElementById('btn-clear-search');
    dom.orgQuickActions = document.getElementById('org-quick-actions');
    dom.milbQuickActions = document.getElementById('milb-quick-actions');
    dom.btnMilbSelectAll = document.getElementById('btn-milb-select-all');
    dom.btnMilbClearAll = document.getElementById('btn-milb-clear-all');
    dom.btnMilbToggleCollapse = document.getElementById('btn-milb-toggle-collapse');

    dom.statusLoading = document.getElementById('status-loading');
    dom.statusLoadingText = document.getElementById('status-loading-text');
    dom.statusError = document.getElementById('status-error');
    dom.statusErrorText = document.getElementById('status-error-text');
    dom.btnRetryFetch = document.getElementById('btn-retry-fetch');
    dom.statusEmpty = document.getElementById('status-empty');
    dom.statusEmptyText = document.getElementById('status-empty-text');
    dom.btnJumpNextGame = document.getElementById('btn-jump-next-game');
    dom.statusTracing = document.getElementById('status-tracing');
    dom.statusTracingText = document.getElementById('status-tracing-text');
    dom.btnClearTracing = document.getElementById('btn-clear-tracing');
    dom.statusToast = document.getElementById('status-toast');
    dom.statusToastText = document.getElementById('status-toast-text');
    dom.outOfViewBar = document.getElementById('out-of-view-bar');

    dom.sidebarBackdrop = document.getElementById('sidebar-backdrop');
    dom.teamSidebar = document.getElementById('team-sidebar');
    dom.sidebarSelectionSummary = document.getElementById('sidebar-selection-summary');
    dom.sidebarDivisions = document.getElementById('sidebar-divisions');
    dom.sidebarMilbList = document.getElementById('sidebar-milb-list');
    dom.btnSelectAll = document.getElementById('btn-select-all');
    dom.btnClearAll = document.getElementById('btn-clear-all');
    dom.btnToggleAL = document.getElementById('btn-toggle-al');
    dom.btnToggleNL = document.getElementById('btn-toggle-nl');
    dom.toggleTravelRoutes = document.getElementById('toggle-travel-routes');
    dom.selectFullSeasonRoute = document.getElementById('select-full-season-route');
    dom.fullRouteMeta = document.getElementById('full-route-meta');
    dom.toggleOffDayTeams = document.getElementById('toggle-off-day-teams');
    dom.toggleDimUnselected = document.getElementById('toggle-dim-unselected');

    dom.detailDrawer = document.getElementById('detail-drawer');
    dom.detailBadges = document.getElementById('detail-badges');
    dom.detailVenueName = document.getElementById('detail-venue-name');
    dom.detailVenueLocation = document.getElementById('detail-venue-location');
    dom.detailBody = document.getElementById('detail-body');
    dom.btnDetailClose = document.getElementById('btn-detail-close');

    dom.btnGamesList = document.getElementById('btn-games-list');
    dom.gamesListDrawer = document.getElementById('games-list-drawer');
    dom.gamesListTitle = document.getElementById('games-list-title');
    dom.gamesListSub = document.getElementById('games-list-sub');
    dom.gamesListBody = document.getElementById('games-list-body');
    dom.btnGamesListClose = document.getElementById('btn-games-list-close');
    dom.btnGamesOpenMap = document.getElementById('btn-games-open-map');

    dom.scheduleTableView = document.getElementById('schedule-table-view');
    dom.scheduleTableSummary = document.getElementById('schedule-table-summary');
    dom.scheduleTableBody = document.getElementById('schedule-table-body');
    dom.tableSearchInput = document.getElementById('table-search-input');
    dom.btnClearTableSearch = document.getElementById('btn-clear-table-search');
    dom.btnTableToggleCollapse = document.getElementById('btn-table-toggle-collapse');

    dom.scheduleCalendarView = document.getElementById('schedule-calendar-view');
    dom.calendarMonthTitle = document.getElementById('calendar-month-title');
    dom.calendarSummary = document.getElementById('calendar-summary');
    dom.calendarMonthPills = document.getElementById('calendar-month-pills');
    dom.calendarGrid = document.getElementById('calendar-grid');
    dom.btnCalPrev = document.getElementById('btn-cal-prev');
    dom.btnCalNext = document.getElementById('btn-cal-next');
    dom.calendarFilterTip = document.getElementById('calendar-filter-tip');
    dom.btnCalOpenFilters = document.getElementById('btn-cal-open-filters');

    dom.phaseBadge = document.getElementById('phase-badge');
    dom.specialDayTag = document.getElementById('special-day-tag');
    dom.timelineLegend = document.getElementById('timeline-legend');
    dom.legendSwatchHome = document.getElementById('legend-swatch-home');
    dom.legendSwatchAway = document.getElementById('legend-swatch-away');
    dom.legendHomeCount = document.getElementById('legend-home-count');
    dom.legendAwayCount = document.getElementById('legend-away-count');
    dom.legendGameProgress = document.getElementById('legend-game-progress');
    dom.selectedDateLabel = document.getElementById('selected-date-label');
    dom.gamesCountLabel = document.getElementById('games-count-label');
    dom.rangeStartLabel = document.getElementById('range-start-label');
    dom.rangeEndLabel = document.getElementById('range-end-label');
    dom.scrubberTicks = document.getElementById('scrubber-ticks');
    dom.scrubberHistogram = document.getElementById('scrubber-histogram');
    dom.dateSlider = document.getElementById('date-slider');
    dom.datePicker = document.getElementById('date-picker');
    dom.btnPrevDay = document.getElementById('btn-prev-day');
    dom.btnNextDay = document.getElementById('btn-next-day');
    dom.btnPlayPause = document.getElementById('btn-play-pause');
    dom.playIcon = dom.btnPlayPause.querySelector('.icon-play');
    dom.pauseIcon = dom.btnPlayPause.querySelector('.icon-pause');
    dom.playPauseLabel = document.getElementById('play-pause-label');
    dom.btnSpeedCycle = document.getElementById('btn-speed-cycle');
    dom.statusStale = document.getElementById('status-stale');
    dom.btnRetryStale = document.getElementById('btn-retry-stale');
    dom.srAnnouncer = document.getElementById('sr-announcer');
    dom.btnShortcuts = document.getElementById('btn-shortcuts');
    dom.welcomeDialog = document.getElementById('welcome-dialog');
    dom.btnHelpGuide = document.getElementById('btn-help-guide');
    dom.welcomeTabGuide = document.getElementById('welcome-tab-guide');
    dom.welcomeTabShortcuts = document.getElementById('welcome-tab-shortcuts');
    dom.welcomePanelGuide = document.getElementById('welcome-panel-guide');
    dom.welcomePanelShortcuts = document.getElementById('welcome-panel-shortcuts');
    dom.welcomeShortcutsList = document.getElementById('welcome-shortcuts-list');
    dom.detailGrab = document.getElementById('detail-grab');
  }

  /** Swap broken team-logo images for their text fallback (replaces inline onerror handlers). */
  function installLogoFallback() {
    document.addEventListener('error', e => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-team-logo')) return;
      img.style.display = 'none';
      const fallback = img.nextElementSibling;
      if (fallback) fallback.style.display = 'inline';
    }, true); // error events don't bubble — capture instead
  }

  function renderShortcutsList() {
    const markup = html`${SHORTCUTS.map(s => html`<div><dt><kbd>${s.keys}</kbd></dt><dd>${s.label}</dd></div>`)}`;
    if (dom.welcomeShortcutsList) setHtml(dom.welcomeShortcutsList, markup);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
        // Offline support is a progressive enhancement
      });
    });
  }

  function init() {
    cacheDomReferences();
    purgeLegacyLocalStorageCache();
    applyPrefsToState(state, loadPrefs()); // saved leagues/teams/toggles; URL date still wins below
    const fromUrl = applyUrlState();
    installLogoFallback();
    populateSeasonSelect();
    populateFullSeasonRouteSelect();
    buildOrgSidebarList();
    rebuildMilbSidebarList();
    syncLevelControlsUI();
    syncDayNightUI();
    syncToggleUI();
    initMap();
    bindEvents();
    bindKeyboardShortcuts();
    bindDrawerSwipe();
    bindSidebarResize();
    initMyTeam({
      rerender: renderCurrentDate,
      setDateByYMD,
      setViewMode,
      openDetailDrawer,
      logoHtml: t => buildLogoImgHtml(t.teamId, t.abbr, 'team-mini-logo', { sportId: t.sportId, logo: t.logo })
    });
    initFloatingTooltips();
    renderShortcutsList();
    maybeShowWelcomeOnFirstVisit();

    // A deep-linked season must be honoured even if it has no games; otherwise fall back to last year
    loadEnabledLevels({ forceRefresh: false, allowSeasonFallback: !fromUrl.season, preferResetDate: !fromUrl.date })
      .then(() => {
        renderMyTeamChip(); // team names/logos for non-MLB clubs arrive with their schedule
        updateStaleBanner();
        startLiveRefresh();
      })
      .catch(err => {
        showError(`Could not load ${state.season} schedule (${err?.message || err})`);
      });
    registerServiceWorker();
    loadAppVersion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
