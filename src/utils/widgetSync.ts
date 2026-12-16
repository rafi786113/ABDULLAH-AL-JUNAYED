/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { calculatePrayerTimes, calculatePrayerWindows, getArabicHijriDate } from './islamicCalculations';
import { readStoredPrayerSettings } from './prayerSettings';
import type { UserLocation } from './useUserLocation';

interface NoorWidgetBridge {
  syncWidgetData?: (jsonPayload: string) => void;
  isWidgetPinSupported?: () => boolean;
  requestPinWidget?: () => boolean;
}

const BANGLA_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
];

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBanglaDigits(val: number): string {
  return String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

/**
 * Revised Bangladesh Bangla Calendar date formatter (Pohela Boishakh = April 14).
 */
export function getBanglaCalendarDate(date: Date = new Date()): {
  day: number;
  monthIndex: number;
  monthName: string;
  year: number;
  banglaLabel: string;
} {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth();
  const gDay = date.getDate();

  const beforePohelaBoishakh = gMonth < 3 || (gMonth === 3 && gDay < 14);
  const banglaYear = beforePohelaBoishakh ? gYear - 594 : gYear - 593;
  const startGregYear = beforePohelaBoishakh ? gYear - 1 : gYear;

  const boishakhUtc = Date.UTC(startGregYear, 3, 14);
  const currentUtc = Date.UTC(gYear, gMonth, gDay);
  const daysElapsed = Math.max(
    0,
    Math.round((currentUtc - boishakhUtc) / 86400000)
  );

  const leapCheckYear = startGregYear + 1;
  const isLeap =
    (leapCheckYear % 4 === 0 && leapCheckYear % 100 !== 0) || leapCheckYear % 400 === 0;
  const monthLengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, isLeap ? 30 : 29, 30];

  let monthIdx = 0;
  let remaining = daysElapsed;
  while (monthIdx < 11 && remaining >= monthLengths[monthIdx]) {
    remaining -= monthLengths[monthIdx];
    monthIdx++;
  }
  const banglaDay = remaining + 1;
  const monthName = BANGLA_MONTHS[monthIdx];

  return {
    day: banglaDay,
    monthIndex: monthIdx,
    monthName,
    year: banglaYear,
    banglaLabel: `${toBanglaDigits(banglaDay)} ${monthName} ${toBanglaDigits(banglaYear)} বঙ্গাব্দ`,
  };
}

function parseFormattedTimeToMinutes(timeStr: string): number {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

function formatRemainingMins(mins: number): string {
  const safe = Math.max(0, mins);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

export function getTargetCalendarDate(
  timezoneOffsetHours: number,
  now: Date = new Date()
): Date {
  const targetUtcDate = new Date(now.getTime() + timezoneOffsetHours * 3600000);
  return new Date(
    targetUtcDate.getUTCFullYear(),
    targetUtcDate.getUTCMonth(),
    targetUtcDate.getUTCDate(),
    targetUtcDate.getUTCHours(),
    targetUtcDate.getUTCMinutes(),
    targetUtcDate.getUTCSeconds()
  );
}

const WIDGET_PRAYER_META: Record<
  'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha',
  { label: string; accent: string }
> = {
  Fajr: { label: 'FAJR · ফজর', accent: '#67E8F9' },
  Sunrise: { label: 'DUHA · চাশত', accent: '#9ADBC8' },
  Dhuhr: { label: 'DHUHR · যোহর', accent: '#FDE68A' },
  Asr: { label: 'ASR · আসর', accent: '#FDBA74' },
  Maghrib: { label: 'MAGHRIB · মাগরিব', accent: '#FB7185' },
  Isha: { label: 'ISHA · ইশা', accent: '#A5B4FC' },
};

export function computeLiveWidgetPreview(
  lat: number,
  lon: number,
  cityName: string,
  now: Date = new Date(),
  ianaTimezone?: string,
  utcOffsetSeconds?: number,
  countryName?: string
) {
  const prayerCfg = readStoredPrayerSettings();
  const customOffsetHours =
    typeof utcOffsetSeconds === 'number' ? utcOffsetSeconds / 3600 : undefined;

  const todayTimes = calculatePrayerTimes(
    lat,
    lon,
    now,
    prayerCfg.asrMethod,
    prayerCfg.fajrAngle,
    prayerCfg.ishaAngle,
    customOffsetHours,
    prayerCfg.ishaIntervalMinutes,
    ianaTimezone
  );
  const windows = calculatePrayerWindows(
    lat,
    lon,
    now,
    prayerCfg.asrMethod,
    prayerCfg.fajrAngle,
    prayerCfg.ishaAngle,
    customOffsetHours,
    prayerCfg.ishaIntervalMinutes,
    ianaTimezone
  );

  const tomorrowDate = new Date(now.getTime() + 86400000);
  const tomorrowTimes = calculatePrayerTimes(
    lat,
    lon,
    tomorrowDate,
    prayerCfg.asrMethod,
    prayerCfg.fajrAngle,
    prayerCfg.ishaAngle,
    customOffsetHours,
    prayerCfg.ishaIntervalMinutes,
    ianaTimezone
  );

  const localNowMin = windows.localHour * 60 + windows.localMinute;
  const todayIftarMin = parseFormattedTimeToMinutes(todayTimes.maghrib);
  const todaySahriMin = parseFormattedTimeToMinutes(todayTimes.fajr);
  const tomorrowIftarMin = parseFormattedTimeToMinutes(tomorrowTimes.maghrib);
  const tomorrowSahriMin = parseFormattedTimeToMinutes(tomorrowTimes.fajr);

  const iftarUpcoming = localNowMin < todayIftarMin;
  const iftarTime = iftarUpcoming ? todayTimes.maghrib : tomorrowTimes.maghrib;
  const iftarRem = iftarUpcoming
    ? todayIftarMin - localNowMin
    : 1440 - localNowMin + tomorrowIftarMin;

  const sahriUpcoming = localNowMin < todaySahriMin;
  const sahriTime = sahriUpcoming ? todayTimes.fajr : tomorrowTimes.fajr;
  const sahriRem = sahriUpcoming
    ? todaySahriMin - localNowMin
    : 1440 - localNowMin + tomorrowSahriMin;

  // Target location's calendar date
  const targetLocalCalendar = getTargetCalendarDate(windows.timezoneOffsetHours, now);

  const isNextIftar = iftarRem <= sahriRem;
  const upcomingLabel = isNextIftar ? 'IFTAR · ইফতার' : 'SAHRI · সাহরি';
  const upcomingLeft = formatRemainingMins(isNextIftar ? iftarRem : sahriRem);

  const fajrStartMin = windows.windows[0]?.startCycleMin ?? todaySahriMin;
  const cycleNowMin = localNowMin < fajrStartMin ? localNowMin + 1440 : localNowMin;
  const activePrayerWin =
    windows.windows.find((w) => cycleNowMin >= w.startCycleMin && cycleNowMin < w.endCycleMin) ||
    windows.windows[windows.windows.length - 1];
  const currentPrayerRem = Math.max(0, activePrayerWin.endCycleMin - cycleNowMin);
  const activeMeta = WIDGET_PRAYER_META[activePrayerWin.key] || WIDGET_PRAYER_META.Isha;

  const hijriInfo = getArabicHijriDate(targetLocalCalendar, {
    latitude: lat,
    longitude: lon,
    countryName,
  });

  return {
    timeLabel: windows.localTimeFormatted.replace(/^0/, ''),
    cityLabel: cityName || 'Khulna',
    hijriArabic: hijriInfo.arabicLabel,
    hijriLocale: hijriInfo.locale,
    hijriIsRtl: hijriInfo.isRtl,
    banglaDate: getBanglaCalendarDate(targetLocalCalendar).banglaLabel,
    iftarTime,
    iftarLeft: formatRemainingMins(iftarRem),
    sahriTime,
    sahriLeft: formatRemainingMins(sahriRem),
    isNextIftar,
    upcomingLabel,
    upcomingLeft,
    currentPrayerKey: activePrayerWin.key,
    currentPrayerLabel: activeMeta.label,
    currentPrayerLeft: formatRemainingMins(currentPrayerRem),
    currentPrayerAccent: activeMeta.accent,
  };
}

function getWidgetBridge(): NoorWidgetBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as Window & { NoorCompass?: NoorWidgetBridge }).NoorCompass;
}

