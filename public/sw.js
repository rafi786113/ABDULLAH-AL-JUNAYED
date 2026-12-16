/* Noor App Connection-Resilience Service Worker
 * Speeds up repeat loads & unstable mobile/WebView connections using CacheStorage
 * without interfering with Firebase Auth, Firestore, Maps, PDF Range chunks, or POST APIs.
 */

const SHELL_CACHE = 'noor-shell-v1';
const STATIC_CACHE = 'noor-static-v1';
const API_CACHE = 'noor-api-v1';
const HAFEZI_CACHE = 'noor-hafezi-v1';
const ACTIVE_CACHES = new Set([SHELL_CACHE, STATIC_CACHE, API_CACHE, HAFEZI_CACHE]);

const MAX_STATIC_ENTRIES = 90;
const MAX_API_ENTRIES = 45;
const MAX_HAFEZI_ENTRIES = 35;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (ACTIVE_CACHES.has(key) ? Promise.resolve() : caches.delete(key)))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const excess = keys.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  } catch {
    // ignore cache quota/trim errors
  }
}

function fetchWithSwTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => {
      if (controller) {
        try {
          controller.abort();
        } catch {
          // ignore
        }
      }
      reject(new Error('SW network timeout'));
    }, timeoutMs);

    const fetchPromise = controller
      ? fetch(request, { signal: controller.signal })
      : fetch(request);

    fetchPromise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
    cache.put(request, response.clone()).then(() => trimCache(cacheName, maxEntries)).catch(() => {});
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName, maxEntries, networkTimeoutMs) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetchWithSwTimeout(request, networkTimeoutMs)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone()).then(() => trimCache(cacheName, maxEntries)).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  if (fresh) return fresh;
  return fetch(request);
}

async function networkFirstWithTimeout(request, cacheName, maxEntries, timeoutMs) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetchWithSwTimeout(request, timeoutMs);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone()).then(() => trimCache(cacheName, maxEntries)).catch(() => {});
      return fresh;
    }
    const cached = await cache.match(request);
    return cached || fresh;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    return fetch(request);
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;
  if (req.headers && req.headers.has('range')) return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  const isSameOrigin = url.origin === self.location.origin;

  // Cross-origin: ONLY cache Google Fonts (never intercept Firebase, Google Auth, Maps, Audio, etc.)
  if (!isSameOrigin) {
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      event.respondWith(cacheFirst(req, STATIC_CACHE, MAX_STATIC_ENTRIES));
    }
    return;
  }

  const p = url.pathname;

  // Strictly bypass auth, live health/meta, ratings, maps, PDF binary range chunks, and SW itself
  if (
    p === '/sw.js' ||
    p.startsWith('/__/auth/') ||
    p.startsWith('/api/health') ||
    p.startsWith('/api/app-meta') ||
    p.startsWith('/api/auth/') ||
    p.startsWith('/api/ratings') ||
    p.startsWith('/api/maps/') ||
    p.startsWith('/api/admin/') ||
    p.startsWith('/api/hafezi-quran/chunk') ||
    p.startsWith('/api/hafezi-quran/meta')
  ) {
    return;
  }

  // 1. HTML Navigation: Network-first with fast 3.5s timeout -> cached shell fallback
  if (req.mode === 'navigate' || p === '/' || p === '/index.html') {
    event.respondWith(networkFirstWithTimeout(req, SHELL_CACHE, 4, 3500));
    return;
  }

  // 2. Immutable hashed Vite bundles & static assets: Cache-first (instant < 5ms)
  if (p.startsWith('/assets/') || p === '/favicon.ico') {
    event.respondWith(cacheFirst(req, STATIC_CACHE, MAX_STATIC_ENTRIES));
    return;
  }

  // 3. Hafezi Quran rendered pages: Cache-first (LRU capped at 35 pages)
  if (p.startsWith('/api/hafezi-quran/page/')) {
    event.respondWith(cacheFirst(req, HAFEZI_CACHE, MAX_HAFEZI_ENTRIES));
    return;
  }

  // 4. Read-only Quran Surahs, Hadith chapters, Wallpapers: Cache-first / stale-while-revalidate
  if (
    p.startsWith('/api/quran/surah/') ||
    p.startsWith('/api/hadith/') ||
    p === '/api/wallpapers'
  ) {
    event.respondWith(staleWhileRevalidate(req, API_CACHE, MAX_API_ENTRIES, 7000));
    return;
  }

  // 5. Weather API: Network-first with fast 4s timeout -> cached weather fallback
  if (p.startsWith('/api/weather')) {
    event.respondWith(networkFirstWithTimeout(req, API_CACHE, MAX_API_ENTRIES, 4000));
  }
});
