import { LEVELS, MLB_TEAMS, DIVISIONS_ORDER } from './teams.js';
import { state, dom, view, STORAGE_SIDEBAR_WIDTH_KEY } from './state.js';
import { getTeamAccentColor, getLevelCode, teamKey, html, raw, setHtml } from './utils.js';
import { cacheKey } from './api.js';
import { toggleLevel, isTeamSelected, isPostponedOrCancelled } from './schedule.js';
import { renderTimelineDecorations } from './scrubber.js';
import { buildLogoImgHtml, renderCurrentDate } from './markers.js';
import { STAR_ICON_SVG, bindStarButtons } from './myteam.js';

// --------------------------------------------------------------------------
// 9. Collapsible Filter Sidebar (MLB Organizations + Minor League Clubs)
// --------------------------------------------------------------------------
export function syncLevelControlsUI() {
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

export function buildOrgSidebarList() {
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

export function rebuildMilbSidebarList() {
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

export function applySidebarSearch() {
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

export function setSidebarMainTab(tab) {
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

export function setSidebarTab(tab) {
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

  bindTraceButtons(dom.sidebarMilbList);
  applySidebarSearch();
}

export function syncFilterUI() {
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

export function updateSidebarDailyStatuses(dayGames) {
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

export function setSidebarOpen(open) {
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
export const SIDEBAR_WIDTH_DEFAULT = 360;
export const SIDEBAR_WIDTH_MIN = 300;
export const SIDEBAR_WIDTH_MAX = 560;

export function clampSidebarWidth(px, viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440) {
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

export function bindSidebarResize() {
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
