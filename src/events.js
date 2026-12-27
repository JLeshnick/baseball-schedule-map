import { LEVELS, MLB_TEAMS } from './teams.js';
import { state, dom, view } from './state.js';
import { applyUrlState } from './url.js';
import { html, setHtml, teamKey } from './utils.js';
import { cacheKey } from './api.js';
import { loadEnabledLevels, toggleLevel, rebuildActiveDateRange } from './schedule.js';
import { renderTimelineDecorations, setDateByIndex, setDateByYMD, stopTimelapse, toggleTimelapse, setPlaySpeed, jumpToNextGameDay } from './scrubber.js';
import { setMarkerSize, applyTheme, setMapStyle, resetMapView } from './map.js';
import { renderTravelRoutes, renderCurrentDate } from './markers.js';
import { closeDetailDrawer, toggleGamesListDrawer, closeGamesListDrawer, setViewMode, setTableDays, renderScheduleTableView, stepCalendarMonth } from './detail.js';
import { applySidebarSearch, setSidebarMainTab, setSidebarTab, syncFilterUI, setSidebarOpen, syncLevelControlsUI } from './sidebar.js';
import { openWelcomeDialog, setWelcomeTab, markWelcomeSeen, showToast } from './ui.js';
import { savePrefs, defaultFilterPrefs, applyPrefsToState } from './prefs.js';

// --------------------------------------------------------------------------
// 12. Season Dropdown & Event Wiring
// --------------------------------------------------------------------------
export function populateSeasonSelect() {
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
export function syncToggleUI() {
  if (dom.toggleFullCalendar) dom.toggleFullCalendar.checked = state.includeFullCalendar;
  if (dom.toggleTravelRoutes) dom.toggleTravelRoutes.checked = state.showTravelRoutes;
  if (dom.toggleOffDayTeams) dom.toggleOffDayTeams.checked = state.showOffDayTeams;
  if (dom.toggleDimUnselected) dom.toggleDimUnselected.checked = state.dimUnselected;
}

export function syncDayNightUI() {
  document.querySelectorAll('.day-night-btn').forEach(btn => {
    const on = btn.dataset.dn === state.dayNightFilter;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

export function populateFullSeasonRouteSelect() {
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

export function bindEvents() {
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
