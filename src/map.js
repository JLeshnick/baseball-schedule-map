import { scheduleUrlSync } from './url.js';
import { TILE_LAYERS, DEFAULT_MAP_CENTER, STORAGE_THEME_KEY, STORAGE_MAP_STYLE_KEY, STORAGE_MARKER_SIZE_KEY, MARKER_SIZE_SCALES, state, dom, view } from './state.js';
import { renderTimelineDecorations } from './scrubber.js';
import { repositionExistingMarkers, updateOutOfViewChips, renderTravelRoutes } from './markers.js';
import { closeDetailDrawer, closeGamesListDrawer } from './detail.js';

export function getEffectiveMarkerScale() {
  const base = MARKER_SIZE_SCALES[state.markerSize] || 1.0;
  const zoom = view.map ? view.map.getZoom() : 4;
  let zoomBoost = 1.0;
  if (zoom >= 9) zoomBoost = 1.62;
  else if (zoom >= 8) zoomBoost = 1.48;
  else if (zoom >= 7) zoomBoost = 1.35;
  else if (zoom >= 6) zoomBoost = 1.22;
  else if (zoom >= 5) zoomBoost = 1.1;
  return Number((base * zoomBoost).toFixed(3));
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
  const initial = state.pendingMapView;
  view.map = L.map('map', {
    center: initial ? [initial.lat, initial.lng] : DEFAULT_MAP_CENTER,
    zoom: initial ? initial.zoom : (isNarrow ? 3 : 4),
    minZoom: 2,
    maxZoom: 16,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 120,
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
  view.map.on('moveend', () => {
    updateOutOfViewChips();
    if (view.suppressNextMoveEnd) {
      view.suppressNextMoveEnd = false;
    } else {
      state.mapMovedByUser = true;
    }
    scheduleUrlSync();
  });

  let zoomRaf = null;
  view.map.on('zoom', () => {
    if (zoomRaf) return;
    zoomRaf = requestAnimationFrame(() => {
      zoomRaf = null;
      applyMarkerScale();
      repositionExistingMarkers();
    });
  });

  view.map.on('zoomend', () => {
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
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#09090b');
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
  state.mapMovedByUser = false;
  view.suppressNextMoveEnd = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    view.map.setView(DEFAULT_MAP_CENTER, targetZoom, { animate: false });
  } else {
    view.map.flyTo(DEFAULT_MAP_CENTER, targetZoom, { duration: 0.6 });
  }
}
