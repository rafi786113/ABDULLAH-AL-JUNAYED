/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { isApkEnvironment } from './apkFetchBridge';

const CACHE_PREFIX = 'noor_resilient_api_v2:';
const CACHE_INDEX_KEY = 'noor_resilient_api_index_v2';
const MAX_LOCAL_CACHE_ENTRIES = 24;
const MAX_MEMORY_CACHE_ENTRIES = 64;

interface CachedEntry {
  body: string;
  contentType: string;
  ts: number;
}

interface InFlightResult {
  status: number;
  body: string;
  contentType: string;
  ok: boolean;
}

interface CachePolicy {
  mode: 'cache-first' | 'swr' | 'none';
  freshMs: number;
  staleMs: number;
  persistToStorage: boolean;
}

const memoryApiCache = new Map<string, CachedEntry>();
const inFlightRequests = new Map<string, Promise<InFlightResult>>();
const backgroundRevalidating = new Set<string>();

function setMemoryCache(key: string, entry: CachedEntry): void {
  if (memoryApiCache.has(key)) {
    memoryApiCache.delete(key);
  } else if (memoryApiCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldest = memoryApiCache.keys().next().value;
    if (oldest !== undefined) {
      memoryApiCache.delete(oldest);
    }
  }
  memoryApiCache.set(key, entry);
}

function getCachePolicy(pathname: string): CachePolicy {
  if (
    pathname === '/api/maps/reverse-geocode' ||
    pathname === '/api/maps/timezone' ||
    pathname === '/api/quran/surahs' ||
    pathname === '/api/hadith/collections'
  ) {
    return {
      mode: 'cache-first',
      freshMs: 24 * 60 * 60 * 1000,
      staleMs: 7 * 24 * 60 * 60 * 1000,
      persistToStorage: true,
    };
  }
  if (pathname.startsWith('/api/quran/surah/') || pathname.startsWith('/api/hadith/')) {
    return {
      mode: 'cache-first',
      freshMs: 24 * 60 * 60 * 1000,
      staleMs: 7 * 24 * 60 * 60 * 1000,
      persistToStorage: true,
    };
  }
  if (pathname === '/api/weather') {
    return {
      mode: 'swr',
      freshMs: 5 * 60 * 1000,
      staleMs: 45 * 60 * 1000,
      persistToStorage: true,
    };
  }
  if (pathname === '/api/wallpapers') {
    return {
      mode: 'swr',
      freshMs: 15 * 60 * 1000,
      staleMs: 6 * 60 * 60 * 1000,
      persistToStorage: true,
    };
  }
  if (pathname === '/api/ratings') {
    return {
      mode: 'swr',
      freshMs: 2 * 60 * 1000,
      staleMs: 30 * 60 * 1000,
      persistToStorage: true,
    };
  }
  return { mode: 'none', freshMs: 0, staleMs: 0, persistToStorage: false };
}

function readCachedEntry(key: string): CachedEntry | null {
  const mem = memoryApiCache.get(key);
  if (mem) {
    // Refresh LRU position
    memoryApiCache.delete(key);
    memoryApiCache.set(key, mem);
    return mem;
  }
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.body === 'string' && typeof parsed.ts === 'number') {
      const entry = parsed as CachedEntry;
      setMemoryCache(key, entry);
      return entry;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

const pendingStorageWrites = new Map<string, CachedEntry>();
let storageFlushTimer: number | null = null;

function isAndroidLiveWebView(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as Window & { NoorCompass?: unknown }).NoorCompass);
}

function getNetworkEffectiveType(): string {
  try {
    const conn = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
    return typeof conn?.effectiveType === 'string' ? conn.effectiveType : '';
  } catch {
    return '';
  }
}

function flushPendingStorageWrites(): void {
  storageFlushTimer = null;
  if (pendingStorageWrites.size === 0) return;

  const entries = Array.from(pendingStorageWrites.entries());
  pendingStorageWrites.clear();

  try {
    let index: string[] = [];
    try {
      const rawIdx = localStorage.getItem(CACHE_INDEX_KEY);
      if (rawIdx) {
        const parsed = JSON.parse(rawIdx);
        if (Array.isArray(parsed)) {
          index = parsed.filter((k) => typeof k === 'string');
        }
      }
    } catch {
      index = [];
    }

    for (const [key, entry] of entries) {
      try {
        localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
        index = index.filter((k) => k !== key);
        index.push(key);
      } catch {
        // ignore quota errors per item
      }
    }

    while (index.length > MAX_LOCAL_CACHE_ENTRIES) {
      const oldest = index.shift();
      if (oldest) {
        try {
          localStorage.removeItem(CACHE_PREFIX + oldest);
        } catch {
          // ignore
        }
      }
    }
    localStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(index));
  } catch {
    // ignore storage quota errors
  }
}

