/* Allena la testa — app shell offline. Cache audio separata, così gli aggiornamenti non la svuotano. */
const VERSION = '1.3.0';
const SHELL_CACHE = `allena-testa-${VERSION}`;
const AUDIO_CACHE = 'allena-testa-audio-v1';
const SHELL = [
  './',
  './index.html',
  './stampa.html',
  './manifest.webmanifest',
  './style.css?v=20261207a',
  './js/util.js?v=20261207a',
  './js/data.js?v=20261207a',
  './js/data-classi.js?v=20261207a',
  './js/gen-prima.js?v=20261207a',
  './js/gen-quarta.js?v=20261207a',
  './js/gen-classi.js?v=20261207a',
  './js/studio-nuove.js?v=f58ffe3a',
  './js/studio.js?v=20261207a',
  './js/audio-manifest.js?v=70347509',
  './js/fx.js?v=20261207a',
  './js/app.js?v=20261207a',
  './fonts/fredoka.woff2',
  './fonts/nunito.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // Un solo file mancante non deve impedire l'installazione: aggiungiamo uno alla volta.
    await Promise.all(SHELL.map(async (url) => {
      try { await cache.add(url); } catch (e) { /* il file verrà riprovato alla prossima richiesta */ }
    }));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (key.startsWith('allena-testa-') && key !== SHELL_CACHE && key !== AUDIO_CACHE) return caches.delete(key);
      return null;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.status === 200) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const network = fetch(request).then(async (response) => {
    if (response && response.status === 200) {
      const cache = await caches.open(SHELL_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);
  return cached || network || caches.match('./index.html');
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async (response) => {
      if (response && response.status === 200) {
        const cache = await caches.open(SHELL_CACHE);
        cache.put('./index.html', response.clone());
      }
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  if (url.pathname.includes('/audio/')) {
    event.respondWith(cacheFirst(request, AUDIO_CACHE));
    return;
  }
  event.respondWith(staleWhileRevalidate(request));
});