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
export function wheelDeltaPx(deltaY, deltaMode, pageHeight = 800) {
  if (deltaMode === 1) return deltaY * 33;
  if (deltaMode === 2) return deltaY * pageHeight;
  return deltaY;
}

/** Pure: zoom change for one wheel event (negative delta = zoom in). Capped so one flick can't jump far. */
export function wheelZoomStep(deltaPx, { pinch = false } = {}) {
  const per = pinch ? PINCH_PX_PER_LEVEL : PX_PER_LEVEL;
  const step = -deltaPx / per;
  return Math.max(-1, Math.min(1, step));
}

/** Pure: next zoom after `dtMs` of easing from `current` toward `target`. */
export function easeZoom(current, target, dtMs) {
  const k = 1 - Math.pow(1 - EASE_PER_FRAME, Math.max(0, dtMs) / 16.7);
  const next = current + (target - current) * k;
  return Math.abs(target - next) < SETTLE_EPS ? target : next;
}

/**
 * Attach to a Leaflet map. Disables Leaflet's own scrollWheelZoom.
 * @param {L.Map} map
 * @param {{ onStart?: () => void, onFrame?: () => void, onSettle?: () => void }} hooks
 */
export function enableSmoothWheelZoom(map, { onStart, onFrame, onSettle } = {}) {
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
