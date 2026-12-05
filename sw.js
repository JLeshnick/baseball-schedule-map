// Service worker: makes the app shell installable and usable offline.
// - App shell + vendored Leaflet: precached, served stale-while-revalidate (updates land on the next load).
// - Team logos: runtime-cached.
// - MLB Stats API & map tiles: never touched (the app has its own localStorage schedule cache).
//
// Bump CACHE_VERSION when changing the shell list. test/sw.test.js verifies the list matches.

const CACHE_VERSION = 'v3';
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
  './assets/fonts/inter-latin.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2'
];

const RUNTIME_HOSTS = new Set(['www.mlbstatic.com']);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting())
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

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
  const network = fetch(request)
    .then(response => {
      if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      // Deep links (?date=…) all resolve to the cached shell when offline; keep ./index.html fresh on success
      event.respondWith(
        fetch(request)
          .then(async response => {
            if (response && response.ok) {
              const cache = await caches.open(SHELL_CACHE);
              cache.put('./index.html', response.clone());
            }
            return response;
          })
          .catch(() => caches.match('./index.html', { cacheName: SHELL_CACHE }))
      );
      return;
    }
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
    return;
  }

  if (RUNTIME_HOSTS.has(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
  }
});
