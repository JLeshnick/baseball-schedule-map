import { TILE_LAYERS, DEFAULT_MAP_CENTER, STORAGE_THEME_KEY, STORAGE_MAP_STYLE_KEY, STORAGE_MARKER_SIZE_KEY, MARKER_SIZE_SCALES, state, dom, view } from './state.js';
import { renderTimelineDecorations } from './scrubber.js';
import { repositionExistingMarkers, updateOutOfViewChips, renderTravelRoutes } from './markers.js';
import { closeDetailDrawer, closeGamesListDrawer } from './detail.js';
import { enableSmoothWheelZoom } from './smoothzoom.js';

// Marker size grows smoothly with zoom (was stepped at whole zoom levels, which made pins "pop").
// Same anchor values as before at integer zooms: z4 = 1.0 … z9+ = 1.62.
const ZOOM_SCALE_STOPS = [[4, 1.0], [5, 1.1], [6, 1.22], [7, 1.35], [8, 1.48], [9, 1.62]];

export function zoomScaleBoost(zoom) {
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

export function getEffectiveMarkerScale() {
  const base = MARKER_SIZE_SCALES[state.markerSize] || 1.0;
  const zoom = view.map ? view.map.getZoom() : 4;
  return Number((base * zoomScaleBoost(zoom)).toFixed(3));
}

export function applyMarkerScale() {
  const mapEl = document.getElementById('map');
  if (mapEl) {
    mapEl.style.setProperty('--marker-scale', String(getEffectiveMarkerScale()));
  }
}

// --------------------------------------------------------------------------
// 7. Map Initialization & Marker Rendering
// --------------------------------------------------------------------------
export function initMap() {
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

export function syncMapStyleUI() {
  if (dom.selectMapStyle) {
    dom.selectMapStyle.value = state.mapStyle;
  }
}

export function syncMarkerSizeUI() {
  document.querySelectorAll('.marker-size-btn').forEach(btn => {
    const on = btn.dataset.size === state.markerSize;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

export function setMarkerSize(size) {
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

export function applyBasemapLayers() {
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

export function applyTheme(theme) {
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

export function setMapStyle(style) {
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

export function resetMapView() {
  if (!view.map) return;
  const isNarrow = window.innerWidth < 768;
  const targetZoom = isNarrow ? 3 : 4;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    view.map.setView(DEFAULT_MAP_CENTER, targetZoom, { animate: false });
  } else {
    view.map.flyTo(DEFAULT_MAP_CENTER, targetZoom, { duration: 0.6 });
  }
}
