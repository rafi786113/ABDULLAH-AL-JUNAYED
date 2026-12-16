/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { ExplanationLanguage } from '../types/grammar';
import { readStoredPrayerSettings, PrayerCalculationMethodId, AsrMadhhab } from './prayerSettings';
import { DEFAULT_USER_LOCATION, UserLocation } from './useUserLocation';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type SalahSoundMode = 'full_adhan' | 'short_adhan' | 'silent';
export type AdhanTrackId = 'adhan_makkah' | 'adhan_madinah' | 'adhan_classic';
export type QuranSoundMode = 'chime' | 'silent';
export type NotificationSlotType =
  | PrayerKey
  | 'quran_morning'
  | 'quran_night';

export const SALAH_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface SalahPrayerNotificationConfig {
  enabled: boolean;
  soundMode: SalahSoundMode;
  adhanTrack: AdhanTrackId;
  advanceMinutes: number;
  vibrate: boolean;
}

export interface QuranMorningConfig {
  enabled: boolean;
  delayMinutes: number;
  soundMode: QuranSoundMode;
  vibrate: boolean;
  customTitle: string;
  customBody: string;
}

export interface QuranNightConfig {
  enabled: boolean;
  hour: number;
  minute: number;
  soundMode: QuranSoundMode;
  vibrate: boolean;
  customTitle: string;
  customBody: string;
}

export interface NotificationSettings {
  salahMasterEnabled: boolean;
  language: ExplanationLanguage;
  location: {
    latitude: number;
    longitude: number;
    cityName: string;
    countryName: string;
    timezone?: string;
    utcOffsetSeconds?: number;
    source: string;
  };
  calculation: {
    methodId: PrayerCalculationMethodId;
    asrMethod: AsrMadhhab;
    fajrAngle: number;
    ishaAngle: number;
    ishaIntervalMinutes: number;
  };
  prayers: Record<PrayerKey, SalahPrayerNotificationConfig>;
  quranMorning: QuranMorningConfig;
  quranNight: QuranNightConfig;
}

export interface NativePermissionStatus {
  postNotificationsGranted: boolean;
  notificationsEnabled: boolean;
  canScheduleExactAlarms: boolean;
  batteryOptimizationIgnored: boolean;
  androidSdk: number;
}

export interface ScheduledSlotInfo {
  slotKey: NotificationSlotType;
  category: 'salah' | 'quran';
  enabled: boolean;
  todayTimeFormatted: string;
  nextTriggerMs: number;
  nextTriggerFormatted: string;
  soundMode: string;
  adhanTrack?: string;
  advanceMinutes?: number;
  nextAdvanceFormatted?: string;
  delayMinutes?: number;
}

export interface ScheduledSummary {
  timezoneId: string;
  cityName: string;
  countryName: string;
  salahMasterEnabled: boolean;
  canScheduleExactAlarms: boolean;
  methodId: string;
  asrMethod: string;
  slots: ScheduledSlotInfo[];
}

interface NoorNotificationBridge {
  getNotificationSettingsJson?: () => string;
  saveNotificationSettingsJson?: (jsonPayload: string) => string;
  rescheduleAllNotifications?: () => void;
  getScheduledNotificationsSummary?: () => string;
  getNotificationPermissionStatus?: () => string;
  requestNotificationPermission?: () => boolean;
  requestExactAlarmPermission?: () => void;
  openAppNotificationSettings?: () => void;
  openBatteryOptimizationSettings?: () => void;
  sendTestNotification?: (slotType: string, delaySeconds: number) => void;
  previewAdhanSound?: (trackId: string, soundMode: string) => boolean;
  stopAdhanPreview?: () => void;
}

export const DEFAULT_MORNING_QURAN_TITLE = 'Time for Quran 📖';
export const DEFAULT_MORNING_QURAN_BODY =
  'Begin your day with the beautiful words of Allah. Take a moment to read the Holy Quran.';

