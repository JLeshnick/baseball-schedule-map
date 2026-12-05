import { state, dom } from './state.js';
import { getLocalTimeZoneShort } from './utils.js';
import { setDateByIndex, setDateByYMD, stopTimelapse, toggleTimelapse, jumpToNextGameDay } from './scrubber.js';
import { pickDefaultDate } from './schedule.js';
import { closeDetailDrawer } from './detail.js';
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

export function updateFreshnessLabel() {
  if (!dom.timezoneHint) return;
  const tz = getLocalTimeZoneShort();
  const parts = [];
  if (tz) parts.push(`Times in ${tz}`);
  if (state.lastUpdatedAt) {
    const t = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(state.lastUpdatedAt));
    parts.push(`Updated ${t}`);
  }
  dom.timezoneHint.textContent = parts.join(' · ');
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

export function bindKeyboardShortcuts() {
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;

    // Escape works everywhere (dialogs close themselves natively)
    if (e.key === 'Escape') {
      if (dom.shortcutsDialog?.open) return;
      if (state.activeVenueKey) {
        closeDetailDrawer();
        e.preventDefault();
      } else if (state.sidebarOpen) {
        setSidebarOpen(false);
        dom.btnSidebarToggle.focus();
        e.preventDefault();
      }
      return;
    }

    if (isTypingTarget(e.target) || dom.shortcutsDialog?.open) return;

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
