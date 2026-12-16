/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AsrMadhhab } from './prayerSettings.ts';

export type HijriCalendarMode = 'location_auto' | 'umm_al_qura' | 'local_sighting';

// Coordinates of the Holy Kaaba in Makkah al-Mukarramah
export const KAABA_COORDS = {
  latitude: 21.422487,
  longitude: 39.826206,
};

export interface Coordinates {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

export interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  tahajjud: string;
  nextPrayer: {
    name: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
    time: string;
    remainingMinutes: number;
  };
}

/**
 * Calculates the Qibla bearing (direction to the Kaaba) in degrees from True North (0°-360°)
 */
export function calculateQiblaBearing(lat: number, lon: number): number {
  const phi1 = (lat * Math.PI) / 180;
  const phi2 = (KAABA_COORDS.latitude * Math.PI) / 180;
  const deltaLambda = ((KAABA_COORDS.longitude - lon) * Math.PI) / 180;

  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

  let qiblaRad = Math.atan2(y, x);
  let qiblaDeg = (qiblaRad * 180) / Math.PI;

  return (qiblaDeg + 360) % 360;
}

/**
 * Calculates the great-circle distance to the Kaaba in kilometers
 */
export function calculateDistanceToKaaba(lat: number, lon: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((KAABA_COORDS.latitude - lat) * Math.PI) / 180;
  const dLon = ((KAABA_COORDS.longitude - lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((KAABA_COORDS.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getUtcOffsetHoursForTimezone(ianaTz: string, date: Date = new Date()): number | undefined {
  try {
    if (!ianaTz || typeof Intl === 'undefined' || !Intl.DateTimeFormat) return undefined;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTz,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    if (tzPart === 'GMT' || tzPart === 'UTC') return 0;
    const m = tzPart.match(/([+-])(\d{1,2})(?::?(\d{2}))?/);
    if (!m) return undefined;
    const sign = m[1] === '-' ? -1 : 1;
    const hours = parseInt(m[2], 10);
    const mins = m[3] ? parseInt(m[3], 10) : 0;
    return sign * (hours + mins / 60);
  } catch {
    return undefined;
  }
}

export function resolveTimezoneOffsetHours(
  lat: number,
  lon: number,
  date: Date = new Date(),
  customTimezoneOffsetHours?: number,
  ianaTimezone?: string
): number {
  if (customTimezoneOffsetHours !== undefined && !isNaN(customTimezoneOffsetHours)) {
    return customTimezoneOffsetHours;
  }
  if (ianaTimezone) {
    const tzOffset = getUtcOffsetHoursForTimezone(ianaTimezone, date);
    if (tzOffset !== undefined) return tzOffset;
  }
  if (lat >= 20.5 && lat <= 26.75 && lon >= 88.0 && lon <= 92.75) {
    return 6;
  }
  const deviceOffset = -date.getTimezoneOffset() / 60;
  const estimatedSolarOffset = Math.round(lon / 15) || 0;
  return Math.abs(deviceOffset - estimatedSolarOffset) > 2.0
    ? estimatedSolarOffset
    : deviceOffset;
}

/**
 * Robust Astronomical Prayer Times Calculation
 */
export function calculatePrayerTimes(
  lat: number,
  lon: number,
  date: Date = new Date(),
  asrMethod: 'standard' | 'hanafi' = 'hanafi',
  fajrAngle: number = 18.0,
  ishaAngle: number = 18.0,
  customTimezoneOffsetHours?: number,
  ishaIntervalMinutes?: number,
  ianaTimezone?: string
): PrayerTimes {
  const timezoneOffsetHours = resolveTimezoneOffsetHours(
    lat,
    lon,
    date,
    customTimezoneOffsetHours,
    ianaTimezone
  );

  const dayOfYear = getDayOfYearInOffset(date, timezoneOffsetHours);

  // Solar declination & Equation of Time
  const B = ((360 / 365) * (dayOfYear - 81) * Math.PI) / 180;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // in minutes
  const declination = 23.45 * Math.sin(B); // in degrees

  const latRad = (lat * Math.PI) / 180;
  const decRad = (declination * Math.PI) / 180;

  // Solar Noon (Dhuhr) in local hours
  const solarNoonUtc = 12 - (lon / 15) - (eot / 60);
  const dhuhrHours = solarNoonUtc + timezoneOffsetHours;

  // Hour angle helper (returns NaN when sun never reaches target altitude/depression)
  const hourAngle = (angle: number): number => {
    const angleRad = (angle * Math.PI) / 180;
    const cosHA =
      (Math.sin(angleRad) - Math.sin(latRad) * Math.sin(decRad)) /
      (Math.cos(latRad) * Math.cos(decRad));
    if (cosHA > 1 || cosHA < -1) return Number.NaN;
    return (Math.acos(cosHA) * 180) / Math.PI / 15;
  };

  // Sunrise / Sunset (Sun angle = -0.833° for refraction and semi-diameter)
  const rawSunriseSunsetHA = hourAngle(-0.833);
  const sunriseSunsetHA = Number.isNaN(rawSunriseSunsetHA) ? 6 : rawSunriseSunsetHA;
  const sunriseHours = dhuhrHours - sunriseSunsetHA;
  const sunsetHours = dhuhrHours + sunriseSunsetHA;
  const nightDuration = Math.max(0, 24 - 2 * sunriseSunsetHA);

  // Fajr & Isha (Angle-Based high-latitude rule when twilight does not occur)
  const fajrHA = hourAngle(-fajrAngle);
  const fajrHours = Number.isNaN(fajrHA)
    ? sunriseHours - (fajrAngle / 60) * nightDuration
    : dhuhrHours - fajrHA;

  const ishaHA = hourAngle(-ishaAngle);
  const ishaHours =
    ishaIntervalMinutes !== undefined && ishaIntervalMinutes > 0
      ? sunsetHours + ishaIntervalMinutes / 60
      : Number.isNaN(ishaHA)
        ? sunsetHours + (ishaAngle / 60) * nightDuration
        : dhuhrHours + ishaHA;

  // Asr calculation
  const shadowFactor = asrMethod === 'hanafi' ? 2 : 1;
  const asrAltitude =
    (Math.atan(1 / (shadowFactor + Math.tan(Math.abs(latRad - decRad)))) * 180) / Math.PI;
  const rawAsrHA = hourAngle(asrAltitude);
  const asrHA = Number.isNaN(rawAsrHA) ? sunriseSunsetHA * 0.5 : rawAsrHA;
  const asrHours = dhuhrHours + asrHA;

  // Tahajjud (middle of last third of night: between Sunset and Fajr)
  const nightLength = (((fajrHours - sunsetHours) % 24) + 24) % 24;
  const tahajjudHours = (((sunsetHours + (nightLength * 5) / 6) % 24) + 24) % 24;

  const formatTime = (hours: number) => {
    const totalMinutes = Math.round(hours * 60);
    const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalizedMinutes / 60);
    const m = normalizedMinutes % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  const toMinutes = (hours: number) => {
    return Math.round((((hours * 60) % 1440) + 1440) % 1440);
  };

  // Compute current time in the target city's timezone
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const nowMinutes = ((utcMinutes + Math.round(timezoneOffsetHours * 60)) % 1440 + 1440) % 1440;

  const prayersList: Array<{ name: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'; minutes: number; timeStr: string }> = [
    { name: 'Fajr', minutes: toMinutes(fajrHours), timeStr: formatTime(fajrHours) },
    { name: 'Sunrise', minutes: toMinutes(sunriseHours), timeStr: formatTime(sunriseHours) },
    { name: 'Dhuhr', minutes: toMinutes(dhuhrHours), timeStr: formatTime(dhuhrHours) },
    { name: 'Asr', minutes: toMinutes(asrHours), timeStr: formatTime(asrHours) },
    { name: 'Maghrib', minutes: toMinutes(sunsetHours), timeStr: formatTime(sunsetHours) },
    { name: 'Isha', minutes: toMinutes(ishaHours), timeStr: formatTime(ishaHours) },
  ];

  let nextPrayer = prayersList.find((p) => p.minutes > nowMinutes);
  let remainingMinutes = 0;

  if (!nextPrayer) {
    // Next is tomorrow's Fajr
    nextPrayer = prayersList[0];
    remainingMinutes = 1440 - nowMinutes + nextPrayer.minutes;
  } else {
    remainingMinutes = nextPrayer.minutes - nowMinutes;
  }

  return {
    fajr: formatTime(fajrHours),
    sunrise: formatTime(sunriseHours),
    dhuhr: formatTime(dhuhrHours),
    asr: formatTime(asrHours),
    maghrib: formatTime(sunsetHours),
    isha: formatTime(ishaHours),
    tahajjud: formatTime(tahajjudHours),
    nextPrayer: {
      name: nextPrayer.name,
      time: nextPrayer.timeStr,
      remainingMinutes,
    },
  };
}

export type PrayerPhaseKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerWindowSegment {
  key: PrayerPhaseKey;
  isObligatory: boolean;
  startMinOfDay: number;
  endMinOfDay: number;
  startCycleMin: number;
  endCycleMin: number;
  startFrac: number; // 0..1 across 24h Fajr-to-Fajr cycle
  endFrac: number;   // 0..1 across 24h Fajr-to-Fajr cycle
  startTime: string;
  endTime: string;
}

export interface PrayerWindowsSummary {
  windows: PrayerWindowSegment[];
  activeWindow: PrayerWindowSegment;
  cycleProgress: number; // 0..1 along Fajr-to-next-Fajr cycle
  remainingMinutesInWindow: number;
  remainingSecondsInWindow: number;
  localHour: number;
  localMinute: number;
  localSecond: number;
  localTimeFormatted: string;
  timezoneOffsetHours: number;
  fajrTime: string;
  sunriseTime: string;
  maghribTime: string;
  ishaTime: string;
}

export function calculatePrayerWindows(
  lat: number,
  lon: number,
  date: Date = new Date(),
  asrMethod: 'standard' | 'hanafi' = 'hanafi',
  fajrAngle: number = 18.0,
  ishaAngle: number = 18.0,
  customTimezoneOffsetHours?: number,
  ishaIntervalMinutes?: number,
  ianaTimezone?: string
): PrayerWindowsSummary {
  const timezoneOffsetHours = resolveTimezoneOffsetHours(
    lat,
    lon,
    date,
    customTimezoneOffsetHours,
    ianaTimezone
  );

  const dayOfYear = getDayOfYearInOffset(date, timezoneOffsetHours);
  const B = ((360 / 365) * (dayOfYear - 81) * Math.PI) / 180;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const declination = 23.45 * Math.sin(B);

  const latRad = (lat * Math.PI) / 180;
  const decRad = (declination * Math.PI) / 180;

  const solarNoonUtc = 12 - lon / 15 - eot / 60;
  const dhuhrHours = solarNoonUtc + timezoneOffsetHours;

  const hourAngle = (angle: number): number => {
    const angleRad = (angle * Math.PI) / 180;
    const cosHA =
      (Math.sin(angleRad) - Math.sin(latRad) * Math.sin(decRad)) /
      (Math.cos(latRad) * Math.cos(decRad));
    if (cosHA > 1 || cosHA < -1) return Number.NaN;
    return (Math.acos(cosHA) * 180) / Math.PI / 15;
  };

  const rawSunriseSunsetHA = hourAngle(-0.833);
  const sunriseSunsetHA = Number.isNaN(rawSunriseSunsetHA) ? 6 : rawSunriseSunsetHA;
  const sunriseHours = dhuhrHours - sunriseSunsetHA;
  const sunsetHours = dhuhrHours + sunriseSunsetHA;
  const nightDuration = Math.max(0, 24 - 2 * sunriseSunsetHA);

  const fajrHA = hourAngle(-fajrAngle);
  const fajrHours = Number.isNaN(fajrHA)
    ? sunriseHours - (fajrAngle / 60) * nightDuration
    : dhuhrHours - fajrHA;

  const ishaHA = hourAngle(-ishaAngle);
  const ishaHours =
    ishaIntervalMinutes !== undefined && ishaIntervalMinutes > 0
      ? sunsetHours + ishaIntervalMinutes / 60
      : Number.isNaN(ishaHA)
        ? sunsetHours + (ishaAngle / 60) * nightDuration
        : dhuhrHours + ishaHA;

  const shadowFactor = asrMethod === 'hanafi' ? 2 : 1;
  const asrAltitude =
    (Math.atan(1 / (shadowFactor + Math.tan(Math.abs(latRad - decRad)))) * 180) / Math.PI;
  const rawAsrHA = hourAngle(asrAltitude);
  const asrHA = Number.isNaN(rawAsrHA) ? sunriseSunsetHA * 0.5 : rawAsrHA;
  const asrHours = dhuhrHours + asrHA;

  const formatTime = (hours: number) => {
    const totalMinutes = Math.round(hours * 60);
    const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalizedMinutes / 60);
    const m = normalizedMinutes % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  const toMinutes = (hours: number) => Math.round((((hours * 60) % 1440) + 1440) % 1440);

  const fajrMin = toMinutes(fajrHours);
  const sunriseMin = toMinutes(sunriseHours);
  const dhuhrMin = toMinutes(dhuhrHours);
  const asrMin = toMinutes(asrHours);
  const maghribMin = toMinutes(sunsetHours);
  const ishaMin = toMinutes(ishaHours);

  const toCycle = (m: number) => (m < fajrMin ? m + 1440 : m);

  const fajrCycle = fajrMin;
  const sunriseCycle = Math.max(fajrCycle + 1, toCycle(sunriseMin));
  const dhuhrCycle = Math.max(sunriseCycle + 1, toCycle(dhuhrMin));
  const asrCycle = Math.max(dhuhrCycle + 1, toCycle(asrMin));
  const maghribCycle = Math.max(asrCycle + 1, toCycle(maghribMin));
  const ishaCycle = Math.max(maghribCycle + 1, toCycle(ishaMin));
  const nextFajrCycle = fajrMin + 1440;

  const rawSegments: Array<{
    key: PrayerPhaseKey;
    isObligatory: boolean;
    startMinOfDay: number;
    endMinOfDay: number;
    startCycleMin: number;
    endCycleMin: number;
    startTime: string;
    endTime: string;
  }> = [
    {
      key: 'Fajr',
      isObligatory: true,
      startMinOfDay: fajrMin,
      endMinOfDay: sunriseMin,
      startCycleMin: fajrCycle,
      endCycleMin: sunriseCycle,
      startTime: formatTime(fajrHours),
      endTime: formatTime(sunriseHours),
    },
    {
      key: 'Sunrise',
      isObligatory: false,
      startMinOfDay: sunriseMin,
      endMinOfDay: dhuhrMin,
      startCycleMin: sunriseCycle,
      endCycleMin: dhuhrCycle,
      startTime: formatTime(sunriseHours),
      endTime: formatTime(dhuhrHours),
    },
    {
      key: 'Dhuhr',
      isObligatory: true,
      startMinOfDay: dhuhrMin,
      endMinOfDay: asrMin,
      startCycleMin: dhuhrCycle,
      endCycleMin: asrCycle,
      startTime: formatTime(dhuhrHours),
      endTime: formatTime(asrHours),
    },
    {
      key: 'Asr',
      isObligatory: true,
      startMinOfDay: asrMin,
      endMinOfDay: maghribMin,
      startCycleMin: asrCycle,
      endCycleMin: maghribCycle,
      startTime: formatTime(asrHours),
      endTime: formatTime(sunsetHours),
    },
    {
      key: 'Maghrib',
      isObligatory: true,
      startMinOfDay: maghribMin,
      endMinOfDay: ishaMin,
      startCycleMin: maghribCycle,
      endCycleMin: ishaCycle,
      startTime: formatTime(sunsetHours),
      endTime: formatTime(ishaHours),
    },
    {
      key: 'Isha',
      isObligatory: true,
      startMinOfDay: ishaMin,
      endMinOfDay: fajrMin,
      startCycleMin: ishaCycle,
      endCycleMin: nextFajrCycle,
      startTime: formatTime(ishaHours),
      endTime: formatTime(fajrHours),
    },
  ];

  const windows: PrayerWindowSegment[] = rawSegments.map((seg) => ({
    ...seg,
    startFrac: (seg.startCycleMin - fajrCycle) / 1440,
    endFrac: (seg.endCycleMin - fajrCycle) / 1440,
  }));

  // Compute target location's exact local time with seconds
  const utcTotalSec =
    date.getUTCHours() * 3600 + date.getUTCMinutes() * 60 + date.getUTCSeconds();
  const offsetSec = Math.round(timezoneOffsetHours * 3600);
  const localSecOfDay = ((utcTotalSec + offsetSec) % 86400 + 86400) % 86400;

  const localHour = Math.floor(localSecOfDay / 3600);
  const localMinute = Math.floor((localSecOfDay % 3600) / 60);
  const localSecond = localSecOfDay % 60;
  const nowFractionalMin = localSecOfDay / 60;

  const ampm = localHour >= 12 ? 'PM' : 'AM';
  const displayH = localHour % 12 === 0 ? 12 : localHour % 12;
  const localTimeFormatted = `${String(displayH).padStart(2, '0')}:${String(localMinute).padStart(2, '0')} ${ampm}`;

  const cycleNow = nowFractionalMin < fajrCycle ? nowFractionalMin + 1440 : nowFractionalMin;
  const cycleProgress = Math.min(1, Math.max(0, (cycleNow - fajrCycle) / 1440));

  const activeWindow =
    windows.find((w) => cycleNow >= w.startCycleMin && cycleNow < w.endCycleMin) ||
    windows[windows.length - 1];

  const remainingSecondsInWindow = Math.max(
    0,
    Math.round((activeWindow.endCycleMin - cycleNow) * 60)
  );
  const remainingMinutesInWindow = Math.ceil(remainingSecondsInWindow / 60);

  return {
    windows,
    activeWindow,
    cycleProgress,
    remainingMinutesInWindow,
    remainingSecondsInWindow,
    localHour,
    localMinute,
    localSecond,
    localTimeFormatted,
    timezoneOffsetHours,
    fajrTime: formatTime(fajrHours),
    sunriseTime: formatTime(sunriseHours),
    maghribTime: formatTime(sunsetHours),
    ishaTime: formatTime(ishaHours),
  };
}

export type HijriScriptLocale = 'bn' | 'ur' | 'ar' | 'en' | 'id' | 'ms' | 'tr' | 'fa';

const ARABIC_HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

const BENGALI_HIJRI_MONTHS = [
  'মহররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জুমাদাল উলা',
  'জুমাদাস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

const URDU_HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربیع الاول',
  'ربیع الثانی',
  'جمادی الاولیٰ',
  'جمادی الثانیہ',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذوالقعدہ',
  'ذوالحجہ',
];

const ENGLISH_HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
];

const INDONESIAN_HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  'Dzulqaidah',
  'Dzulhijjah',
];

const MALAY_HIJRI_MONTHS = [
  'Muharam',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jamadilawal',
  'Jamadilakhir',
  'Rejab',
  'Syaaban',
  'Ramadan',
  'Syawal',
  'Zulkaedah',
  'Zulhijjah',
];

const TURKISH_HIJRI_MONTHS = [
  'Muharrem',
  'Safer',
  'Rebiülevvel',
  'Rebiülahir',
  'Cemaziyelevvel',
  'Cemaziyelahir',
  'Recep',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
];

const PERSIAN_HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربیع‌الاول',
  'ربیع‌الثانی',
  'جمادی‌الاول',
  'جمادی‌الثانی',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذیقعده',
  'ذیحجه',
];

function toArabicIndicDigits(value: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

function toBengaliDigits(value: number | string): string {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

function toExtendedArabicIndicDigits(value: number | string): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

export interface HijriLocationContext {
  latitude?: number;
  longitude?: number;
  countryName?: string;
  mode?: HijriCalendarMode;
  dayOffset?: number;
}

export interface LocalizedHijriDateResult {
  day: number;
  monthIndex: number;
  monthName: string;
  year: number;
  arabicLabel: string;
  localizedLabel: string;
  pureArabicLabel: string;
  locale: HijriScriptLocale;
  isRtl: boolean;
}

export function resolveHijriScriptLocale(context?: HijriLocationContext): HijriScriptLocale {
  const country = (context?.countryName || '').trim().toLowerCase();
  if (country) {
    if (country.includes('bangladesh') || country.includes('বাংলাদেশ')) {
      return 'bn';
    }
    if (country.includes('pakistan') || country.includes('پاکستان')) {
      return 'ur';
    }
    if (
      country.includes('saudi') ||
      country.includes('السعودية') ||
      country.includes('سৌদি') ||
      country.includes('united arab emirates') ||
      country === 'uae' ||
      country.includes('الإمارات') ||
      country.includes('qatar') ||
      country.includes('قطر') ||
      country.includes('kuwait') ||
      country.includes('الكويت') ||
      country.includes('bahrain') ||
      country.includes('البحرين') ||
      country.includes('oman') ||
      country.includes('عمان') ||
      country.includes('yemen') ||
      country.includes('اليمن') ||
      country.includes('jordan') ||
      country.includes('الأردن') ||
      country.includes('palestine') ||
      country.includes('فلسطين') ||
      country.includes('iraq') ||
      country.includes('العراق') ||
      country.includes('syria') ||
      country.includes('سوريا') ||
      country.includes('lebanon') ||
      country.includes('لبنان') ||
      country.includes('egypt') ||
      country.includes('مصر') ||
      country.includes('morocco') ||
      country.includes('المغرب') ||
      country.includes('algeria') ||
      country.includes('الجزائر') ||
      country.includes('tunisia') ||
      country.includes('تونس') ||
      country.includes('libya') ||
      country.includes('ليبيا') ||
      country.includes('sudan') ||
      country.includes('السودان') ||
      country.includes('mauritania') ||
      country.includes('somalia') ||
      country.includes('djibouti') ||
      country.includes('comoros')
    ) {
      return 'ar';
    }
    if (country.includes('indonesia') || country.includes('brunei')) {
      return 'id';
    }
    if (country.includes('malaysia') || country.includes('singapore')) {
      return 'ms';
    }
    if (country.includes('turkey') || country.includes('türkiye')) {
      return 'tr';
    }
    if (country.includes('iran') || country.includes('afghanistan')) {
      return 'fa';
    }
    return 'en';
  }

  const lat = context?.latitude;
  const lon = context?.longitude;
  if (typeof lat === 'number' && typeof lon === 'number' && !isNaN(lat) && !isNaN(lon)) {
    // Bangladesh coordinate envelope
    if (lat >= 20.6 && lat <= 26.7 && lon >= 88.0 && lon <= 92.7) {
      return 'bn';
    }
    // Pakistan core coordinate envelope
    if (lat >= 23.6 && lat <= 37.1 && lon >= 60.8 && lon <= 74.8) {
      return 'ur';
    }
    // Saudi Arabia, GCC & core Arab Levant/Egypt envelope
    if (
      (lat >= 12.5 && lat <= 33.5 && lon >= 34.4 && lon <= 60.0) ||
      (lat >= 22.0 && lat <= 31.8 && lon >= 24.7 && lon < 34.4)
    ) {
      return 'ar';
    }
    // Turkey
    if (lat >= 35.8 && lat <= 42.1 && lon >= 26.0 && lon <= 44.8) {
      return 'tr';
    }
    // Indonesia
    if (lat >= -11.0 && lat <= 6.1 && lon >= 95.0 && lon <= 141.0) {
      return 'id';
    }
    // Malaysia
    if (lat >= 0.8 && lat <= 7.4 && lon >= 99.6 && lon <= 119.3) {
      return 'ms';
    }
  }

  return context ? 'en' : 'bn';
}

function formatLocalizedHijriParts(
  day: number,
  monthIdx: number,
  year: number,
  locale: HijriScriptLocale
): { monthName: string; label: string; isRtl: boolean } {
  switch (locale) {
    case 'bn': {
      const monthName = BENGALI_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${toBengaliDigits(day)} ${monthName} ${toBengaliDigits(year)} হিজরি`,
        isRtl: false,
      };
    }
    case 'ur': {
      const monthName = URDU_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${toExtendedArabicIndicDigits(day)} ${monthName} ${toExtendedArabicIndicDigits(year)} ھ`,
        isRtl: true,
      };
    }
    case 'fa': {
      const monthName = PERSIAN_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${toExtendedArabicIndicDigits(day)} ${monthName} ${toExtendedArabicIndicDigits(year)} هـ.ق`,
        isRtl: true,
      };
    }
    case 'ar': {
      const monthName = ARABIC_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${toArabicIndicDigits(day)} ${monthName} ${toArabicIndicDigits(year)} هـ`,
        isRtl: true,
      };
    }
    case 'id': {
      const monthName = INDONESIAN_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${day} ${monthName} ${year} H`,
        isRtl: false,
      };
    }
    case 'ms': {
      const monthName = MALAY_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${day} ${monthName} ${year} H`,
        isRtl: false,
      };
    }
    case 'tr': {
      const monthName = TURKISH_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${day} ${monthName} ${year} H`,
        isRtl: false,
      };
    }
    case 'en':
    default: {
      const monthName = ENGLISH_HIJRI_MONTHS[monthIdx];
      return {
        monthName,
        label: `${day} ${monthName} ${year} AH`,
        isRtl: false,
      };
    }
  }
}

const HIJRI_LOCATION_CACHE = new Map<string, LocalizedHijriDateResult>();

let ummAlQuraFormatter: Intl.DateTimeFormat | null | undefined;

function getUmmAlQuraFormatter(): Intl.DateTimeFormat | null {
  if (ummAlQuraFormatter !== undefined) return ummAlQuraFormatter;
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const resolved = fmt.resolvedOptions().calendar || '';
    if (resolved.includes('islamic')) {
      ummAlQuraFormatter = fmt;
      return fmt;
    }
  } catch {
    // fallback below
  }
  ummAlQuraFormatter = null;
  return null;
}

function getTabularHijriParts(year: number, monthZeroBased: number, day: number) {
  let m = monthZeroBased + 1;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524;

  const iyear = 10631 / 30;
  const epochastro = 1948084;
  const shift1 = 8.01 / 60;

  let z = jd - epochastro;
  const cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const hijriYear = 30 * cyc + j;
  z = z - Math.floor(j * iyear + shift1);
  let hijriMonth = Math.floor((z + 28.5001) / 29.5);
  if (hijriMonth === 13) hijriMonth = 12;
  const hijriDay = Math.max(1, z - Math.floor(29.5001 * hijriMonth - 29));

  return { day: hijriDay, month: Math.max(1, Math.min(12, hijriMonth)), year: hijriYear };
}

function getUmmAlQuraPartsUtc(utcNoonMs: number): { day: number; month: number; year: number } {
  const fmt = getUmmAlQuraFormatter();
  const dt = new Date(utcNoonMs);
  if (fmt) {
    try {
      const parts = fmt.formatToParts(dt);
      const day = Number(parts.find((p) => p.type === 'day')?.value);
      const month = Number(parts.find((p) => p.type === 'month')?.value);
      const year = Number(parts.find((p) => p.type === 'year')?.value);
      if (day >= 1 && day <= 30 && month >= 1 && month <= 12 && year > 1000) {
        return { day, month, year };
      }
    } catch {
      // fallback below
    }
  }
  return getTabularHijriParts(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function isUmmAlQuraCountryOrZone(context?: HijriLocationContext): boolean {
  if (!context) return false;
  const country = (context.countryName || '').trim().toLowerCase();
  if (country) {
    if (
      country.includes('saudi') ||
      country.includes('السعودية') ||
      country.includes('سৌদি') ||
      country.includes('united arab emirates') ||
      country === 'uae' ||
      country.includes('qatar') ||
      country.includes('kuwait') ||
      country.includes('bahrain') ||
      country.includes('yemen') ||
      country.includes('jordan') ||
      country.includes('palestine') ||
      country.includes('iraq') ||
      country.includes('turkey') ||
      country.includes('türkiye')
    ) {
      return true;
    }
    if (
      country.includes('bangladesh') ||
      country.includes('বাংলাদেশ') ||
      country.includes('india') ||
      country.includes('pakistan') ||
      country.includes('nigeria') ||
      country.includes('united states') ||
      country === 'usa' ||
      country === 'us' ||
      country.includes('united kingdom') ||
      country === 'uk' ||
      country.includes('malaysia') ||
      country.includes('indonesia') ||
      country.includes('oman') ||
      country.includes('morocco') ||
      country.includes('egypt')
    ) {
      return false;
    }
  }

  const lat = context.latitude;
  const lon = context.longitude;
  if (typeof lat === 'number' && typeof lon === 'number' && !isNaN(lat) && !isNaN(lon)) {
    const inOman = lat >= 16.5 && lat <= 26.4 && lon >= 52.0 && lon <= 60.0;
    const inSaudiCore = lat >= 16.0 && lat <= 32.5 && lon >= 34.4 && lon <= 56.0;
    if (inSaudiCore && !inOman) {
      return true;
    }
  }
  return false;
}

function julianDayFromUtc(year: number, month: number, day: number, utcHours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utcHours / 24 +
    B -
    1524.5
  );
}

function getLocalSunsetUtcHours(
  year: number,
  month: number,
  day: number,
  latDeg: number,
  lonDeg: number
): number {
  const safeLat = Math.max(-60, Math.min(60, latDeg));
  const d0 = Date.UTC(year, month - 1, day);
  const doy = Math.floor((d0 - Date.UTC(year, 0, 0)) / 86400000);
  const B = ((360 / 365) * (doy - 81) * Math.PI) / 180;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const dec = 23.45 * Math.sin(B);
  const latRad = (safeLat * Math.PI) / 180;
  const decRad = (dec * Math.PI) / 180;
  const solarNoonUtc = 12 - lonDeg / 15 - eot / 60;
  const cosHA =
    (Math.sin((-0.833 * Math.PI) / 180) - Math.sin(latRad) * Math.sin(decRad)) /
    (Math.cos(latRad) * Math.cos(decRad));
  const ha =
    cosHA > 1 || cosHA < -1 ? 6 : (Math.acos(cosHA) * 180) / Math.PI / 15;
  return solarNoonUtc + ha;
}

/**
 * Computes Odeh (2004) topocentric lunar crescent visibility value V at local sunset.
 * V >= 2.0 indicates naked-eye visibility under clear conditions.
 */
function computeOdehVisibilityAtSunset(
  utcNoonMs: number,
  latDeg: number,
  lonDeg: number
): number {
  const safeLat = Math.max(-60, Math.min(60, latDeg));
  const dt = new Date(utcNoonMs);
  const year = dt.getUTCFullYear();
  const month = dt.getUTCMonth() + 1;
  const day = dt.getUTCDate();

  const sunsetUtc = getLocalSunsetUtcHours(year, month, day, safeLat, lonDeg);
  const jd = julianDayFromUtc(year, month, day, sunsetUtc);
  const T = (jd - 2451545.0) / 36525.0;
  const rad = Math.PI / 180;

  const L0 = (280.46646 + 36000.76983 * T) % 360;
  const M = (357.52911 + 35999.05029 * T) % 360;
  const C =
    (1.914602 - 0.004817 * T) * Math.sin(M * rad) +
    0.019993 * Math.sin(2 * M * rad);
  const sunLon = (L0 + C) % 360;
  const eps = 23.439291 - 0.0130042 * T;
  const sunRa = Math.atan2(
    Math.cos(eps * rad) * Math.sin(sunLon * rad),
    Math.cos(sunLon * rad)
  );
  const sunDec = Math.asin(Math.sin(eps * rad) * Math.sin(sunLon * rad));

  const Lp = (218.3164477 + 481267.88123421 * T) % 360;
  const D = (297.8501921 + 445267.1114034 * T) % 360;
  const Mp = (134.9633964 + 477198.8675055 * T) % 360;
  const F = (93.272095 + 483202.0175233 * T) % 360;

  const dLon =
    6.288774 * Math.sin(Mp * rad) +
    1.274027 * Math.sin((2 * D - Mp) * rad) +
    0.658314 * Math.sin(2 * D * rad) +
    0.213618 * Math.sin(2 * Mp * rad) -
    0.185116 * Math.sin(M * rad) -
    0.114332 * Math.sin(2 * F * rad);
  const dLat =
    5.128122 * Math.sin(F * rad) +
    0.280602 * Math.sin((Mp + F) * rad) +
    0.277693 * Math.sin((Mp - F) * rad) +
    0.173237 * Math.sin((2 * D - F) * rad);

  const moonLon = Lp + dLon;
  const moonLat = dLat;
  const moonDistKm =
    385000.56 -
    20905.355 * Math.cos(Mp * rad) -
    3699.111 * Math.cos((2 * D - Mp) * rad) -
    2955.968 * Math.cos(2 * D * rad);

  const ml = moonLon * rad;
  const mb = moonLat * rad;
  const e = eps * rad;
  const moonRa = Math.atan2(
    Math.sin(ml) * Math.cos(e) - Math.tan(mb) * Math.sin(e),
    Math.cos(ml)
  );
  const moonDec = Math.asin(
    Math.sin(mb) * Math.cos(e) + Math.cos(mb) * Math.sin(e) * Math.sin(ml)
  );

  const gmst = (280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360;
  const lst = (gmst + lonDeg) * rad;
  const phi = safeLat * rad;

  const altitude = (ra: number, dec: number) => {
    const H = lst - ra;
    return (
      Math.asin(
        Math.sin(phi) * Math.sin(dec) +
          Math.cos(phi) * Math.cos(dec) * Math.cos(H)
      ) / rad
    );
  };

  const sunAlt = altitude(sunRa, sunDec);
  const moonAltGeo = altitude(moonRa, moonDec);
  const parallax = Math.asin(6378.14 / moonDistKm) / rad;
  const moonAltTopo = moonAltGeo - parallax * Math.cos(moonAltGeo * rad);
  const cosElong = Math.max(
    -1,
    Math.min(
      1,
      Math.sin(sunDec) * Math.sin(moonDec) +
        Math.cos(sunDec) * Math.cos(moonDec) * Math.cos(sunRa - moonRa)
    )
  );
  const elong = Math.acos(cosElong) / rad;
  const diffLon = (((moonLon - sunLon) % 360) + 360) % 360;

  if (diffLon > 180 || elong < 7.0 || moonAltTopo <= 0) {
    return -99;
  }

  const arcv = moonAltTopo - sunAlt;
  const semiDiamArcmin = 0.27245 * parallax * 60;
  const W = semiDiamArcmin * (1 - Math.cos(elong * rad));
  return arcv - (-0.1018 * W * W * W + 0.7319 * W * W - 6.3226 * W + 7.1651);
}

function findNextUmmAlQuraMonthStart(fromUtcMs: number): {
  startMs: number;
  month: number;
  year: number;
} {
  let ms = fromUtcMs;
  for (let i = 0; i < 33; i++) {
    const info = getUmmAlQuraPartsUtc(ms);
    if (info.day === 1) {
      return { startMs: ms, month: info.month, year: info.year };
    }
    ms += 86400000;
  }
  const fallback = getUmmAlQuraPartsUtc(ms);
  return { startMs: ms, month: fallback.month, year: fallback.year };
}

function getLocationSightingHijriParts(
  targetUtcNoonMs: number,
  lat: number,
  lon: number
): { day: number; month: number; year: number } {
  // Anchor ~400 days earlier and chain valid 29/30-day lunar months up to target date
  let cursorMs = findNextUmmAlQuraMonthStart(targetUtcNoonMs - 400 * 86400000).startMs;
  const months: Array<{ year: number; month: number; startMs: number }> = [];
  let prevLocalStart = cursorMs;

  while (cursorMs <= targetUtcNoonMs + 35 * 86400000) {
    const info = getUmmAlQuraPartsUtc(cursorMs);
    const prevEveningV = computeOdehVisibilityAtSunset(cursorMs - 86400000, lat, lon);
    // Standard naked-eye crescent visibility (Odeh V >= 2.0)
    let candStart = prevEveningV >= 2.0 ? cursorMs : cursorMs + 86400000;

    if (months.length > 0) {
      const diffDays = Math.round((candStart - prevLocalStart) / 86400000);
      if (diffDays > 30) {
        candStart = prevLocalStart + 30 * 86400000;
      } else if (diffDays < 29) {
        candStart = prevLocalStart + 29 * 86400000;
      }
    }

    months.push({ year: info.year, month: info.month, startMs: candStart });
    prevLocalStart = candStart;
    cursorMs = findNextUmmAlQuraMonthStart(cursorMs + 27 * 86400000).startMs;
  }

  for (let i = months.length - 1; i >= 0; i--) {
    if (months[i].startMs <= targetUtcNoonMs) {
      const day = Math.round((targetUtcNoonMs - months[i].startMs) / 86400000) + 1;
      return {
        day: Math.max(1, Math.min(30, day)),
        month: months[i].month,
        year: months[i].year,
      };
    }
  }

  return getUmmAlQuraPartsUtc(targetUtcNoonMs);
}

/**
 * Location-aware Hijri Calendar formatter:
 * - Date calculation:
 *   - Uses Umm al-Qura alignment for Saudi Arabia & GCC regions.
 *   - Uses local topocentric Odeh crescent visibility at sunset (chained strictly in 29/30-day lunar months)
 *     for Bangladesh, Pakistan, USA, UK, Nigeria, Southeast Asia, etc.
 * - Language formatting:
 *   - Automatically displays month, day, and year in the user's location language
 *     (e.g. Bengali in Bangladesh, Urdu in Pakistan, English in USA, Arabic in Saudi Arabia).
 */
export function getArabicHijriDate(
  date: Date = new Date(),
  locationContext?: HijriLocationContext
): LocalizedHijriDateResult {
  const gDay = date.getDate();
  const gMonth = date.getMonth();
  const gYear = date.getFullYear();

  const effectiveMode: HijriCalendarMode = locationContext?.mode || 'location_auto';
  const rawOffset = typeof locationContext?.dayOffset === 'number' ? locationContext.dayOffset : 0;
  const dayOffset = Number.isFinite(rawOffset) ? Math.max(-2, Math.min(2, Math.round(rawOffset))) : 0;

  const hijriLocale = resolveHijriScriptLocale(locationContext);
  const useUmmAlQura =
    effectiveMode === 'umm_al_qura'
      ? true
      : effectiveMode === 'local_sighting'
        ? false
        : isUmmAlQuraCountryOrZone(locationContext);
  const lat = locationContext?.latitude;
  const lon = locationContext?.longitude;
  const hasCoords = typeof lat === 'number' && typeof lon === 'number' && !isNaN(lat) && !isNaN(lon);

  const cacheKey = useUmmAlQura
    ? `uq:${hijriLocale}:${effectiveMode}:off${dayOffset}:${gYear}-${gMonth + 1}-${gDay}`
    : hasCoords
      ? `obs:${hijriLocale}:${effectiveMode}:off${dayOffset}:${gYear}-${gMonth + 1}-${gDay}:${lat.toFixed(1)},${lon.toFixed(1)}`
      : `bd:${hijriLocale}:${effectiveMode}:off${dayOffset}:${gYear}-${gMonth + 1}-${gDay}`;

  const cached = HIJRI_LOCATION_CACHE.get(cacheKey);
  if (cached) return cached;

  const targetUtcNoonMs = Date.UTC(gYear, gMonth, gDay, 12, 0, 0) + dayOffset * 86400000;
  const parts = useUmmAlQura
    ? getUmmAlQuraPartsUtc(targetUtcNoonMs)
    : getLocationSightingHijriParts(
        targetUtcNoonMs,
        hasCoords ? lat : 22.8456,
        hasCoords ? lon : 89.5403
      );

  const monthIdx = Math.max(0, Math.min(11, parts.month - 1));
  const formatted = formatLocalizedHijriParts(parts.day, monthIdx, parts.year, hijriLocale);
  const pureArabicLabel = `${toArabicIndicDigits(parts.day)} ${ARABIC_HIJRI_MONTHS[monthIdx]} ${toArabicIndicDigits(parts.year)} هـ`;
  const result: LocalizedHijriDateResult = {
    day: parts.day,
    monthIndex: monthIdx,
    monthName: formatted.monthName,
    year: parts.year,
    arabicLabel: formatted.label,
    localizedLabel: formatted.label,
    pureArabicLabel,
    locale: hijriLocale,
    isRtl: formatted.isRtl,
  };

  if (HIJRI_LOCATION_CACHE.size > 120) {
    const oldest = HIJRI_LOCATION_CACHE.keys().next().value;
    if (oldest !== undefined) HIJRI_LOCATION_CACHE.delete(oldest);
  }
  HIJRI_LOCATION_CACHE.set(cacheKey, result);
  return result;
}

function getDayOfYearInOffset(date: Date, timezoneOffsetHours: number): number {
  const shifted = new Date(date.getTime() + timezoneOffsetHours * 3600000);
  const utcDay = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
  const utcYearStart = Date.UTC(shifted.getUTCFullYear(), 0, 0);
  return Math.floor((utcDay - utcYearStart) / 86400000);
}