export const DEFAULT_NIGHT_QURAN_TITLE = 'Your Nightly Quran Reminder 🌙';
export const DEFAULT_NIGHT_QURAN_BODY =
  'Before ending your day, spend some peaceful moments with the Holy Quran.';

const STORAGE_KEY = 'noor_notification_settings_v1';
const SETTINGS_EVENT = 'noor:notification-settings-updated';

function getBridge(): NoorNotificationBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as Window & { NoorCompass?: NoorNotificationBridge }).NoorCompass;
}

export function isNativeNotificationBridgeAvailable(): boolean {
  const b = getBridge();
  return typeof b?.saveNotificationSettingsJson === 'function';
}

function readStoredUserLocation(): UserLocation {
  try {
    const raw = localStorage.getItem('noor_user_location');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserLocation>;
      if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
        return {
          latitude: parsed.latitude,
          longitude: parsed.longitude,
          cityName: parsed.cityName || 'Khulna',
          countryName: parsed.countryName || '',
          displayName: parsed.displayName || parsed.cityName || 'Khulna',
          source: parsed.source || 'gps',
          timezone: parsed.timezone,
          utcOffsetSeconds: parsed.utcOffsetSeconds,
        };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_USER_LOCATION;
}

function createDefaultNotificationSettings(lang: ExplanationLanguage = 'en'): NotificationSettings {
  const loc = readStoredUserLocation();
  const calc = readStoredPrayerSettings();
  const basePrayer: SalahPrayerNotificationConfig = {
    enabled: true,
    soundMode: 'full_adhan',
    adhanTrack: 'adhan_makkah',
    advanceMinutes: 0,
    vibrate: true,
  };

  return {
    salahMasterEnabled: true,
    language: lang,
    location: {
      latitude: loc.latitude,
      longitude: loc.longitude,
      cityName: loc.cityName || loc.displayName.split(',')[0] || 'Khulna',
      countryName: loc.countryName || '',
      timezone: loc.timezone,
      utcOffsetSeconds: loc.utcOffsetSeconds,
      source: loc.source || 'default',
    },
    calculation: {
      methodId: calc.methodId,
      asrMethod: calc.asrMethod,
      fajrAngle: calc.fajrAngle,
      ishaAngle: calc.ishaAngle,
      ishaIntervalMinutes: calc.ishaIntervalMinutes || 0,
    },
    prayers: {
      fajr: { ...basePrayer },
      dhuhr: { ...basePrayer },
      asr: { ...basePrayer },
      maghrib: { ...basePrayer },
      isha: { ...basePrayer },
    },
    quranMorning: {
      enabled: true,
      delayMinutes: 15,
      soundMode: 'chime',
      vibrate: true,
      customTitle: '',
      customBody: '',
    },
    quranNight: {
      enabled: true,
      hour: 22,
      minute: 0,
      soundMode: 'chime',
      vibrate: true,
      customTitle: '',
      customBody: '',
    },
  };
}

function normalizeSettings(
  raw: Partial<NotificationSettings> | null | undefined,
  currentLang: ExplanationLanguage
): NotificationSettings {
  const def = createDefaultNotificationSettings(currentLang);
  if (!raw || typeof raw !== 'object') return def;

  const prayersOut = { ...def.prayers };
  for (const key of SALAH_KEYS) {
    const incomingP = raw.prayers?.[key];
    const soundMode: SalahSoundMode =
      incomingP?.soundMode === 'short_adhan' || incomingP?.soundMode === 'silent'
        ? incomingP.soundMode
        : 'full_adhan';
    const adhanTrack: AdhanTrackId =
      incomingP?.adhanTrack === 'adhan_madinah' || incomingP?.adhanTrack === 'adhan_classic'
        ? incomingP.adhanTrack
        : 'adhan_makkah';
    const adv =
      typeof incomingP?.advanceMinutes === 'number'
        ? Math.max(0, Math.min(60, Math.round(incomingP.advanceMinutes)))
        : 0;
    prayersOut[key] = {
      enabled: incomingP?.enabled !== undefined ? Boolean(incomingP.enabled) : true,
      soundMode,
      adhanTrack,
      advanceMinutes: adv,
      vibrate: incomingP?.vibrate !== undefined ? Boolean(incomingP.vibrate) : true,
    };
  }

  const qmIn = raw.quranMorning;
  const qnIn = raw.quranNight;

  return {
    salahMasterEnabled:
      raw.salahMasterEnabled !== undefined ? Boolean(raw.salahMasterEnabled) : true,
    language: currentLang,
    location: def.location,
    calculation: def.calculation,
    prayers: prayersOut,
    quranMorning: {
      enabled: qmIn?.enabled !== undefined ? Boolean(qmIn.enabled) : true,
      delayMinutes:
        typeof qmIn?.delayMinutes === 'number'
          ? Math.max(1, Math.min(180, Math.round(qmIn.delayMinutes)))
          : 15,
      soundMode: qmIn?.soundMode === 'silent' ? 'silent' : 'chime',
      vibrate: qmIn?.vibrate !== undefined ? Boolean(qmIn.vibrate) : true,
      customTitle: typeof qmIn?.customTitle === 'string' ? qmIn.customTitle : '',
      customBody: typeof qmIn?.customBody === 'string' ? qmIn.customBody : '',
    },
    quranNight: {
      enabled: qnIn?.enabled !== undefined ? Boolean(qnIn.enabled) : true,
      hour:
        typeof qnIn?.hour === 'number' ? Math.max(0, Math.min(23, Math.round(qnIn.hour))) : 22,
      minute:
        typeof qnIn?.minute === 'number'
          ? Math.max(0, Math.min(59, Math.round(qnIn.minute)))
          : 0,
      soundMode: qnIn?.soundMode === 'silent' ? 'silent' : 'chime',
      vibrate: qnIn?.vibrate !== undefined ? Boolean(qnIn.vibrate) : true,
      customTitle: typeof qnIn?.customTitle === 'string' ? qnIn.customTitle : '',
      customBody: typeof qnIn?.customBody === 'string' ? qnIn.customBody : '',
    },
  };
}

export function readStoredNotificationSettings(
  lang: ExplanationLanguage = 'en'
): NotificationSettings {
  let localParsed: Partial<NotificationSettings> | null = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      localParsed = JSON.parse(raw) as Partial<NotificationSettings>;
    }
  } catch {
    localParsed = null;
  }

  // When running inside APK without local overrides yet, seed from native SharedPreferences
  if (!localParsed) {
    try {
      const bridge = getBridge();
      const nativeJson = bridge?.getNotificationSettingsJson?.();
      if (nativeJson) {
        localParsed = JSON.parse(nativeJson) as Partial<NotificationSettings>;
      }
    } catch {
      // ignore
    }
  }

  return normalizeSettings(localParsed, lang);
}

