import { MLB_TEAMS } from './teams.js';

// Free, zero-API-key Esri basemap tiles (works locally over file:// and on GitHub Pages)
export const TILE_LAYERS = {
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

export const DEFAULT_MAP_CENTER = [39.4, -96.2];
// Old localStorage schedule-cache keys (mlb_sched_map_v1_/v2_…), purged on startup
export const LEGACY_CACHE_PREFIX = 'mlb_sched_map_v';
export const STORAGE_THEME_KEY = 'baseball_sched_theme';
export const STORAGE_MAP_STYLE_KEY = 'baseball_sched_map_style';
export const STORAGE_MARKER_SIZE_KEY = 'baseball_sched_marker_size';
export const STORAGE_WELCOME_KEY = 'baseball_sched_welcome_seen';
export const STORAGE_SIDEBAR_WIDTH_KEY = 'baseball_sched_sidebar_width';
export const MARKER_SIZE_SCALES = { small: 0.85, normal: 1.0, large: 1.24 };
export const SPEED_INTERVALS_MS = { 1: 900, 2: 420, 4: 180 };

export const REGULAR_GAME_TYPES = new Set(['R', 'A']);
export const POSTSEASON_TYPES = new Set(['F', 'D', 'L', 'W']);
export const SPRING_TYPES = new Set(['S', 'E']);

// --------------------------------------------------------------------------
// 2. Application State
// --------------------------------------------------------------------------
export const state = {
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

export const dom = {};

export function getInitialSeason() {
  return new Date().getFullYear();
}

export function loadSavedTheme() {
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

export function loadSavedMapStyle() {
  if (typeof window === 'undefined') return 'canvas';
  try {
    const saved = localStorage.getItem(STORAGE_MAP_STYLE_KEY);
    if (saved === 'terrain' || saved === 'canvas' || saved === 'satellite') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'canvas';
}

export function loadSavedMarkerSize() {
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
export const view = {
  map: null,
  activeTileLayer: null,
  haloLayer: null,
  travelLayer: null,
  leaderLayer: null,
  markerLayer: null,
  activeMarkerRecords: []
};
