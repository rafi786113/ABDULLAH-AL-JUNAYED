/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchWithTimeout } from './fetchWithTimeout';
import { syncNativeWidgetWithLocation } from './widgetSync';

import { BANGLADESH_CITIES } from '../data/bangladeshCities';

export interface UserLocation {
  latitude: number;
  longitude: number;
  cityName: string;
  countryName: string;
  displayName: string;
  formattedAddress?: string;
  areaName?: string;
  placeId?: string;
  plusCode?: string;
  locationProvider?:
    | 'google-gps'
    | 'google-places'
    | 'google-geolocation'
    | 'gps'
    | 'manual'
    | 'default';
  source?: 'gps' | 'manual' | 'default';
  accuracy?: number;
  updatedAt?: number;
  timezone?: string;
  utcOffsetSeconds?: number;
}

export const DEFAULT_USER_LOCATION: UserLocation = {
  latitude: 22.8456,
  longitude: 89.5403,
  cityName: 'Khulna',
  countryName: 'Bangladesh',
  displayName: 'Khulna, Bangladesh',
  source: 'default',
  locationProvider: 'default',
  timezone: 'Asia/Dhaka',
  utcOffsetSeconds: 21600,
};

const STORAGE_KEY = 'noor_user_location';
const LOCATION_EVENT = 'noor:location-updated';
const AUTO_ATTEMPTED_KEY = 'noor_geo_auto_attempted';

interface NoorCompassLocationBridge {
  getNativeLocation?: () => string;
  requestFreshNativeLocation?: () => boolean;
}

export function notifyGoogleMapsQuotaExceeded(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function readStoredLocation(): UserLocation {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        parsed &&
        typeof parsed.latitude === 'number' &&
        typeof parsed.longitude === 'number'
      ) {
        return {
          ...parsed,
          source: parsed.source || 'gps',
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_USER_LOCATION;
}

function persistAndBroadcastLocation(loc: UserLocation) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // ignore
  }
  syncNativeWidgetWithLocation(loc);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOCATION_EVENT, { detail: loc }));
  }
}

const TZ_CACHE_KEY = 'noor_tz_coord_cache';