let lastSyncedNativeNotifJson = '';
let pendingNativeNotifJson = '';
let nativeNotifSyncTimer: number | null = null;

function scheduleNativeNotificationSync(json: string, immediate = false): void {
  if (typeof window === 'undefined') return;
  const bridge = getBridge();
  if (!bridge?.saveNotificationSettingsJson) return;
  if (json === lastSyncedNativeNotifJson || json === pendingNativeNotifJson) return;

  pendingNativeNotifJson = json;
  const flush = () => {
    nativeNotifSyncTimer = null;
    const toSend = pendingNativeNotifJson;
    if (!toSend || toSend === lastSyncedNativeNotifJson) return;
    try {
      const b = getBridge();
      if (b?.saveNotificationSettingsJson) {
        lastSyncedNativeNotifJson = toSend;
        b.saveNotificationSettingsJson(toSend);
      }
    } catch {
      // ignore outside APK
    }
  };

  if (nativeNotifSyncTimer !== null) {
    window.clearTimeout(nativeNotifSyncTimer);
    nativeNotifSyncTimer = null;
  }
  if (immediate) {
    flush();
  } else {
    nativeNotifSyncTimer = window.setTimeout(flush, 750);
  }
}

export function saveNotificationSettings(
  next: NotificationSettings,
  options?: { immediateNativeSync?: boolean }
): NotificationSettings {
  const normalized = normalizeSettings(next, next.language);
  const json = JSON.stringify(normalized);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // ignore storage failures
  }
  scheduleNativeNotificationSync(json, Boolean(options?.immediateNativeSync));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function syncNotificationContextFromApp(lang: ExplanationLanguage) {
  const current = readStoredNotificationSettings(lang);
  saveNotificationSettings(current, { immediateNativeSync: false });
}

