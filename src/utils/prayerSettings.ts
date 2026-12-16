/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';

export type PrayerCalculationMethodId =
  | 'ifb'
  | 'karachi'
  | 'mwl'
  | 'makkah'
  | 'egypt'
  | 'isna'
  | 'custom';

export type AsrMadhhab = 'hanafi' | 'standard';

export interface PrayerCalculationMethod {
  id: PrayerCalculationMethodId;
  labelEn: string;
  labelBn: string;
  labelAr: string;
  fajrAngle: number;
  ishaAngle: number;
  ishaIntervalMinutes?: number;
}

export const PRAYER_CALCULATION_METHODS: Record<PrayerCalculationMethodId, PrayerCalculationMethod> = {
  ifb: {
    id: 'ifb',
    labelEn: 'Islamic Foundation Bangladesh',
    labelBn: 'ইসলামিক ফাউন্ডেশন বাংলাদেশ',
    labelAr: 'المؤسسة الإسلامية بنغلاديش',
    fajrAngle: 18.0,
    ishaAngle: 18.0,
  },
  karachi: {
    id: 'karachi',
    labelEn: 'Univ. of Islamic Sciences, Karachi',
    labelBn: 'করাচি বিশ্ববিদ্যালয় (হানাফী)',
    labelAr: 'جامعة العلوم الإسلامية بكراتشي',
    fajrAngle: 18.0,
    ishaAngle: 18.0,
  },
  mwl: {
    id: 'mwl',
    labelEn: 'Muslim World League (MWL)',
    labelBn: 'মুসলিম ওয়ার্ল্ড লিগ (MWL)',
    labelAr: 'رابطة العالم الإسلامي',
    fajrAngle: 18.0,
    ishaAngle: 17.0,
  },
  makkah: {
    id: 'makkah',
    labelEn: 'Umm al-Qura University, Makkah',
    labelBn: 'উম্মুল কুরা, মক্কা',
    labelAr: 'أم القرى - مكة المكرمة',
    fajrAngle: 18.5,
    ishaAngle: 18.5,
    ishaIntervalMinutes: 90,
  },
  egypt: {
    id: 'egypt',
    labelEn: 'Egyptian General Authority',
    labelBn: 'মিশরীয় জরিপ কর্তৃপক্ষ',
    labelAr: 'الهيئة المصرية العامة للمساحة',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  isna: {
    id: 'isna',
    labelEn: 'ISNA (North America)',
    labelBn: 'ইসনা (উত্তর আমেরিকা)',
    labelAr: 'الجمعية الإسلامية لأمريكا الشمالية',
    fajrAngle: 15.0,
    ishaAngle: 15.0,
  },
  custom: {
    id: 'custom',
    labelEn: 'Custom Fajr & Isha Angles',
    labelBn: 'কাস্টম ফজর ও ইশা কোণ',
    labelAr: 'زوايا مخصصة للفجر والعشاء',
    fajrAngle: 18.0,
    ishaAngle: 18.0,
  },
};

export interface PrayerSettings {
  methodId: PrayerCalculationMethodId;
  asrMethod: AsrMadhhab;
  fajrAngle: number;
  ishaAngle: number;
  ishaIntervalMinutes?: number;
}

const STORAGE_KEY = 'noor_prayer_settings';
const SETTINGS_EVENT = 'noor:prayer-settings-updated';

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  methodId: 'ifb',
  asrMethod: 'hanafi',
  fajrAngle: 18.0,
  ishaAngle: 18.0,
};

export function readStoredPrayerSettings(): PrayerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PrayerSettings>;
      const methodId =
        parsed.methodId && parsed.methodId in PRAYER_CALCULATION_METHODS
          ? parsed.methodId
          : DEFAULT_PRAYER_SETTINGS.methodId;
      const preset = PRAYER_CALCULATION_METHODS[methodId];
      return {
        methodId,
        asrMethod: parsed.asrMethod === 'standard' ? 'standard' : 'hanafi',
        fajrAngle:
          typeof parsed.fajrAngle === 'number' && parsed.fajrAngle >= 10 && parsed.fajrAngle <= 24
            ? parsed.fajrAngle
            : preset.fajrAngle,
        ishaAngle:
          typeof parsed.ishaAngle === 'number' && parsed.ishaAngle >= 10 && parsed.ishaAngle <= 24
            ? parsed.ishaAngle
            : preset.ishaAngle,
        ishaIntervalMinutes:
          methodId === 'custom'
            ? undefined
            : typeof parsed.ishaIntervalMinutes === 'number'
              ? parsed.ishaIntervalMinutes
              : preset.ishaIntervalMinutes,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRAYER_SETTINGS;
}

function persistAndBroadcastSettings(next: PrayerSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: next }));
  }
}

export function usePrayerSettings() {
  const [settings, setSettings] = useState<PrayerSettings>(() => readStoredPrayerSettings());

  useEffect(() => {
    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<PrayerSettings>).detail;
      if (detail && detail.methodId) {
        setSettings(detail);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setSettings(readStoredPrayerSettings());
      }
    };
    window.addEventListener(SETTINGS_EVENT, onEvent);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, onEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setAsrMethod = useCallback((asrMethod: AsrMadhhab) => {
    setSettings((prev) => {
      const next = { ...prev, asrMethod };
      persistAndBroadcastSettings(next);
      return next;
    });
  }, []);

  const setCalculationMethod = useCallback((methodId: PrayerCalculationMethodId) => {
    setSettings((prev) => {
      const preset = PRAYER_CALCULATION_METHODS[methodId] || PRAYER_CALCULATION_METHODS.ifb;
      const next: PrayerSettings = {
        ...prev,
        methodId,
        fajrAngle: methodId === 'custom' ? prev.fajrAngle : preset.fajrAngle,
        ishaAngle: methodId === 'custom' ? prev.ishaAngle : preset.ishaAngle,
        ishaIntervalMinutes: methodId === 'custom' ? undefined : preset.ishaIntervalMinutes,
      };
      persistAndBroadcastSettings(next);
      return next;
    });
  }, []);

  const setCustomAngles = useCallback((fajrAngle: number, ishaAngle: number) => {
    const clampedFajr = Math.round(Math.min(24, Math.max(10, fajrAngle)) * 10) / 10;
    const clampedIsha = Math.round(Math.min(24, Math.max(10, ishaAngle)) * 10) / 10;
    setSettings((prev) => {
      const next: PrayerSettings = {
        ...prev,
        methodId: 'custom',
        fajrAngle: clampedFajr,
        ishaAngle: clampedIsha,
        ishaIntervalMinutes: undefined,
      };
      persistAndBroadcastSettings(next);
      return next;
    });
  }, []);

  return {
    settings,
    setAsrMethod,
    setCalculationMethod,
    setCustomAngles,
  };
}
