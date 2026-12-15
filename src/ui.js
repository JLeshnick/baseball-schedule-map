import { state, dom, STORAGE_WELCOME_KEY } from './state.js';
import { setDateByIndex, setDateByYMD, stopTimelapse, toggleTimelapse, jumpToNextGameDay } from './scrubber.js';
import { pickDefaultDate } from './schedule.js';
import { closeDetailDrawer, closeGamesListDrawer } from './detail.js';
import { setSidebarOpen } from './sidebar.js';

// --------------------------------------------------------------------------
// 11. Status Banner Helpers
// --------------------------------------------------------------------------
export function showLoading(message) {
  dom.statusLoadingText.textContent = message;
  dom.statusLoading.classList.remove('hidden');
  document.getElementById('app-shell')?.classList.add('is-loading');
}

export function hideLoading() {
  dom.statusLoading.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('is-loading');
}

export function showError(message) {
  dom.statusErrorText.textContent = message;
  dom.statusError.classList.remove('hidden');
}

export function hideError() {
  dom.statusError.classList.add('hidden');
}

// --------------------------------------------------------------------------
// Stale-data banner, freshness label & screen-reader announcements
// --------------------------------------------------------------------------
export function updateStaleBanner() {
  if (!dom.statusStale) return;
  dom.statusStale.classList.toggle('hidden', !state.usingStaleData);
}

let toastTimer = null;
export function showToast(message, durationMs = 2400) {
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
export function announce(message) {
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
export const SHORTCUTS = [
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

export function openShortcutsHelp() {
  if (!dom.shortcutsDialog) return;
  if (typeof dom.shortcutsDialog.showModal === 'function') {
    if (!dom.shortcutsDialog.open) dom.shortcutsDialog.showModal();
  } else {
    dom.shortcutsDialog.setAttribute('open', '');
  }
}

export function closeShortcutsHelp() {
  if (!dom.shortcutsDialog) return;
  if (typeof dom.shortcutsDialog.close === 'function') dom.shortcutsDialog.close();
  else dom.shortcutsDialog.removeAttribute('open');
}

export function setWelcomeTab(tab = 'guide') {
  const isGuide = tab !== 'shortcuts';
  dom.welcomeTabGuide?.classList.toggle('active', isGuide);
  dom.welcomeTabGuide?.setAttribute('aria-selected', String(isGuide));
  dom.welcomeTabShortcuts?.classList.toggle('active', !isGuide);
  dom.welcomeTabShortcuts?.setAttribute('aria-selected', String(!isGuide));
  dom.welcomePanelGuide?.classList.toggle('hidden', !isGuide);
  dom.welcomePanelShortcuts?.classList.toggle('hidden', isGuide);
}

export function openWelcomeDialog(tab = 'guide') {
  if (!dom.welcomeDialog) return;
  setWelcomeTab(tab);
  if (typeof dom.welcomeDialog.showModal === 'function') {
    if (!dom.welcomeDialog.open) dom.welcomeDialog.showModal();
  } else {
    dom.welcomeDialog.setAttribute('open', '');
  }
}

export function markWelcomeSeen() {
  try {
    localStorage.setItem(STORAGE_WELCOME_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

export function maybeShowWelcomeOnFirstVisit() {
  if (!dom.welcomeDialog) return;
  try {
    if (localStorage.getItem(STORAGE_WELCOME_KEY) === '1') return;
  } catch {
    // Show once if storage unavailable
  }
  openWelcomeDialog();
}

export function bindKeyboardShortcuts() {
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

    // Escape works everywhere (dialogs close themselves natively)
    if (e.key === 'Escape') {
      if (dom.shortcutsDialog?.open || dom.welcomeDialog?.open) return;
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

    if (dom.shortcutsDialog?.open || dom.welcomeDialog?.open) return;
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
export function initFloatingTooltips() {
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
export function formatVersionLabel(info, locale) {
  if (!info || typeof info !== 'object') return 'Version unknown';
  const parts = [`v${info.version || '?'}`];
  if (info.commit) parts.push(info.commit);
  const when = info.committedAt || info.builtAt;
  if (when && info.commit) {
    const d = new Date(when);
    if (!Number.isNaN(d.getTime())) {
      parts.push(new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d));
    }
  }
  return parts.join(' · ');
}

export async function loadAppVersion() {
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