export function getNativePermissionStatus(): NativePermissionStatus | null {
  try {
    const raw = getBridge()?.getNotificationPermissionStatus?.();
    if (!raw) return null;
    return JSON.parse(raw) as NativePermissionStatus;
  } catch {
    return null;
  }
}

export function requestNativeNotificationPermission(): boolean {
  try {
    return Boolean(getBridge()?.requestNotificationPermission?.());
  } catch {
    return false;
  }
}

export function requestNativeExactAlarmPermission(): void {
  try {
    getBridge()?.requestExactAlarmPermission?.();
  } catch {
    // ignore
  }
}

export function openNativeAppNotificationSettings(): void {
  try {
    getBridge()?.openAppNotificationSettings?.();
  } catch {
    // ignore
  }
}

export function openNativeBatterySettings(): void {
  try {
    getBridge()?.openBatteryOptimizationSettings?.();
  } catch {
    // ignore
  }
}

export function getNativeScheduledSummary(): ScheduledSummary | null {
  try {
    const raw = getBridge()?.getScheduledNotificationsSummary?.();
    if (!raw) return null;
    return JSON.parse(raw) as ScheduledSummary;
  } catch {
    return null;
  }
}

let activeWebAudio: HTMLAudioElement | null = null;

export function stopAdhanPreview(): void {
  if (activeWebAudio) {
    try {
      activeWebAudio.pause();
      activeWebAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeWebAudio = null;
  }
  try {
    getBridge()?.stopAdhanPreview?.();
  } catch {
    // ignore
  }
}

export function playAdhanPreview(
  trackId: AdhanTrackId | 'quran_chime',
  soundMode: SalahSoundMode | QuranSoundMode,
  onEnded?: () => void
): boolean {
  stopAdhanPreview();
  if (soundMode === 'silent') return false;

  const bridge = getBridge();
  if (typeof bridge?.previewAdhanSound === 'function') {
    try {
      return bridge.previewAdhanSound(trackId, soundMode);
    } catch {
      // fallback to web audio below
    }
  }

  let file = '/audio/adhan_makkah.mp3';
  if (soundMode === 'short_adhan') {
    file = '/audio/adhan_short.mp3';
  } else if (soundMode === 'chime' || trackId === 'quran_chime') {
    file = '/audio/quran_reminder_chime.mp3';
  } else if (trackId === 'adhan_madinah') {
    file = '/audio/adhan_madinah.mp3';
  } else if (trackId === 'adhan_classic') {
    file = '/audio/adhan_classic.mp3';
  }

  try {
    const audio = new Audio(file);
    activeWebAudio = audio;
    audio.onended = () => {
      if (activeWebAudio === audio) activeWebAudio = null;
      onEnded?.();
    };
    audio.onerror = () => {
      if (activeWebAudio === audio) activeWebAudio = null;
      onEnded?.();
    };
    void audio.play().catch(() => {
      if (activeWebAudio === audio) activeWebAudio = null;
      onEnded?.();
    });
    return true;
  } catch {
    onEnded?.();
    return false;
  }
}

export interface TestNotificationDispatchResult {
  nativeDispatched: boolean;
  title: string;
  body: string;
  targetTab: 'salat' | 'quran';
}

export async function triggerTestNotification(
  slotType: NotificationSlotType,
  delaySeconds: number,
  settings: NotificationSettings
): Promise<TestNotificationDispatchResult> {
  const isMorningQuran = slotType === 'quran_morning';
  const isNightQuran = slotType === 'quran_night';

  let title = '';
  let body = '';
  let targetTab: 'salat' | 'quran' = 'salat';

  if (isMorningQuran) {
    title = settings.quranMorning.customTitle.trim() || DEFAULT_MORNING_QURAN_TITLE;
    body = settings.quranMorning.customBody.trim() || DEFAULT_MORNING_QURAN_BODY;
    targetTab = 'quran';
  } else if (isNightQuran) {
    title = settings.quranNight.customTitle.trim() || DEFAULT_NIGHT_QURAN_TITLE;
    body = settings.quranNight.customBody.trim() || DEFAULT_NIGHT_QURAN_BODY;
    targetTab = 'quran';
  } else {
    const labelMap: Record<PrayerKey, string> = {
      fajr: 'Fajr',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    };
    const pName = labelMap[slotType];
    title = `${pName} Prayer Time`;
    body = `${settings.location.cityName || 'Your Location'} — It is time for ${pName} Salah.`;
    targetTab = 'salat';
  }

  const bridge = getBridge();
  if (typeof bridge?.sendTestNotification === 'function') {
    bridge.sendTestNotification(slotType, delaySeconds);
    return { nativeDispatched: true, title, body, targetTab };
  }

  // Web browser fallback for interactive testing outside APK
  const fireWeb = async () => {
    if (isMorningQuran || isNightQuran) {
      const qCfg = isMorningQuran ? settings.quranMorning : settings.quranNight;
      if (qCfg.soundMode !== 'silent') playAdhanPreview('quran_chime', 'chime');
    } else {
      const pCfg = settings.prayers[slotType];
      if (pCfg.soundMode !== 'silent') playAdhanPreview(pCfg.adhanTrack, pCfg.soundMode);
    }
    if (typeof Notification !== 'undefined') {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }
        if (Notification.permission === 'granted') {
          const n = new Notification(title, { body, icon: '/assets/noor-logo-clean.png' });
          n.onclick = () => {
            window.focus();
            window.dispatchEvent(
              new CustomEvent('noorDeepLink', { detail: { mode: targetTab } })
            );
          };
        }
      } catch {
        // ignore web notification blocked in iframe
      }
    }
  };

  if (delaySeconds <= 0) {
    await fireWeb();
  } else {
    await new Promise<void>((resolve) => {
      window.setTimeout(() => {
        void fireWeb().finally(resolve);
      }, delaySeconds * 1000);
    });
  }

  return { nativeDispatched: false, title, body, targetTab };
}

