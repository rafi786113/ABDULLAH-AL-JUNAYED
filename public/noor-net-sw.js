/**
 * Noor Network Stability & Cache Service Worker
 * Keeps JS/CSS bundles, fonts, Hafezi pages, and read-only Islamic content cached in CacheStorage
 * so unstable mobile connections and Android WebView HTTP cache clears never stall the app.
 */

const SW_VERSION = 'v5';
const CACHE_SHELL = `noor-shell-${SW_VERSION}`;
const CACHE_ASSETS = `noor-assets-${SW_VERSION}`;
const CACHE_API = `noor-api-${SW_VERSION}`;
const CACHE_MEDIA = `noor-media-${SW_VERSION}`;
const ALLOWED_CACHES = new Set([CACHE_SHELL, CACHE_ASSETS, CACHE_API, CACHE_MEDIA]);

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith('noor-') && !ALLOWED_CACHES.has(k))
              .map((k) => caches.delete(k))
          )
        ),
      self.registration.navigationPreload
        ? self.registration.navigationPreload.enable().catch(() => {})
        : Promise.resolve(),
    ]).then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const overflow = keys.length - maxEntries;
      for (let i = 0; i < overflow; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch {
    // ignore quota/trim errors
  }
}

async function fetchWithSoftTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function shouldBypass(url, request) {
  if (request.method !== 'GET') return true;
  if (request.headers && request.headers.has('range')) return true;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return true;

  const host = url.hostname.toLowerCase();
  const path = url.pathname;

  // Never intercept Firebase Auth, Firestore, Google Sign-In, or Maps SDK scripts
  if (
    host.includes('googleapis.com') &&
    !host.includes('fonts.googleapis.com')
  ) {
    return true;
  }
  if (
    host.includes('accounts.google.com') ||
    host.includes('apis.google.com') ||
    host.includes('firebaseapp.com') ||
    host.includes('firebaseio.com') ||
    host.includes('google.com') ||
    (host.includes('gstatic.com') && !host.includes('fonts.gstatic.com'))
  ) {
    return true;
  }

  if (url.origin === self.location.origin) {
    if (
      path.startsWith('/__/auth') ||
      path.startsWith('/__/firebase') ||
      path === '/noor-net-sw.js' ||
      path === '/api/health' ||
      path === '/api/ping' ||
      path === '/api/app-meta' ||
      path.startsWith('/api/auth/') ||
      path === '/api/ratings/my-status' ||
      path.startsWith('/api/admin/') ||
      path.startsWith('/api/hafezi-quran/chunk') ||
      path.startsWith('/api/hafezi-quran/meta') ||
      path.endsWith('/download')
    ) {
      return true;
    }
  }

  return false;
}

async function cacheFirst(request, cacheName, maxEntries, event) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    const putTask = cache
      .put(request, response.clone())
      .then(() => trimCache(cacheName, maxEntries))
      .catch(() => {});
    if (event && typeof event.waitUntil === 'function') {
      event.waitUntil(putTask);
    }
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName, maxEntries, timeoutMs, event) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetchWithSoftTimeout(request, timeoutMs)
    .then((response) => {
      if (response && response.ok) {
        return cache
          .put(request, response.clone())
          .then(() => trimCache(cacheName, maxEntries))
          .catch(() => {})
          .then(() => response);
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    if (event && typeof event.waitUntil === 'function') {
      event.waitUntil(networkPromise);
    }
    return cached;
  }

  const fresh = await networkPromise;
  if (fresh) return fresh;
  return fetch(request);
}

async function networkFirstNavigation(event) {
  const request = event.request;
  const cache = await caches.open(CACHE_SHELL);
  const cachedShellPromise = cache.match(request).then((m) => m || cache.match('/index.html'));

  const freshRequest = new Request(request.url, {
    cache: 'no-cache',
    credentials: request.credentials,
  });

  // Consume Navigation Preload response if Chromium already started fetching HTML in parallel with SW boot
  const networkFetch = Promise.resolve(event.preloadResponse)
    .catch(() => null)
    .then((preloaded) => {
      if (preloaded && preloaded.ok) {
        return preloaded;
      }
      return fetch(freshRequest);
    })
    .then((fresh) => {
      if (fresh && fresh.ok) {
        cache.put('/index.html', fresh.clone()).catch(() => {});
      }
      return fresh;
    })
    .catch(() => null);

  const cachedShell = await cachedShellPromise;
  const raceTimeoutMs = cachedShell ? 1600 : 3200;

  try {
    const raced = await Promise.race([
      networkFetch,
      new Promise((resolve) => setTimeout(() => resolve(null), raceTimeoutMs)),
    ]);
    if (raced && raced.ok) {
      return raced;
    }
  } catch {
    // fall through to cached shell
  }

  if (cachedShell) {
    if (typeof event.waitUntil === 'function') {
      event.waitUntil(networkFetch);
    }
    return cachedShell;
  }

  const lateFresh = await networkFetch;
  if (lateFresh) return lateFresh;
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypass(url, request)) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const path = url.pathname;

  // 1. HTML document navigation: fast network-first with Navigation Preload & cached shell fallback
  if (request.mode === 'navigate' || (isSameOrigin && (path === '/' || path === '/index.html'))) {
    event.respondWith(networkFirstNavigation(event));
    return;
  }

  // 2. Google Fonts: cache-first
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(request, CACHE_ASSETS, 120, event));
    return;
  }

  if (!isSameOrigin) {
    return;
  }

  // 3. Vite hashed bundles, icons, and static assets: cache-first
  if (path.startsWith('/assets/') || path === '/favicon.ico') {
    event.respondWith(cacheFirst(request, CACHE_ASSETS, 120, event));
    return;
  }

  // 4. Hafezi Quran rendered page PNGs: cache-first (bounded to 120 pages)
  if (path.startsWith('/api/hafezi-quran/page/')) {
    event.respondWith(cacheFirst(request, CACHE_MEDIA, 120, event));
    return;
  }

  // 5. Immutable Islamic text & geocoding APIs: pure cache-first (instant ~2ms, zero redundant server traffic)
  if (
    path.startsWith('/api/quran/surah/') ||
    path === '/api/quran/surahs' ||
    path === '/api/hadith/collections' ||
    path.startsWith('/api/hadith/') ||
    path === '/api/maps/reverse-geocode' ||
    path === '/api/maps/timezone'
  ) {
    event.respondWith(cacheFirst(request, CACHE_API, 80, event));
    return;
  }

  // 6. Weather, Ratings & Wallpapers: stale-while-revalidate for instant display on flaky connections
  if (
    path === '/api/weather' ||
    path === '/api/ratings' ||
    path === '/api/wallpapers' ||
    path.startsWith('/api/wallpapers/')
  ) {
    const targetCache = path.includes('/image') ? CACHE_MEDIA : CACHE_API;
    const maxItems = path.includes('/image') ? 80 : 60;
    event.respondWith(staleWhileRevalidate(request, targetCache, maxItems, 6500, event));
  }
});
