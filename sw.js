// Service worker: makes the app shell installable and usable offline.
// - App shell code (index.html, styles.css, app.js, manifest): network-first so HTML/JS/CSS never desync on deploy.
// - Generated data (data/*.json): network-first, cached copy offline.
// - Static vendor/fonts/icons & team logos: stale-while-revalidate.
// - MLB Stats API & map tiles: never touched (the app keeps its own IndexedDB schedule cache).
//
// Bump CACHE_VERSION when changing the shell list. test/sw.test.js verifies the list matches.

const CACHE_VERSION = 'v8';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;

const SHELL_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/leaflet/leaflet.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/vendor/leaflet/images/marker-icon.png',
  './assets/vendor/leaflet/images/marker-icon-2x.png',
  './assets/vendor/leaflet/images/marker-shadow.png',
  './assets/fonts/inter-latin.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2'
];

const RUNTIME_HOSTS = new Set(['www.mlbstatic.com', 'a.espncdn.com']);

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then(cache => cache.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => ![SHELL_CACHE, RUNTIME_CACHE].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function staleWhileRevalidate(request, cacheName, event) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
  const network = fetch(request)
    .then(response => {
      if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  if (event) event.waitUntil(network.then(() => undefined));
  return cached || (await network) || Response.error();
}

const NETWORK_FIRST_PATHS = new Set(['/', '/index.html', '/styles.css', '/app.js', '/manifest.webmanifest', '/version.json']);

async function networkFirst(request, cacheName, fallbackKey = null) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response && response.ok) {
      cache.put(fallbackKey || request, response.clone());
      return response;
    }
    const cached = await cache.match(fallbackKey || request, { ignoreSearch: Boolean(fallbackKey) });
    return cached || response;
  } catch {
    const cached = await cache.match(fallbackKey || request, { ignoreSearch: Boolean(fallbackKey) });
    return cached || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      // Deep links (?date=…) all resolve to the cached shell when offline; keep ./index.html fresh on success
      event.respondWith(networkFirst(request, SHELL_CACHE, './index.html'));
      return;
    }
    const isCoreShell = [...NETWORK_FIRST_PATHS].some(p => url.pathname === p || url.pathname.endsWith(p));
    if (isCoreShell) {
      event.respondWith(networkFirst(request, SHELL_CACHE));
      return;
    }
    if (url.pathname.includes('/data/') && url.pathname.endsWith('.json')) {
      // Network-first: a fresh deploy (e.g. the daily NCAA refresh) shows on the first visit,
      // not the second; the cached copy is only the offline fallback.
      event.respondWith(networkFirst(request, RUNTIME_CACHE));
      return;
    }
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE, event));
    return;
  }

  if (RUNTIME_HOSTS.has(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE, event));
  }
});
