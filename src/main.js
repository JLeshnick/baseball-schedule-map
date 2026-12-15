import { dom, state } from './state.js';
import { loadPrefs, applyPrefsToState } from './prefs.js';
import { initMyTeam, renderMyTeamChip } from './myteam.js';
import { buildLogoImgHtml, renderCurrentDate } from './markers.js';
import { setDateByYMD } from './scrubber.js';
import { openDetailDrawer, setViewMode } from './detail.js';
import { html, setHtml } from './utils.js';
import { applyUrlState } from './url.js';
import { bindKeyboardShortcuts, SHORTCUTS, updateStaleBanner, initFloatingTooltips, maybeShowWelcomeOnFirstVisit, loadAppVersion } from './ui.js';
import { bindDrawerSwipe } from './detail.js';
import { startLiveRefresh, purgeLegacyLocalStorageCache } from './api.js';
import { loadEnabledLevels } from './schedule.js';
import { initMap } from './map.js';
import { syncLevelControlsUI, buildOrgSidebarList, rebuildMilbSidebarList, bindSidebarResize } from './sidebar.js';
import { populateSeasonSelect, populateFullSeasonRouteSelect, bindEvents, syncDayNightUI, syncToggleUI } from './events.js';

// --------------------------------------------------------------------------
// 13. Bootstrap
// --------------------------------------------------------------------------
export function cacheDomReferences() {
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
  dom.shortcutsDialog = document.getElementById('shortcuts-dialog');
  dom.shortcutsList = document.getElementById('shortcuts-list');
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
  if (dom.shortcutsList) setHtml(dom.shortcutsList, markup);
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

export function init() {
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
    });
  registerServiceWorker();
  loadAppVersion();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