let lastSyncedWidgetPayload = '';
let pendingWidgetPayload = '';
let widgetSyncTimer: number | null = null;

export function syncNativeWidgetWithLocation(
  loc: Pick<
    UserLocation,
    | 'latitude'
    | 'longitude'
    | 'cityName'
    | 'areaName'
    | 'displayName'
    | 'source'
    | 'countryName'
    | 'timezone'
    | 'utcOffsetSeconds'
  >
) {
  try {
    const bridge = getWidgetBridge();
    if (!bridge?.syncWidgetData) return;
    const rawLabel =
      loc.areaName &&
      loc.cityName &&
      loc.areaName.toLowerCase() !== loc.cityName.toLowerCase()
        ? `${loc.areaName}, ${loc.cityName}`
        : loc.areaName || loc.cityName || loc.displayName?.split(',')[0] || 'Khulna';
    const city = rawLabel.length > 28 ? (loc.cityName || rawLabel.slice(0, 28)) : rawLabel;
    const payload = JSON.stringify({
      lat: loc.latitude,
      lon: loc.longitude,
      city,
      source: loc.source || 'gps',
      country: loc.countryName || '',
      timezone: loc.timezone || '',
      utcOffsetSeconds:
        typeof loc.utcOffsetSeconds === 'number' ? loc.utcOffsetSeconds : null,
    });
    if (payload === lastSyncedWidgetPayload || payload === pendingWidgetPayload) return;
    pendingWidgetPayload = payload;
    if (widgetSyncTimer !== null) {
      window.clearTimeout(widgetSyncTimer);
    }
    widgetSyncTimer = window.setTimeout(() => {
      widgetSyncTimer = null;
      const toSend = pendingWidgetPayload;
      if (!toSend || toSend === lastSyncedWidgetPayload) return;
      try {
        const b = getWidgetBridge();
        if (b?.syncWidgetData) {
          lastSyncedWidgetPayload = toSend;
          b.syncWidgetData(toSend);
        }
      } catch {
        // ignore bridge sync errors outside APK
      }
    }, 650);
  } catch {
    // ignore bridge sync errors outside APK
  }
}

export function hasNativeWidgetBridge(): boolean {
  const bridge = getWidgetBridge();
  return typeof bridge?.requestPinWidget === 'function';
}

export function canRequestPinWidget(): boolean {
  try {
    const bridge = getWidgetBridge();
    if (typeof bridge?.isWidgetPinSupported === 'function') {
      return bridge.isWidgetPinSupported();
    }
    return false;
  } catch {
    return false;
  }
}

export function requestPinNativeWidget(): boolean {
  try {
    const bridge = getWidgetBridge();
    if (typeof bridge?.requestPinWidget === 'function') {
      return bridge.requestPinWidget();
    }
  } catch {
    // ignore
  }
  return false;
}
