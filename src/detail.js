import { state, dom, view } from './state.js';
import { TEAM_BY_ID } from './teams.js';
import { scheduleUrlSync } from './url.js';
import { formatDisplayDate, formatLocalFirstPitch, getLevelCode, getLevelLabel, getTeamHomepageUrl, html, raw, setHtml } from './utils.js';
import { getCachedGameDetail, fetchGameDetails } from './api.js';
import { renderTimelineDecorations } from './scrubber.js';
import { isPostponedOrCancelled, isSuspendedGame, isDelayedGame, isLiveGame, isFinalGame, isNeutralSiteGame, gameTypeLabel } from './schedule.js';
import { buildLogoImgHtml, renderCurrentDate } from './markers.js';

// --------------------------------------------------------------------------
// 8. Right-Docked Ballpark Detail Drawer
// --------------------------------------------------------------------------
let returnFocusEl = null;

export function openDetailDrawer(group) {
  const wasOpen = !dom.detailDrawer.classList.contains('hidden');
  if (!wasOpen) returnFocusEl = document.activeElement;
  state.activeVenueKey = group.key;
  renderDetailDrawerContent(group);
  dom.detailDrawer.classList.remove('hidden');
  dom.detailDrawer.parentElement?.classList.add('has-detail-open');
  // Move focus into the drawer so keyboard / screen-reader users land on the new content
  dom.detailDrawer.focus({ preventScroll: true });

  // Gently pan if the selected ballpark is occluded by the desktop detail drawer
  if (view.map && window.innerWidth > 680 && group.venue?.lat != null && group.venue?.lng != null) {
    const pt = view.map.latLngToContainerPoint([group.venue.lat, group.venue.lng]);
    const mapW = view.map.getSize().x;
    if (pt.x > mapW - 368) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      view.map.panBy([pt.x - (mapW - 384), 0], { animate: !reduced, duration: 0.25 });
    }
  }

  document.querySelectorAll('.mlb-marker.is-selected, .mlb-offday-marker.is-selected')
    .forEach(el => el.classList.remove('is-selected'));
  const activeEl = document.querySelector(`[data-venue-key="${CSS.escape(group.key)}"]`);
  if (activeEl) activeEl.classList.add('is-selected');
  scheduleUrlSync();

  if (group.type === 'game' && group.entries?.length) {
    const pks = group.entries.map(e => e.game.pk).filter(Boolean);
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

export function closeDetailDrawer() {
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
  scheduleUrlSync();
}

export function renderDetailDrawerContent(group) {
  const v = group.venue;
  dom.detailVenueName.textContent = v.name;
  const locParts = [v.city, v.state, v.country && v.country !== 'USA' ? v.country : ''].filter(Boolean);
  dom.detailVenueLocation.textContent = locParts.join(', ');

  if (group.type === 'offday') {
    const levelText = getLevelLabel(group.team.sportId);
    const affNote = group.team.sportId !== 1 && group.team.parentOrgAbbr
      ? ` · ${group.team.parentOrgAbbr} affiliate`
      : '';
    const offUrl = getTeamHomepageUrl(group.team.id, group.team.parentOrgId);
    const extIcon = raw('<svg class="ext-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>');
    const offNameHtml = offUrl
      ? html`<a class="team-homepage-link" href="${offUrl}" target="_blank" rel="noopener" title="Open team homepage"><span>${group.team.name}</span>${extIcon}</a>`
      : html`<strong>${group.team.name}</strong>`;
    setHtml(dom.detailBadges, html`
      <span class="detail-badge badge-level">${getLevelCode(group.team.sportId)}</span>
      <span class="detail-badge">Off day</span>
    `);
    setHtml(dom.detailBody, html`
      <div class="offday-card">
        <div class="matchup-logo-disc">
          ${buildLogoImgHtml(group.team.id, group.team.abbr, '')}
        </div>
        <div>
          ${offNameHtml}
          <p>${levelText + affNote}</p>
          <p>No game scheduled on ${formatDisplayDate(state.selectedDate)}</p>
        </div>
      </div>
    `);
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

    const firstPitch = formatLocalFirstPitch(g.dt, g.tba);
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
    const extIcon = raw('<svg class="ext-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>');
    const awayNameHtml = awayUrl
      ? html`<a class="matchup-team-name team-homepage-link" href="${awayUrl}" target="_blank" rel="noopener" title="Open team homepage"><span>${g.away.name}</span>${extIcon}</a>`
      : html`<span class="matchup-team-name">${g.away.name}</span>`;
    const homeNameHtml = homeUrl
      ? html`<a class="matchup-team-name team-homepage-link" href="${homeUrl}" target="_blank" rel="noopener" title="Open team homepage"><span>${g.home.name}</span>${extIcon}</a>`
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
                ${buildLogoImgHtml(g.away.id, g.away.abbr, '')}
              </span>
              <div class="matchup-team-info">
                ${awayNameHtml}
                <span class="matchup-team-meta">${awayMetaParts.join(' · ')}</span>
              </div>
            </div>
            <div class="matchup-team-actions">
              <button type="button" class="trace-team-btn ${awayTracing ? 'is-active' : ''}" data-trace-key="${awayRouteKey}" title="Focus map &amp; timeline on this team's full season">${awayTracing ? 'Show all' : 'Season map'}</button>
              <span class="matchup-team-score">${showScore ? g.away.score : ''}</span>
            </div>
          </div>

          <div class="matchup-team-row ${homeLoser ? 'is-loser' : ''}">
            <div class="matchup-team-left">
              <span class="matchup-logo-disc">
                ${buildLogoImgHtml(g.home.id, g.home.abbr, '')}
              </span>
              <div class="matchup-team-info">
                ${homeNameHtml}
                <span class="matchup-team-meta">${homeMetaParts.join(' · ')}</span>
              </div>
            </div>
            <div class="matchup-team-actions">
              <button type="button" class="trace-team-btn ${homeTracing ? 'is-active' : ''}" data-trace-key="${homeRouteKey}" title="Focus map &amp; timeline on this team's full season">${homeTracing ? 'Show all' : 'Season map'}</button>
              <span class="matchup-team-score">${showScore ? g.home.score : ''}</span>
            </div>
          </div>
        </div>

        ${extraInfo.length > 0 ? html`<div class="matchup-note">${extraInfo.join(' · ')}</div>` : ''}
        ${notes.length > 0 ? html`<div class="matchup-note">${notes.join(' · ')}</div>` : ''}

        <div class="matchup-card-footer">
          ${ticketUrl ? html`<a class="gameday-link" href="${ticketUrl}" target="_blank" rel="noopener">Tickets ↗</a>` : ''}
          <a class="gameday-link" href="${`https://www.mlb.com/gameday/${g.pk}`}" target="_blank" rel="noopener">Gameday ↗</a>
        </div>
      </article>
    `;
  })}`);

  dom.detailBody.querySelectorAll('.trace-team-btn[data-trace-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.traceKey;
      const next = state.fullSeasonRouteTeamKey === key ? '' : key;
      state.fullSeasonRouteTeamKey = next;
      if (dom.selectFullSeasonRoute) dom.selectFullSeasonRoute.value = next;
      renderTimelineDecorations();
      renderCurrentDate();
    });
  });
}

/** Swipe the bottom-sheet handle (mobile) down to dismiss the drawer. */
export function bindDrawerSwipe() {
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
