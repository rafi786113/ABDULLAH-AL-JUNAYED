/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fetchWithTimeout } from './fetchWithTimeout';
import {
  getConfiguredServerBase,
  getLastWorkingServerBase,
  isApkEnvironment,
  persistLastWorkingServerBase,
  PRIMARY_CLOUD_APP_URL,
  LEGACY_CLOUD_APP_URL,
} from './apkFetchBridge';

export interface AppMetaRatingsSummary {
  averageRating?: number;
  totalRatings?: number;
}

export interface AppMetaResponse {
  ok: boolean;
  status: string;
  buildId: string;
  serverTime?: number;
  ratings?: AppMetaRatingsSummary | unknown[];
}

export interface LiveSyncListener {
  onUpdateAvailable?: (info: { currentBuildId: string; latestBuildId: string }) => void;
  onRatingsSynced?: (info?: AppMetaRatingsSummary | unknown[]) => void;
}

const RATINGS_CACHE_KEY = 'noor_cached_ratings_v1';
let initialSessionBuildId: string | null = null;
let lastRatingsSignature: string | null = null;
let lastCheckAt = 0;

let consecutiveMetaFailures = 0;

function getMetaEndpoints(): string[] {
  if (!isApkEnvironment() && typeof window !== 'undefined' && window.location.origin.startsWith('http')) {
    // When already connected to a live server, only ping same-origin to avoid stalling on secondary hosts during signal dips
    return [`${window.location.origin}/api/app-meta`];
  }
  const endpoints: string[] = [];
  const candidates = [
    getConfiguredServerBase(),
    getLastWorkingServerBase(),
    PRIMARY_CLOUD_APP_URL,
    LEGACY_CLOUD_APP_URL,
  ].filter(Boolean);

  for (const base of candidates) {
    const clean = base.replace(/\/+$/, '');
    const metaUrl = `${clean}/api/app-meta`;
    if (!endpoints.includes(metaUrl)) {
      endpoints.push(metaUrl);
    }
  }
  return endpoints;
}

export async function checkLiveServerMeta(): Promise<AppMetaResponse | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }
  const endpoints = getMetaEndpoints();
  for (const url of endpoints) {
    try {
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        },
        3500
      );
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = (await res.json()) as AppMetaResponse;
      if (data && data.ok && typeof data.buildId === 'string') {
        consecutiveMetaFailures = 0;
        const originMatch = url.match(/^(https?:\/\/[^/]+)\/api\/app-meta$/);
        if (originMatch && originMatch[1] && !url.startsWith(window.location.origin)) {
          persistLastWorkingServerBase(originMatch[1]);
        }
        return data;
      }
    } catch {
      // try next candidate
    }
  }
  consecutiveMetaFailures = Math.min(consecutiveMetaFailures + 1, 5);
  return null;
}

export function startLiveSyncMonitor(listener: LiveSyncListener): () => void {
  let stopped = false;
  const isAndroidApk =
    isApkEnvironment() ||
    (typeof window !== 'undefined' && Boolean((window as Window & { NoorCompass?: unknown }).NoorCompass));
  const minCooldownMs = isAndroidApk ? 90_000 : 25_000;
  const pollIntervalMs = isAndroidApk ? 300_000 : 60_000;
  const initialDelayMs = isAndroidApk ? 7_000 : 2_500;

  const runCheck = async (force = false) => {
    if (stopped) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const now = Date.now();
    const backoffCooldown = consecutiveMetaFailures > 0 ? Math.min(300_000, minCooldownMs * (consecutiveMetaFailures + 1)) : minCooldownMs;
    if (!force && now - lastCheckAt < backoffCooldown) return;
    lastCheckAt = now;

    const meta = await checkLiveServerMeta();
    if (stopped || !meta) return;

    if (Array.isArray(meta.ratings) && meta.ratings.length > 0) {
      const sig = `arr:${meta.ratings.length}`;
      if (lastRatingsSignature !== null && lastRatingsSignature !== sig) {
        try {
          localStorage.setItem(RATINGS_CACHE_KEY, JSON.stringify(meta.ratings));
        } catch {
          // ignore quota errors
        }
        listener.onRatingsSynced?.(meta.ratings);
      }
      lastRatingsSignature = sig;
    } else if (meta.ratings && typeof meta.ratings === 'object' && !Array.isArray(meta.ratings)) {
      const summary = meta.ratings as AppMetaRatingsSummary;
      const sig = `${summary.totalRatings ?? 0}:${summary.averageRating ?? 0}`;
      if (lastRatingsSignature !== null && lastRatingsSignature !== sig) {
        listener.onRatingsSynced?.(summary);
      }
      lastRatingsSignature = sig;
    }

    const latestBuild = meta.buildId;
    if (!latestBuild || latestBuild === 'dev' || latestBuild === 'offline-apk') return;

    if (initialSessionBuildId === null) {
      initialSessionBuildId = latestBuild;
      return;
    }

    if (initialSessionBuildId !== latestBuild) {
      listener.onUpdateAvailable?.({
        currentBuildId: initialSessionBuildId,
        latestBuildId: latestBuild,
      });
    }
  };

  const initTimer = window.setTimeout(() => {
    if (!stopped) {
      void runCheck(true);
    }
  }, initialDelayMs);

  const pollId = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      void runCheck(false);
    }
  }, pollIntervalMs);

  const onVisible = () => {
    if (document.visibilityState === 'visible') {
      void runCheck(false);
    }
  };

  const onOnline = () => {
    void runCheck(true);
  };

  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);

  return () => {
    stopped = true;
    window.clearTimeout(initTimer);
    window.clearInterval(pollId);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', onOnline);
  };
}

export function applyLiveReload(): void {
  const noorBridge = (
    window as Window & {
      NoorCompass?: {
        isOfflineMode?: () => boolean;
        reconnectLiveServer?: () => void;
      };
    }
  ).NoorCompass;

  if (noorBridge?.reconnectLiveServer) {
    try {
      noorBridge.reconnectLiveServer();
      return;
    } catch {
      // fallback to standard reload
    }
  }

  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_sync', String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}