function readCachedTimezone(lat: number, lon: number): { timezone?: string; utcOffsetSeconds?: number } | null {
  try {
    const raw = localStorage.getItem(TZ_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    const key = `${lat.toFixed(1)},${lon.toFixed(1)}`;
    const entry = map?.[key];
    if (entry && typeof entry.utcOffsetSeconds === 'number') {
      return entry;
    }
  } catch {
    // ignore
  }
  return null;
}

function writeCachedTimezone(lat: number, lon: number, timezone?: string, utcOffsetSeconds?: number) {
  if (typeof utcOffsetSeconds !== 'number' && !timezone) return;
  try {
    const raw = localStorage.getItem(TZ_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const key = `${lat.toFixed(1)},${lon.toFixed(1)}`;
    map[key] = { timezone, utcOffsetSeconds, cachedAt: Date.now() };
    const keys = Object.keys(map);
    if (keys.length > 40) {
      delete map[keys[0]];
    }
    localStorage.setItem(TZ_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function inferKnownTimezone(lat: number, lon: number): { timezone?: string; utcOffsetSeconds?: number } | null {
  if (lat >= 20.5 && lat <= 26.75 && lon >= 88.0 && lon <= 92.75) {
    return { timezone: 'Asia/Dhaka', utcOffsetSeconds: 21600 };
  }
  const cached = readCachedTimezone(lat, lon);
  if (cached) return cached;

  let closest: (typeof BANGLADESH_CITIES)[number] | null = null;
  let minKm = 45;
  for (const c of BANGLADESH_CITIES) {
    const d = approxDistanceKm(lat, lon, c.lat, c.lon);
    if (d < minKm) {
      minKm = d;
      closest = c;
    }
  }
  if (closest?.ianaTz) {
    return { timezone: closest.ianaTz };
  }
  return null;
}

export function syncStoredLocationTimezone(
  lat: number,
  lon: number,
  timezone?: string,
  utcOffsetSeconds?: number
) {
  if (!timezone && typeof utcOffsetSeconds !== 'number') return;
  writeCachedTimezone(lat, lon, timezone, utcOffsetSeconds);
  const current = readStoredLocation();
  if (approxDistanceKm(current.latitude, current.longitude, lat, lon) <= 25) {
    if (current.timezone === timezone && current.utcOffsetSeconds === utcOffsetSeconds) return;
    persistAndBroadcastLocation({
      ...current,
      timezone: timezone || current.timezone,
      utcOffsetSeconds: typeof utcOffsetSeconds === 'number' ? utcOffsetSeconds : current.utcOffsetSeconds,
    });
  }
}

function approxDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = (lat2 - lat1) * 111.32;
  const dLon = (lon2 - lon1) * 111.32 * Math.cos((lat1 * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLon * dLon);
}

export interface ReverseGeocodeResult {
  areaName?: string;
  city: string;
  country: string;
  formattedAddress?: string;
  placeId?: string;
  plusCode?: string;
  provider: 'google' | 'fallback';
}

function getPreferredGeocodeLang(): string {
  try {
    const saved = localStorage.getItem('noor_preferred_lang');
    if (saved === 'bn' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

function formatLocationDisplayName(
  areaName: string | undefined,
  city: string,
  country: string
): string {
  const cleanArea = (areaName || '').trim();
  const cleanCity = (city || '').trim();
  const cleanCountry = (country || '').trim();

  if (cleanArea && cleanCity && cleanArea.toLowerCase() !== cleanCity.toLowerCase()) {
    return `${cleanArea}, ${cleanCity}`;
  }
  if (cleanCity && cleanCountry) {
    return `${cleanCity}, ${cleanCountry}`;
  }
  return cleanCity || cleanArea || cleanCountry;
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lon: number
): Promise<ReverseGeocodeResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      city: `${lat.toFixed(4)}°N`,
      country: `${lon.toFixed(4)}°E`,
      provider: 'fallback',
    };
  }

  // Primary: Google Maps Platform Geocoding API via server proxy (CF1-safe)
  try {
    const lang = getPreferredGeocodeLang();
    const res = await fetchWithTimeout(
      `/api/maps/reverse-geocode?lat=${encodeURIComponent(lat.toFixed(7))}&lng=${encodeURIComponent(lon.toFixed(7))}&lang=${encodeURIComponent(lang)}`,
      {},
      5500
    );
    if (res.status === 429) {
      notifyGoogleMapsQuotaExceeded();
    } else if (res.ok) {
      const data = await res.json();
      if (data?.quotaExceeded) {
        notifyGoogleMapsQuotaExceeded();
      } else if (data?.ok && (data.city || data.areaName || data.formattedAddress)) {
        return {
          areaName: typeof data.areaName === 'string' && data.areaName.trim() ? data.areaName.trim() : undefined,
          city: String(data.city || data.areaName || '').trim(),
          country: String(data.country || '').trim(),
          formattedAddress:
            typeof data.formattedAddress === 'string' && data.formattedAddress.trim()
              ? data.formattedAddress.trim()
              : undefined,
          placeId: typeof data.placeId === 'string' ? data.placeId : undefined,
          plusCode: typeof data.plusCode === 'string' ? data.plusCode : undefined,
          provider: 'google',
        };
      }
    }
  } catch {
    // fall through to secondary reverse geocoders
  }

  // Secondary: BigDataCloud fast client reverse geocoder
  try {
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      {},
      3000
    );
    if (res.ok) {
      const data = await res.json();
      const locality = data.locality || '';
      const city = data.city || data.principalSubdivision || locality || '';
      const country = data.countryName || '';
      if (city) {
        return {
          areaName: locality && locality !== city ? locality : undefined,
          city,
          country,
          provider: 'fallback',
        };
      }
    }
  } catch {
    // fall through to tertiary reverse geocoder
  }

  // Tertiary: OpenStreetMap Nominatim reverse geocoder (high-detail zoom 16)
  try {
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=16`,
      { headers: { Accept: 'application/json' } },
      3000
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const areaName =
        addr.neighbourhood || addr.suburb || addr.quarter || addr.road || undefined;
      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.county ||
        addr.state_district ||
        addr.state ||
        '';
      const country = addr.country || '';
      if (city) {
        return {
          areaName: areaName && areaName !== city ? areaName : undefined,
          city,
          country,
          formattedAddress: typeof data.display_name === 'string' ? data.display_name : undefined,
          provider: 'fallback',
        };
      }
    }
  } catch {
    // ignore fallback failure
  }

  return {
    city: `${lat.toFixed(4)}°N`,
    country: `${lon.toFixed(4)}°E`,
    provider: 'fallback',
  };
}

function getCurrentPositionOnce(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/**
 * Acquires a high-accuracy GPS fix and, if the initial reading is coarse (>60m),
 * briefly samples watchPosition for up to 3.5s to lock onto a sharper GNSS reading.
 */
async function getBestHighAccuracyPosition(timeoutMs = 15000): Promise<GeolocationPosition> {
  const firstPos = await getCurrentPositionOnce({
    enableHighAccuracy: true,
    timeout: timeoutMs,
    maximumAge: 0,
  });

  if (typeof firstPos.coords.accuracy === 'number' && firstPos.coords.accuracy <= 45) {
    return firstPos;
  }

  return new Promise<GeolocationPosition>((resolve) => {
    let best = firstPos;
    let settled = false;
    let watchId: number | null = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (watchId !== null) {
        try {
          navigator.geolocation.clearWatch(watchId);
        } catch {
          // ignore
        }
      }
      resolve(best);
    };

    const timer = window.setTimeout(finish, 3500);
    try {
      watchId = navigator.geolocation.watchPosition(
        (nextPos) => {
          if (
            typeof nextPos.coords.accuracy === 'number' &&
            nextPos.coords.accuracy < best.coords.accuracy
          ) {
            best = nextPos;
            if (best.coords.accuracy <= 25) {
              window.clearTimeout(timer);
              finish();
            }
          }
        },
        () => {
          // keep best sample so far
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000,
        }
      );
    } catch {
      window.clearTimeout(timer);
      finish();
    }
  });
}

async function tryGoogleGeolocationFallback(): Promise<{
  latitude: number;
  longitude: number;
  accuracy?: number;
} | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  try {
    const res = await fetchWithTimeout(
      '/api/maps/geolocate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ considerIp: true }),
      },
      5500
    );
    if (res.status === 429) {
      notifyGoogleMapsQuotaExceeded();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.quotaExceeded) {
      notifyGoogleMapsQuotaExceeded();
      return null;
    }
    if (typeof data?.latitude === 'number' && typeof data?.longitude === 'number') {
      return {
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: typeof data.accuracy === 'number' ? data.accuracy : undefined,
      };
    }
  } catch {
    // ignore fallback failure
  }
  return null;
}

function triggerNativeFreshLocation(): void {
  try {
    if (typeof window === 'undefined') return;
    const win = window as Window & { NoorCompass?: NoorCompassLocationBridge };
    if (typeof win.NoorCompass?.requestFreshNativeLocation === 'function') {
      win.NoorCompass.requestFreshNativeLocation();
    }
  } catch {
    // ignore
  }
}

function tryReadNativeLocation(maxAgeMs = 180_000): {
  latitude: number;
  longitude: number;
  accuracy?: number;
} | null {
  try {
    if (typeof window === 'undefined') return null;
    const win = window as Window & { NoorCompass?: NoorCompassLocationBridge };
    if (typeof win.NoorCompass?.getNativeLocation !== 'function') return null;
    const raw = win.NoorCompass.getNativeLocation();
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number' &&
      (typeof parsed.ageMs !== 'number' || parsed.ageMs <= maxAgeMs)
    ) {
      return {
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        accuracy: typeof parsed.accuracy === 'number' ? parsed.accuracy : undefined,
      };
    }
  } catch {
    // ignore bridge parse failure
  }
  return null;
}

// ---------------------------------------------------------------------------
// Module-level singleton GPS watcher & lifecycle coordinator
// Prevents duplicate watches across mounted tabs and stays active when switching
// from Manual -> GPS or returning to foreground while traveling.
// ---------------------------------------------------------------------------
let sharedWatchId: number | null = null;
let sharedAutoSubscribers = 0;
let sharedLifecycleBound = false;
let sharedGeocodeSeq = 0;
let sharedIsGeocoding = false;
let sharedRefreshInFlight = false;

let sharedTzFetchKey = '';

async function fetchLocationTimezoneInBackground(lat: number, lon: number) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (sharedTzFetchKey === key) return;
  sharedTzFetchKey = key;

  // Primary: Google Maps Platform Time Zone API (exact IANA + DST offset)
  try {
    const lang = getPreferredGeocodeLang();
    const tzRes = await fetchWithTimeout(
      `/api/maps/timezone?lat=${encodeURIComponent(lat.toFixed(6))}&lng=${encodeURIComponent(lon.toFixed(6))}&lang=${encodeURIComponent(lang)}`,
      {},
      4500
    );
    if (tzRes.status === 429) {
      notifyGoogleMapsQuotaExceeded();
    } else if (tzRes.ok) {
      const tzData = await tzRes.json();
      if (tzData?.quotaExceeded) {
        notifyGoogleMapsQuotaExceeded();
      } else if (tzData?.ok && tzData.timeZoneId) {
        syncStoredLocationTimezone(
          lat,
          lon,
          tzData.timeZoneId,
          typeof tzData.utcOffsetSeconds === 'number' ? tzData.utcOffsetSeconds : undefined
        );
        return;
      }
    }
  } catch {
    // fall through to Open-Meteo fallback
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m&timezone=auto&forecast_days=1`,
      {},
      4500
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data && (data.timezone || typeof data.utc_offset_seconds === 'number')) {
      syncStoredLocationTimezone(lat, lon, data.timezone, data.utc_offset_seconds);
    }
  } catch {
    // Non-fatal background timezone sync
  }
}

function shouldAcceptPositionUpdate(
  current: UserLocation,
  newLat: number,
  newLon: number,
  newAccuracy?: number
): boolean {
  if (current.source === 'manual') return false;
  if (current.source === 'default') return true;

  const distKm = approxDistanceKm(current.latitude, current.longitude, newLat, newLon);
  const currentAcc = typeof current.accuracy === 'number' ? current.accuracy : undefined;
  const acc = typeof newAccuracy === 'number' && isFinite(newAccuracy) ? newAccuracy : undefined;
  const ageMs = Date.now() - (current.updatedAt || 0);

  // Never discard a reading when we don't yet have an accuracy metric
  if (currentAcc === undefined) return true;

  // Reject noisy coarse cell-tower jumps (>500m) when we have a fresh high-accuracy GPS fix
  if (acc !== undefined && acc > 500 && currentAcc <= 100 && ageMs < 5 * 60 * 1000 && distKm < 2.0) {
    return false;
  }

  // Accept if precision improved meaningfully (e.g., coarse Wi-Fi -> crisp GPS lock)
  if (acc !== undefined && acc < currentAcc * 0.75) {
    return true;
  }

  // Accept high-accuracy GPS moves (>= 50m) for sharper exact-address tracking
  if (acc !== undefined && acc <= 100 && distKm >= 0.05) {
    return true;
  }

  // Accept larger moves even if signal is moderate (> 100m) so travel always tracks
  if (distKm >= 0.4) {
    return true;
  }

  return false;
}

async function commitSharedCoords(
  lat: number,
  lon: number,
  accuracy?: number,
  skipGeocodeIfClose = false,
  providerOverride?: UserLocation['locationProvider']
): Promise<UserLocation> {
  const current = readStoredLocation();
  const movedKm = approxDistanceKm(current.latitude, current.longitude, lat, lon);
  const improvedMuch =
    typeof current.accuracy === 'number' &&
    typeof accuracy === 'number' &&
    accuracy < current.accuracy * 0.5;

  let cityName = current.cityName;
  let countryName = current.countryName;
  let areaName = current.areaName;
  let formattedAddress = current.formattedAddress;
  let placeId = current.placeId;
  let plusCode = current.plusCode;
  let locationProvider: UserLocation['locationProvider'] =
    providerOverride || current.locationProvider || 'gps';

  const missingGoogleDetail = !current.formattedAddress;
  const shouldGeocode =
    !skipGeocodeIfClose ||
    movedKm > 0.12 ||
    improvedMuch ||
    current.source === 'default' ||
    missingGoogleDetail;

  if (shouldGeocode && !sharedIsGeocoding) {
    const seq = ++sharedGeocodeSeq;
    sharedIsGeocoding = true;
    try {
      const geo = await reverseGeocodeCoordinates(lat, lon);
      if (seq === sharedGeocodeSeq) {
        cityName = geo.city;
        countryName = geo.country;
        areaName = geo.areaName;
        formattedAddress = geo.formattedAddress;
        placeId = geo.placeId;
        plusCode = geo.plusCode;
        locationProvider =
          providerOverride || (geo.provider === 'google' ? 'google-gps' : 'gps');
      }
    } finally {
      sharedIsGeocoding = false;
    }
  }

  const knownTz = inferKnownTimezone(lat, lon);
  const newLoc: UserLocation = {
    latitude: lat,
    longitude: lon,
    cityName,
    countryName,
    areaName,
    formattedAddress,
    placeId,
    plusCode,
    locationProvider,
    displayName: formatLocationDisplayName(areaName, cityName, countryName),
    source: 'gps',
    accuracy,
    updatedAt: Date.now(),
    timezone: knownTz?.timezone || current.timezone,
    utcOffsetSeconds:
      typeof knownTz?.utcOffsetSeconds === 'number'
        ? knownTz.utcOffsetSeconds
        : current.utcOffsetSeconds,
  };

  persistAndBroadcastLocation(newLoc);
  if (!knownTz?.timezone || typeof knownTz?.utcOffsetSeconds !== 'number') {
    void fetchLocationTimezoneInBackground(lat, lon);
  }

  if (shouldGeocode && sharedIsGeocoding) {
    const followUpSeq = ++sharedGeocodeSeq;
    reverseGeocodeCoordinates(lat, lon)
      .then((geo) => {
        if (followUpSeq !== sharedGeocodeSeq) return;
        const latest = readStoredLocation();
        if (latest.source === 'manual') return;
        const refreshedLoc: UserLocation = {
          ...latest,
          latitude: lat,
          longitude: lon,
          cityName: geo.city,
          countryName: geo.country,
          areaName: geo.areaName,
          formattedAddress: geo.formattedAddress,
          placeId: geo.placeId,
          plusCode: geo.plusCode,
          locationProvider:
            providerOverride || (geo.provider === 'google' ? 'google-gps' : 'gps'),
          displayName: formatLocationDisplayName(geo.areaName, geo.city, geo.country),
          accuracy: accuracy ?? latest.accuracy,
          updatedAt: Date.now(),
        };
        persistAndBroadcastLocation(refreshedLoc);
      })
      .catch(() => {});
  }

  return newLoc;
}

let pendingStopWatchTimer: number | null = null;

function stopSharedWatch() {
  if (pendingStopWatchTimer !== null) {
    window.clearTimeout(pendingStopWatchTimer);
    pendingStopWatchTimer = null;
  }
  if (sharedWatchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      navigator.geolocation.clearWatch(sharedWatchId);
    } catch {
      // ignore
    }
  }
  sharedWatchId = null;
}

function scheduleStopSharedWatch() {
  if (pendingStopWatchTimer !== null) return;
  pendingStopWatchTimer = window.setTimeout(() => {
    pendingStopWatchTimer = null;
    if (sharedAutoSubscribers === 0) {
      stopSharedWatch();
    }
  }, 15000);
}

function ensureSharedWatch() {
  if (pendingStopWatchTimer !== null) {
    window.clearTimeout(pendingStopWatchTimer);
    pendingStopWatchTimer = null;
  }
  if (sharedWatchId !== null) return;
  if (typeof navigator === 'undefined' || !navigator.geolocation) return;
  const current = readStoredLocation();
  if (current.source === 'manual') return;

  sharedWatchId = navigator.geolocation.watchPosition(
    (pos) => {
      const latest = readStoredLocation();
      if (latest.source === 'manual') {
        stopSharedWatch();
        return;
      }
      if (
        shouldAcceptPositionUpdate(
          latest,
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy
        )
      ) {
        void commitSharedCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, true);
      }
    },
    () => {
      // Background watch failures are silent so UI banners don't flicker
    },
    {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 20000,
    }
  );
}

async function silentForegroundRefresh() {
  if (sharedRefreshInFlight) return;
  const current = readStoredLocation();
  if (current.source !== 'gps') return;
  const ageMs = Date.now() - (current.updatedAt || 0);
  if (ageMs < 60_000) return;

  sharedRefreshInFlight = true;
  try {
    let permState: PermissionState | 'unknown' = 'unknown';
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      try {
        const st = await navigator.permissions.query({ name: 'geolocation' });
        permState = st.state;
      } catch {
        permState = 'unknown';
      }
    }
    if (permState === 'denied') return;

    if (typeof navigator !== 'undefined' && navigator.geolocation && permState === 'granted') {
      try {
        let pos: GeolocationPosition;
        try {
          pos = await getCurrentPositionOnce({
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: 10000,
          });
        } catch {
          pos = await getCurrentPositionOnce({
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 30000,
          });
        }
        const latest = readStoredLocation();
        if (
          shouldAcceptPositionUpdate(
            latest,
            pos.coords.latitude,
            pos.coords.longitude,
            pos.coords.accuracy
          )
        ) {
          await commitSharedCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, true);
        } else {
          syncNativeWidgetWithLocation(latest);
        }
        ensureSharedWatch();
        return;
      } catch {
        // try native fallback below
      }
    }

    const nativeFix = tryReadNativeLocation(300_000);
    if (nativeFix) {
      const latest = readStoredLocation();
      if (latest.source !== 'manual') {
        const dist = approxDistanceKm(
          latest.latitude,
          latest.longitude,
          nativeFix.latitude,
          nativeFix.longitude
        );
        if (dist >= 0.3) {
          await commitSharedCoords(nativeFix.latitude, nativeFix.longitude, nativeFix.accuracy, true);
        }
      }
    }
  } finally {
    sharedRefreshInFlight = false;
  }
}

