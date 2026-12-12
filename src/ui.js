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

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  if (el.isContentEditable) return true;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    // range sliders and checkboxes handle their own arrows/space natively
    return true;
  }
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

export function openWelcomeDialog() {
  if (!dom.welcomeDialog) return;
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

    if (isTypingTarget(e.target) || dom.shortcutsDialog?.open || dom.welcomeDialog?.open) return;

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
        // Let focused buttons keep their native Space-to-activate behaviour
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return;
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
      case '?':
        openShortcutsHelp();
        e.preventDefault();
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