export function useNotificationSettings(language: ExplanationLanguage) {
  const [settings, setSettings] = useState<NotificationSettings>(() =>
    readStoredNotificationSettings(language)
  );

  // Keep synced with language, location, prayer calculation settings, and cross-tab updates
  useEffect(() => {
    const syncContext = () => {
      const next = readStoredNotificationSettings(language);
      setSettings(next);
      scheduleNativeNotificationSync(JSON.stringify(next), false);
    };

    syncContext();

    const onNotifEvent = (e: Event) => {
      const detail = (e as CustomEvent<NotificationSettings>).detail;
      if (detail) setSettings(detail);
    };
    const onLocationOrPrayerChange = () => syncContext();

    window.addEventListener(SETTINGS_EVENT, onNotifEvent);
    window.addEventListener('noor:location-updated', onLocationOrPrayerChange);
    window.addEventListener('noor:prayer-settings-updated', onLocationOrPrayerChange);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, onNotifEvent);
      window.removeEventListener('noor:location-updated', onLocationOrPrayerChange);
      window.removeEventListener('noor:prayer-settings-updated', onLocationOrPrayerChange);
    };
  }, [language]);

  const updateSettings = useCallback(
    (updater: (prev: NotificationSettings) => NotificationSettings) => {
      setSettings((prev) => saveNotificationSettings(updater(prev), { immediateNativeSync: true }));
    },
    []
  );

  return {
    settings,
    updateSettings,
  };
}