let lastOnVisibleAt = 0;

function bindSharedLifecycleListeners() {
  if (sharedLifecycleBound || typeof window === 'undefined') return;
  sharedLifecycleBound = true;

  const onVisible = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (sharedAutoSubscribers <= 0) return;
    const now = Date.now();
    if (now - lastOnVisibleAt < 2000) return;
    lastOnVisibleAt = now;
    const current = readStoredLocation();
    syncNativeWidgetWithLocation(current);
    if (current.source === 'gps') {
      ensureSharedWatch();
      void silentForegroundRefresh();
    }
  };

  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);
}

export interface UseUserLocationOptions {
  autoTrack?: boolean;
  initialDelayMs?: number;
}

export function useUserLocation(options: UseUserLocationOptions = {}) {
  const { autoTrack = false, initialDelayMs = 0 } = options;

  const [location, setLocation] = useState<UserLocation>(() => readStoredLocation());
  const [isRequesting, setIsRequesting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDenied, setIsDenied] = useState<boolean>(false);

  const locationRef = useRef<UserLocation>(location);
  locationRef.current = location;

  // Sync location across all mounted components via custom event + storage event
  useEffect(() => {
    const handleLocationEvent = (e: Event) => {
      const custom = e as CustomEvent<UserLocation>;
      if (custom.detail && typeof custom.detail.latitude === 'number') {
        setLocation(custom.detail);
        setError(null);
        setIsDenied(false);
      }
    };
    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setLocation(readStoredLocation());
      }
    };
    syncNativeWidgetWithLocation(locationRef.current);
    window.addEventListener(LOCATION_EVENT, handleLocationEvent);
    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener(LOCATION_EVENT, handleLocationEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);

  const requestLocation = useCallback(async (): Promise<UserLocation | null> => {
    setIsRequesting(true);
    setError(null);
    setIsDenied(false);

    // Trigger native Android hardware GNSS/Fused refresh immediately when running in APK
    triggerNativeFreshLocation();

    // 1. Check ultra-fresh, high-accuracy native Android LocationManager fix (< 15s and <= 35m)
    const immediateNativeFix = tryReadNativeLocation(15_000);
    if (
      immediateNativeFix &&
      typeof immediateNativeFix.accuracy === 'number' &&
      immediateNativeFix.accuracy <= 35
    ) {
      const loc = await commitSharedCoords(
        immediateNativeFix.latitude,
        immediateNativeFix.longitude,
        immediateNativeFix.accuracy
      );
      setLocation(loc);
      setIsRequesting(false);
      if (autoTrack) ensureSharedWatch();
      return loc;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const fallbackNative = tryReadNativeLocation(3600_000);
      if (fallbackNative) {
        const loc = await commitSharedCoords(
          fallbackNative.latitude,
          fallbackNative.longitude,
          fallbackNative.accuracy
        );
        setLocation(loc);
        setIsRequesting(false);
        return loc;
      }
      const googleGeo = await tryGoogleGeolocationFallback();
      if (googleGeo) {
        const loc = await commitSharedCoords(
          googleGeo.latitude,
          googleGeo.longitude,
          googleGeo.accuracy,
          false,
          'google-geolocation'
        );
        setLocation(loc);
        setIsRequesting(false);
        return loc;
      }
      setError('Geolocation is not supported by your browser or device. Please select your location manually.');
      setIsRequesting(false);
      setIsDenied(true);
      return null;
    }

    try {
      // Stage 1: Fresh high-accuracy GPS fix with brief multi-sample GNSS refinement
      let position: GeolocationPosition;
      try {
        position = await getBestHighAccuracyPosition(15000);
      } catch (highAccErr: any) {
        if (highAccErr && highAccErr.code === 1) {
          throw highAccErr;
        }
        // Stage 2: Fallback to network/Wi-Fi/cell location (fast indoors on Android & desktop)
        position = await getCurrentPositionOnce({
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      }

      let finalLat = position.coords.latitude;
      let finalLon = position.coords.longitude;
      let finalAcc: number | undefined = position.coords.accuracy;
      let providerOverride: UserLocation['locationProvider'] | undefined;

      // If browser returned a very coarse fix (>2500m), cross-check with Google Geolocation API
      if (typeof finalAcc === 'number' && finalAcc > 2500) {
        const googleGeo = await tryGoogleGeolocationFallback();
        if (
          googleGeo &&
          typeof googleGeo.accuracy === 'number' &&
          googleGeo.accuracy < finalAcc
        ) {
          finalLat = googleGeo.latitude;
          finalLon = googleGeo.longitude;
          finalAcc = googleGeo.accuracy;
          providerOverride = 'google-geolocation';
        }
      }

      const loc = await commitSharedCoords(finalLat, finalLon, finalAcc, false, providerOverride);
      setLocation(loc);
      setIsRequesting(false);
      if (autoTrack) ensureSharedWatch();
      return loc;
    } catch (err: any) {
      // If WebView timed out or lost signal, try native Android LocationManager cache first
      if (!err || err.code !== 1) {
        const fallbackNative = tryReadNativeLocation(1800_000);
        if (fallbackNative) {
          const loc = await commitSharedCoords(
            fallbackNative.latitude,
            fallbackNative.longitude,
            fallbackNative.accuracy
          );
          setLocation(loc);
          setIsRequesting(false);
          if (autoTrack) ensureSharedWatch();
          return loc;
        }

        // Next: Google Maps Platform Geolocation API fallback (works indoors / desktop without GPS)
        const googleGeo = await tryGoogleGeolocationFallback();
        if (googleGeo) {
          const loc = await commitSharedCoords(
            googleGeo.latitude,
            googleGeo.longitude,
            googleGeo.accuracy,
            false,
            'google-geolocation'
          );
          setLocation(loc);
          setIsRequesting(false);
          if (autoTrack) ensureSharedWatch();
          return loc;
        }
      }

      console.warn('Geolocation error:', err);
      setIsRequesting(false);

      if (err && err.code === 1) {
        setIsDenied(true);
        const msg = String(err.message || '').toLowerCase();
        if (msg.includes('permissions policy') || msg.includes('feature policy')) {
          setError('Location access is restricted by this preview frame. Search or pin your exact location on Google Maps below.');
        } else {
          setError('Location permission denied. Allow Location in your browser/phone settings or pick your exact spot on Google Maps.');
        }
      } else if (err && err.code === 2) {
        setError('Location signal unavailable. Turn on GPS / Location Services on your device or pick your exact spot on Google Maps.');
      } else if (err && err.code === 3) {
        setError('GPS timed out. Move near a window or pick your exact spot on Google Maps.');
      } else {
        setError('Could not retrieve your location. Please check device GPS settings or pick your exact spot on Google Maps.');
      }
      return null;
    }
  }, [autoTrack]);

  // Automatic smart GPS tracking & live singleton watchPosition when autoTrack is enabled
  useEffect(() => {
    if (!autoTrack || typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    sharedAutoSubscribers += 1;
    bindSharedLifecycleListeners();

    let disposed = false;

    const initAutoTrack = async () => {
      const current = readStoredLocation();
      if (current.source === 'manual') return;

      let permState: PermissionState | 'unknown' = 'unknown';
      try {
        if (navigator.permissions?.query) {
          const status = await navigator.permissions.query({ name: 'geolocation' });
          permState = status.state;
        }
      } catch {
        permState = 'unknown';
      }

      if (disposed) return;

      if (permState === 'granted') {
        const isStale = !current.updatedAt || Date.now() - current.updatedAt > 10 * 60 * 1000;
        if (current.source === 'default' || isStale) {
          await requestLocation();
        }
        if (!disposed) ensureSharedWatch();
      } else if (permState === 'prompt' || permState === 'unknown') {
        let alreadyTried = false;
        try {
          alreadyTried = sessionStorage.getItem(AUTO_ATTEMPTED_KEY) === '1';
          if (!alreadyTried) sessionStorage.setItem(AUTO_ATTEMPTED_KEY, '1');
        } catch {
          // ignore
        }
        if (!alreadyTried && current.source === 'default') {
          const res = await requestLocation();
          if (res && !disposed) {
            ensureSharedWatch();
          }
        } else if (current.source === 'gps') {
          ensureSharedWatch();
        }
      }
    };

    let initTimerId: number | null = null;
    if (initialDelayMs > 0) {
      initTimerId = window.setTimeout(() => {
        if (!disposed) {
          void initAutoTrack();
        }
      }, initialDelayMs);
    } else {
      void initAutoTrack();
    }

    return () => {
      disposed = true;
      if (initTimerId !== null) {
        window.clearTimeout(initTimerId);
      }
      sharedAutoSubscribers = Math.max(0, sharedAutoSubscribers - 1);
      if (sharedAutoSubscribers === 0) {
        scheduleStopSharedWatch();
      }
    };
  }, [autoTrack, initialDelayMs, requestLocation]);

  const setManualLocation = useCallback(
    (
      lat: number,
      lon: number,
      cityName: string,
      countryName: string = '',
      extra?: {
        formattedAddress?: string;
        areaName?: string;
        placeId?: string;
        plusCode?: string;
        locationProvider?: UserLocation['locationProvider'];
      }
    ) => {
      stopSharedWatch();
      const knownTz = inferKnownTimezone(lat, lon);
      const areaName = extra?.areaName?.trim() || undefined;
      const newLoc: UserLocation = {
        latitude: lat,
        longitude: lon,
        cityName,
        countryName,
        areaName,
        formattedAddress: extra?.formattedAddress?.trim() || undefined,
        placeId: extra?.placeId,
        plusCode: extra?.plusCode,
        locationProvider: extra?.locationProvider || 'manual',
        displayName: formatLocationDisplayName(areaName, cityName, countryName),
        source: 'manual',
        updatedAt: Date.now(),
        timezone: knownTz?.timezone,
        utcOffsetSeconds: knownTz?.utcOffsetSeconds,
      };
      setLocation(newLoc);
      setIsDenied(false);
      setError(null);
      persistAndBroadcastLocation(newLoc);
      if (!knownTz?.timezone || typeof knownTz?.utcOffsetSeconds !== 'number') {
        void fetchLocationTimezoneInBackground(lat, lon);
      }
    },
    []
  );

  const clearLocation = useCallback(() => {
    stopSharedWatch();
    setLocation(DEFAULT_USER_LOCATION);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    syncNativeWidgetWithLocation(DEFAULT_USER_LOCATION);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(LOCATION_EVENT, { detail: DEFAULT_USER_LOCATION }));
    }
  }, []);

  return {
    location,
    isRequesting,
    error,
    isDenied,
    requestLocation,
    setManualLocation,
    clearLocation,
  };
}