function scheduleStorageFlush(): void {
  if (storageFlushTimer !== null || typeof window === 'undefined') return;
  const run = () => {
    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback;
    if (typeof ric === 'function') {
      ric(() => flushPendingStorageWrites(), { timeout: 1200 });
    } else {
      flushPendingStorageWrites();
    }
  };
  storageFlushTimer = window.setTimeout(run, 300);
}

function writeCachedEntry(
  key: string,
  body: string,
  contentType: string,
  persistToStorage: boolean
): void {
  if (!body) return;
  const entry: CachedEntry = { body, contentType, ts: Date.now() };
  setMemoryCache(key, entry);

  // Keep synchronous Android WebView LevelDB flash I/O off the UI thread and bounded in size
  const maxLocalBytes = isAndroidLiveWebView() ? 65000 : 120000;
  if (!persistToStorage || body.length > maxLocalBytes) return;

  pendingStorageWrites.set(key, entry);
  scheduleStorageFlush();
}

function invalidateCacheByPrefix(pathPrefix: string): void {
  for (const key of Array.from(memoryApiCache.keys())) {
    if (key.startsWith(pathPrefix)) {
      memoryApiCache.delete(key);
    }
  }
  for (const key of Array.from(pendingStorageWrites.keys())) {
    if (key.startsWith(pathPrefix)) {
      pendingStorageWrites.delete(key);
    }
  }
  try {
    const rawIdx = localStorage.getItem(CACHE_INDEX_KEY);
    if (!rawIdx) return;
    const parsed = JSON.parse(rawIdx);
    if (!Array.isArray(parsed)) return;
    const remaining: string[] = [];
    for (const k of parsed) {
      if (typeof k === 'string' && k.startsWith(pathPrefix)) {
        localStorage.removeItem(CACHE_PREFIX + k);
      } else if (typeof k === 'string') {
        remaining.push(k);
      }
    }
    localStorage.setItem(CACHE_INDEX_KEY, JSON.stringify(remaining));
  } catch {
    // ignore storage errors
  }
}

function normalizeSameOriginApiKey(rawUrl: string): { pathname: string; key: string } | null {
  try {
    const u = new URL(rawUrl, window.location.origin);
    if (u.origin !== window.location.origin || !u.pathname.startsWith('/api/')) {
      return null;
    }
    if (u.pathname === '/api/maps/reverse-geocode' || u.pathname === '/api/maps/timezone') {
      const lat = Number(u.searchParams.get('lat'));
      const lng = Number(u.searchParams.get('lng'));
      const lang = (u.searchParams.get('lang') || 'en').toLowerCase();
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const decimals = u.pathname === '/api/maps/timezone' ? 2 : 3;
        return {
          pathname: u.pathname,
          key: `${u.pathname}:${lat.toFixed(decimals)},${lng.toFixed(decimals)},${lang}`,
        };
      }
    }
    if (u.pathname === '/api/weather') {
      const lat = Number(u.searchParams.get('latitude') || u.searchParams.get('lat'));
      const lon = Number(u.searchParams.get('longitude') || u.searchParams.get('lon'));
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        return {
          pathname: u.pathname,
          key: `${u.pathname}:${lat.toFixed(2)},${lon.toFixed(2)}`,
        };
      }
    }
    return { pathname: u.pathname, key: `${u.pathname}${u.search}` };
  } catch {
    return null;
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504 || status === 408;
}

function isExcludedPath(pathname: string): boolean {
  return (
    pathname === '/api/health' ||
    pathname === '/api/ping' ||
    pathname === '/api/app-meta' ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/api/admin/') ||
    pathname.startsWith('/api/hafezi-quran/') ||
    pathname === '/api/ratings/my-status'
  );
}

async function fetchWithSoftTimeout(
  nativeFetch: typeof window.fetch,
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = init?.signal;
  const onExternalAbort = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await nativeFetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

let isInstalled = false;
let lastWarmPingAt = 0;

export function installLiveApiResilience(): void {
  if (isInstalled || typeof window === 'undefined' || isApkEnvironment()) return;
  isInstalled = true;

  const nativeFetch = window.fetch.bind(window);
  const mobileWebView = isAndroidLiveWebView();

  // Quietly keep the live server TCP/TLS socket warm so carrier NAT timeouts never stall taps
  const warmLiveConnection = (force = false) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (!window.location.origin.startsWith('http')) return;
    const now = Date.now();
    const minInterval = mobileWebView ? 38_000 : 45_000;
    if (!force && now - lastWarmPingAt < minInterval) return;
    lastWarmPingAt = now;
    nativeFetch('/api/ping', {
      method: 'GET',
      cache: 'no-store',
      keepalive: true,
    }).catch(() => {});
  };

  window.setTimeout(() => warmLiveConnection(true), mobileWebView ? 150 : 250);
  window.addEventListener('online', () => warmLiveConnection(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      warmLiveConnection(false);
    } else if (pendingStorageWrites.size > 0) {
      flushPendingStorageWrites();
    }
  });
  window.addEventListener('pagehide', () => {
    if (pendingStorageWrites.size > 0) {
      flushPendingStorageWrites();
    }
  });

  // In mobile Android WebView, gently keep the HTTP/TLS connection warm every 42s while foregrounded
  // to avoid 500-1500ms cellular NAT re-handshake stalls between taps.
  if (mobileWebView) {
    window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        warmLiveConnection(false);
      }
    }, 42_000);
  }

  const resilientFetch: typeof window.fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const normalized = normalizeSameOriginApiKey(rawUrl);

    if (method !== 'GET') {
      if (normalized?.pathname.startsWith('/api/ratings')) {
        invalidateCacheByPrefix('/api/ratings');
      }
      return nativeFetch(input, init);
    }

    if (!normalized || isExcludedPath(normalized.pathname)) {
      return nativeFetch(input, init);
    }

    const { pathname, key } = normalized;
    const policy = getCachePolicy(pathname);
    const forceRefresh = rawUrl.includes('refresh=true');

    const isBinaryLike = pathname.includes('/image') || pathname.includes('/download');
    const requestTimeoutMs =
      pathname.startsWith('/api/quran/surah/') || pathname.startsWith('/api/hadith/')
        ? 13500
        : isBinaryLike
          ? 13500
          : 8500;

    const fetchWithRetry = async (reqInit?: RequestInit): Promise<Response> => {
      const retryDelays = [180, 450, 950];
      let lastError: unknown = null;

      for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        try {
          const res = await fetchWithSoftTimeout(nativeFetch, input, reqInit, requestTimeoutMs);
          if (isRetryableStatus(res.status) && attempt < retryDelays.length && !reqInit?.signal?.aborted) {
            await new Promise((r) => window.setTimeout(r, retryDelays[attempt]));
            continue;
          }
          return res;
        } catch (err) {
          lastError = err;
          if (reqInit?.signal?.aborted) {
            throw err;
          }
          if (attempt < retryDelays.length) {
            await new Promise((r) => window.setTimeout(r, retryDelays[attempt]));
            continue;
          }
          throw err;
        }
      }
      throw lastError;
    };

    const executeRequest = async (reqInit?: RequestInit): Promise<Response> => {
      try {
        const res = await fetchWithRetry(reqInit);
        if (res.ok && policy.mode !== 'none') {
          const ct = res.headers.get('content-type') || 'application/json';
          if (ct.includes('application/json')) {
            res
              .clone()
              .text()
              .then((text) => writeCachedEntry(key, text, ct, policy.persistToStorage))
              .catch(() => {});
          }
        } else if (!res.ok && policy.mode !== 'none' && !forceRefresh) {
          const cached = readCachedEntry(key);
          if (cached && Date.now() - cached.ts < policy.staleMs * 2) {
            return new Response(cached.body, {
              status: 200,
              headers: { 'Content-Type': cached.contentType || 'application/json' },
            });
          }
        }
        return res;
      } catch (err) {
        if (policy.mode !== 'none' && !forceRefresh) {
          const cached = readCachedEntry(key);
          if (cached && Date.now() - cached.ts < policy.staleMs * 2) {
            return new Response(cached.body, {
              status: 200,
              headers: { 'Content-Type': cached.contentType || 'application/json' },
            });
          }
        }
        throw err;
      }
    };

    // Fast path: serve fresh memory/localStorage cache immediately (<1ms) with optional silent SWR refresh
    let fallbackStaleEntry: CachedEntry | null = null;
    if (!forceRefresh && policy.mode !== 'none' && !isBinaryLike) {
      const cached = readCachedEntry(key);
      if (cached) {
        const ageMs = Date.now() - cached.ts;
        if (ageMs < policy.freshMs) {
          return new Response(cached.body, {
            status: 200,
            headers: { 'Content-Type': cached.contentType || 'application/json' },
          });
        }
        if (policy.mode === 'swr' && ageMs < policy.staleMs) {
          if (!backgroundRevalidating.has(key) && !inFlightRequests.has(key)) {
            backgroundRevalidating.add(key);
            void executeRequest(undefined)
              .catch(() => {})
              .finally(() => {
                backgroundRevalidating.delete(key);
              });
          }
          return new Response(cached.body, {
            status: 200,
            headers: { 'Content-Type': cached.contentType || 'application/json' },
          });
        }
        if (ageMs < policy.staleMs * 2) {
          fallbackStaleEntry = cached;
        }
      }
    }

    const canDedupe = !init?.signal && !forceRefresh && !isBinaryLike;

    if (canDedupe && inFlightRequests.has(key)) {
      try {
        const shared = await inFlightRequests.get(key)!;
        return new Response(shared.body, {
          status: shared.status,
          headers: { 'Content-Type': shared.contentType || 'application/json' },
        });
      } catch {
        // fall through to direct request
      }
    }

    if (!canDedupe) {
      return executeRequest(init);
    }

    const sharedPromise = executeRequest(init).then(async (res): Promise<InFlightResult> => {
      const ct = res.headers.get('content-type') || 'application/json';
      const body = await res.text();
      return { status: res.status, body, contentType: ct, ok: res.ok };
    });

    inFlightRequests.set(key, sharedPromise);
    sharedPromise.finally(() => {
      inFlightRequests.delete(key);
    });

    // On mobile WebView or slow connections, never hang UI waiting >1.6s when a recent stale copy exists
    const effType = getNetworkEffectiveType();
    const shouldRaceStale =
      Boolean(fallbackStaleEntry) &&
      (mobileWebView || effType === '2g' || effType === 'slow-2g' || effType === '3g');

    if (shouldRaceStale && fallbackStaleEntry) {
      const staleCopy = fallbackStaleEntry;
      const raced = await Promise.race<InFlightResult | null>([
        sharedPromise.catch(() => null),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1600)),
      ]);
      if (raced) {
        return new Response(raced.body, {
          status: raced.status,
          headers: { 'Content-Type': raced.contentType || 'application/json' },
        });
      }
      return new Response(staleCopy.body, {
        status: 200,
        headers: { 'Content-Type': staleCopy.contentType || 'application/json' },
      });
    }

    const shared = await sharedPromise;
    return new Response(shared.body, {
      status: shared.status,
      headers: { 'Content-Type': shared.contentType || 'application/json' },
    });
  };

  try {
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (!desc || desc.configurable) {
      Object.defineProperty(window, 'fetch', {
        value: resilientFetch,
        configurable: true,
        writable: true,
      });
      return;
    }
    if (desc.writable) {
      window.fetch = resilientFetch;
    }
  } catch {
    // Host environment locked window.fetch; the Service Worker (/noor-net-sw.js) still provides network caching & resilience.
  }
}

export function registerNoorNetworkSw(): void {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    isApkEnvironment() ||
    (window.location.protocol !== 'https:' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1')
  ) {
    return;
  }

  const doRegister = () => {
    navigator.serviceWorker
      .register('/noor-net-sw.js', { scope: '/', updateViaCache: 'none' })
      .catch(() => {});
  };

  if (document.readyState === 'complete') {
    window.setTimeout(doRegister, 900);
  } else {
    window.addEventListener('load', () => window.setTimeout(doRegister, 900), { once: true });
  }
}
