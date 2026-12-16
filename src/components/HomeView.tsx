/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  Sunrise,
  Sunset,
  Compass,
} from 'lucide-react';
import { DynamicThoughtRocketIcon } from './DynamicThoughtRocketIcon';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { RealisticRotatingEarthDome } from './RealisticRotatingEarthDome';
import { ExplanationLanguage } from '../types/grammar';
import {
  calculatePrayerTimes,
  calculatePrayerWindows,
  calculateQiblaBearing,
  getArabicHijriDate,
} from '../utils/islamicCalculations';
import { useUserLocation } from '../utils/useUserLocation';
import { usePrayerSettings } from '../utils/prayerSettings';
import { getTargetCalendarDate } from '../utils/widgetSync';
import { getDailyAyahHadithPair } from '../data/dailyAyahHadith';
import type { AppFeatureMode } from './NavigationDrawer';

const CitySwitcherModal = lazy(() =>
  import('./CitySwitcherModal').then((m) => ({ default: m.CitySwitcherModal }))
);

interface HomeViewProps {
  language: ExplanationLanguage;
  onNavigate: (mode: AppFeatureMode) => void;
  isSplashActive?: boolean;
}

function getArabicGreetingByHour(hour: number): string {
  if (hour >= 4 && hour < 12) {
    return 'صَبَاحُ الْخَيْرِ';
  }
  if (hour >= 12 && hour < 21) {
    return 'مَسَاءُ الْخَيْرِ';
  }
  return 'تُصْبِحُ عَلَى خَيْرٍ';
}

export const HomeView: React.FC<HomeViewProps> = React.memo(({ language, onNavigate, isSplashActive = false }) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const {
    location,
    isRequesting,
    error: locError,
    requestLocation,
    setManualLocation,
  } = useUserLocation({ autoTrack: true, initialDelayMs: 1800 });

  const { settings: prayerSettings } = usePrayerSettings();

  const [minuteBucket, setMinuteBucket] = useState<number>(() => Math.floor(Date.now() / 60000));
  const [windowRefreshNonce, setWindowRefreshNonce] = useState<number>(0);
  const [showCitySwitcher, setShowCitySwitcher] = useState(false);

  // Minute-aligned timer: HomeView only re-renders when the minute changes (not every second).
  // Exact second-by-second countdown is isolated inside RealisticRotatingEarthDome's leaf text node.
  useEffect(() => {
    if (isSplashActive) return;
    let timeoutId: number | undefined;

    const scheduleNextMinute = () => {
      const nowMs = Date.now();
      const currentBucket = Math.floor(nowMs / 60000);
      setMinuteBucket((prev) => (prev === currentBucket ? prev : currentBucket));
      const msUntilNextMinute = 60000 - (nowMs % 60000) + 50;
      timeoutId = window.setTimeout(scheduleNextMinute, msUntilNextMinute);
    };

    scheduleNextMinute();
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [isSplashActive]);

  const handleWindowExpired = useCallback(() => {
    setMinuteBucket(Math.floor(Date.now() / 60000));
    setWindowRefreshNonce((n) => n + 1);
  }, []);

  const handleOpenSalat = useCallback(() => onNavigate('salat'), [onNavigate]);
  const handleOpenCitySwitcher = useCallback(() => setShowCitySwitcher(true), []);

  // Use live GPS / selected city coordinates
  const activeLat = location?.latitude ?? 22.8456;
  const activeLon = location?.longitude ?? 89.5403;
  const activeCity =
    (location?.areaName &&
    location?.cityName &&
    location.areaName.toLowerCase() !== location.cityName.toLowerCase()
      ? `${location.areaName}, ${location.cityName}`
      : location?.areaName || location?.cityName || location?.displayName?.split(',')[0]) ||
    (isEn ? 'Khulna' : isAr ? 'خولنا' : 'খুলনা');

  const exactDomeLabel = useMemo(() => {
    const formatted = location?.formattedAddress?.trim();
    if (formatted) {
      const parts = formatted
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const countryLower = (location?.countryName || '').trim().toLowerCase();
      if (
        parts.length > 2 &&
        countryLower &&
        parts[parts.length - 1].toLowerCase() === countryLower
      ) {
        parts.pop();
      }
      return parts.join(', ');
    }
    return activeCity;
  }, [location?.formattedAddress, location?.countryName, activeCity]);
  const customOffsetHours =
    typeof location?.utcOffsetSeconds === 'number'
      ? location.utcOffsetSeconds / 3600
      : undefined;

  const snapshotTime = useMemo(
    () => new Date(),
    [
      minuteBucket,
      windowRefreshNonce,
      activeLat,
      activeLon,
      prayerSettings,
      customOffsetHours,
      location?.timezone,
    ]
  );

  const prayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        activeLat,
        activeLon,
        snapshotTime,
        prayerSettings.asrMethod,
        prayerSettings.fajrAngle,
        prayerSettings.ishaAngle,
        customOffsetHours,
        prayerSettings.ishaIntervalMinutes,
        location?.timezone
      ),
    [
      activeLat,
      activeLon,
      snapshotTime,
      prayerSettings,
      customOffsetHours,
      location?.timezone,
    ]
  );
  const prayerWindows = useMemo(
    () =>
      calculatePrayerWindows(
        activeLat,
        activeLon,
        snapshotTime,
        prayerSettings.asrMethod,
        prayerSettings.fajrAngle,
        prayerSettings.ishaAngle,
        customOffsetHours,
        prayerSettings.ishaIntervalMinutes,
        location?.timezone
      ),
    [
      activeLat,
      activeLon,
      snapshotTime,
      prayerSettings,
      customOffsetHours,
      location?.timezone,
    ]
  );
  const qiblaBearing = useMemo(
    () => Math.round(calculateQiblaBearing(activeLat, activeLon)),
    [activeLat, activeLon]
  );
  const targetCalendar = useMemo(
    () => getTargetCalendarDate(prayerWindows.timezoneOffsetHours, new Date(minuteBucket * 60000)),
    [prayerWindows.timezoneOffsetHours, minuteBucket]
  );
  const hijriInfo = useMemo(
    () =>
      getArabicHijriDate(targetCalendar, {
        latitude: activeLat,
        longitude: activeLon,
        countryName: location?.countryName,
      }),
    [targetCalendar, activeLat, activeLon, location?.countryName]
  );
  const arabicGreeting = getArabicGreetingByHour(prayerWindows.localHour);
  const dailyPair = useMemo(
    () => getDailyAyahHadithPair(targetCalendar),
    [targetCalendar]
  );

  const prayerOrder: Array<{
    key: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
    label: string;
    time: string;
  }> = [
    {
      key: 'Fajr',
      label: isEn ? 'Fajr' : isAr ? 'الفجر' : 'ফজর',
      time: prayerTimes.fajr,
    },
    {
      key: 'Dhuhr',
      label: isEn ? 'Dhuhr' : isAr ? 'الظهر' : 'যোহর',
      time: prayerTimes.dhuhr,
    },
    {
      key: 'Asr',
      label: isEn ? 'Asr' : isAr ? 'العصر' : 'আসর',
      time: prayerTimes.asr,
    },
    {
      key: 'Maghrib',
      label: isEn ? 'Maghrib' : isAr ? 'المغرب' : 'মাগরিব',
      time: prayerTimes.maghrib,
    },
    {
      key: 'Isha',
      label: isEn ? 'Isha' : isAr ? 'العشاء' : 'ইশা',
      time: prayerTimes.isha,
    },
  ];

  const nextIdx = prayerOrder.findIndex((p) => p.key === prayerTimes.nextPrayer.name);
  const currentIdx = nextIdx > 0 ? nextIdx - 1 : prayerOrder.length - 1;

  const exploreItems = useMemo<
    Array<{
      id: AppFeatureMode;
      title: string;
      subtitle: string;
      art: React.ReactNode;
    }>
  >(
    () => [
      {
        id: 'quran',
        title: isEn ? 'Quran' : isAr ? 'القرآن' : 'পবিত্র কুরআন',
        subtitle: isEn ? '114 Surahs' : isAr ? '١١٤ سورة' : '১১৪ সূরা',
        art: (
          <img
            src="/assets/tiles/quran-tile.png"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="w-14 h-12 object-contain scale-125 select-none pointer-events-none"
          />
        ),
      },
      {
        id: 'grammar',
        title: isEn ? 'Grammar & Sarf' : isAr ? 'النحو والصرف' : 'নাহু ও সরফ',
        subtitle: isEn ? 'Tarkib & Roots' : isAr ? 'إعراب وتحقيق' : 'তাহকীক ও তারকীব',
        art: (
          <img
            src="/assets/tiles/grammar-books-tile.png"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="w-13 h-11 object-contain select-none pointer-events-none"
          />
        ),
      },
      {
        id: 'compass',
        title: isEn ? 'Qibla' : isAr ? 'القبلة' : 'কিবলা',
        subtitle: `${qiblaBearing}°`,
        art: (
          <img
            src="/assets/tiles/qibla-tile.png"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="w-13 h-12 object-contain scale-110 select-none pointer-events-none"
          />
        ),
      },
      {
        id: 'bukhari',
        title: isEn ? 'Sahih Bukhari' : isAr ? 'صحيح البخاري' : 'সহীহ বুখারী',
        subtitle: isEn ? '97 Books' : isAr ? '٩٧ كتاباً' : '৯৭ কিতাব',
        art: (
          <img
            src="/assets/tiles/hadith-books-tile.png"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="w-13 h-11 object-contain scale-110 select-none pointer-events-none"
          />
        ),
      },
      {
        id: 'muslim',
        title: isEn ? 'Sahih Muslim' : isAr ? 'صحيح مسلم' : 'সহীহ মুসলিম',
        subtitle: isEn ? '56 Books' : isAr ? '٥٦ كتاباً' : '৫৬ কিতাব',
        art: (
          <img
            src="/assets/tiles/hadith-books-tile.png"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="w-13 h-11 object-contain scale-110 select-none pointer-events-none"
          />
        ),
      },
      {
        id: 'translate',
        title: isEn ? 'Translation' : isAr ? 'الترجمة' : 'অনুবাদ',
        subtitle: isEn ? 'AR ⇄ BN' : isAr ? 'ترجمة' : 'আরবি-বাংলা',
        art: (
          <svg viewBox="0 0 64 56" className="w-14 h-12 select-none" aria-hidden="true">
            <circle cx="36" cy="30" r="18" fill="#F2DDA6" />
            <text
              x="36"
              y="36"
              textAnchor="middle"
              fill="#0F3D34"
              fontSize="18"
              fontWeight="700"
              className="font-amiri"
            >
              نور
            </text>
          </svg>
        ),
      },
    ],
    [isEn, isAr, qiblaBearing]
  );

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-5 animate-in fade-in duration-300">
      {/* 1. Dynamic Time-of-Day Arabic Greeting + Arabic Hijri Calendar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <p
            className="font-amiri text-2xl sm:text-3xl font-bold text-[#14241F] leading-tight"
            dir="rtl"
          >
            {arabicGreeting}
          </p>
        </div>

        <div className="text-right">
          <span
            className={`${
              hijriInfo.locale === 'bn'
                ? 'font-bengali text-sm sm:text-base'
                : hijriInfo.isRtl
                ? 'font-amiri text-base sm:text-lg'
                : 'text-sm sm:text-base'
            } text-[#0F3D34] font-bold tracking-wide`}
            dir={hijriInfo.isRtl ? 'rtl' : 'ltr'}
          >
            {hijriInfo.arabicLabel}
          </span>
        </div>
      </div>

      {/* 2. Top Grid: Celestial Rotating Earth 5-Prayer Dial + Arabic Grammar Analysis Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Rectangle 2: Realistic Rotating Half-Earth & 5 Prayer-Region Arc */}
        <RealisticRotatingEarthDome
          language={language}
          latitude={activeLat}
          longitude={activeLon}
          cityLabel={exactDomeLabel}
          now={snapshotTime}
          snapshotMs={snapshotTime.getTime()}
          summary={prayerWindows}
          paused={isSplashActive}
          onWindowExpired={handleWindowExpired}
          onOpenSalat={handleOpenSalat}
          onOpenCitySwitcher={handleOpenCitySwitcher}
        />

        {/* Rectangle 3: Primary Arabic Grammar, Sarf & Nahw Tarkib Analysis Card */}
        <button
          type="button"
          onClick={() => onNavigate('grammar')}
          className="lg:col-span-5 text-left rounded-3xl bg-[#FAF2DF] hover:bg-[#F5EBD2] border border-[#EDE0C4] p-5 sm:p-6 transition-colors cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm sm:text-base text-[#1C2A25] leading-relaxed font-medium">
              {isEn ? (
                <>
                  Analyze any Arabic text with deep <strong className="font-bold text-[#0F3D34]">Nahw, Sarf &amp; Tarkib</strong> grammatical breakdown.
                </>
              ) : isAr ? (
                <>
                  حلّل أي نص عربي تحليلاً دقيقاً في <strong className="font-bold text-[#0F3D34]">النحو والصرف والإعراب</strong>.
                </>
              ) : (
                <>
                  যেকোনো আরবি বাক্যের গভীর <strong className="font-bold text-[#0F3D34]">নাহু, সরফ ও তারকীব</strong> বিশ্লেষণ করুন সহজেই।
                </>
              )}
            </p>
            <DynamicThoughtRocketIcon className="w-8 h-8 text-[#0F3D34] shrink-0 mt-0.5" />
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-[#0F3D34]">
            <span>{isEn ? 'Tap to analyze' : isAr ? 'اضغط للتحليل' : 'বিশ্লেষণ করতে চাপ দিন'}</span>
            <UploadedBookOpenIcon className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* 3. Explore Tiles (Clean 3x2 mobile, 6-column desktop) */}
      <section className="space-y-3 [contain:layout_style]">
        <h2 className="text-sm font-semibold text-[#2A3A34] px-1">
          {isEn ? 'Explore' : isAr ? 'استكشف' : 'এক্সপ্লোর করুন'}
        </h2>

        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {exploreItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group relative text-left rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-3 sm:p-3.5 h-28 sm:h-32 overflow-hidden transition-colors cursor-pointer active:scale-[0.98] flex flex-col justify-between"
            >
              <div>
                <span className="text-xs sm:text-sm font-semibold text-[#182420] block leading-snug">
                  {item.title}
                </span>
                <span className="text-[10px] text-[#63706A] block mt-0.5">{item.subtitle}</span>
              </div>

              <div className="self-end -mr-1 -mb-1 group-hover:scale-105 transition-transform">
                {item.art}
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('names99')}
            className="group relative text-left rounded-2xl bg-gradient-to-br from-[#16191F] to-[#0C0E12] hover:from-[#1C2028] hover:to-[#101318] border border-[#2B303A] p-3.5 sm:p-4 h-24 sm:h-28 overflow-hidden transition-colors cursor-pointer active:scale-[0.98] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className={`text-xs sm:text-sm font-bold text-white block leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>
                {isEn ? '99 Names of Allah' : isAr ? 'أسماء الله الحسنى' : 'আল্লাহর ৯৯টি নাম'}
              </span>
              <span className="text-[10px] sm:text-xs text-[#9AA3B2] block mt-0.5">
                {isEn ? 'Interactive Dhikr Dial' : isAr ? 'السبحة التفاعلية' : 'ইন্টার‍্যাক্টিভ যিকির'}
              </span>
            </div>

            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[#FF5533]/75 bg-[#201822] shadow-[0_0_16px_rgba(255,85,51,0.3)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="font-amiri text-xl sm:text-2xl font-bold text-[#F3DFB0]" dir="rtl">
                الله
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('wallpapers')}
            className="group relative text-left rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-3.5 sm:p-4 h-24 sm:h-28 overflow-hidden transition-colors cursor-pointer active:scale-[0.98] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className={`text-xs sm:text-sm font-bold text-[#182420] block leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>
                {isEn ? 'Islamic Wallpapers' : isAr ? 'خلفيات إسلامية' : 'ইসলামিক ওয়ালপেপার'}
              </span>
              <span className="text-[10px] sm:text-xs text-[#63706A] block mt-0.5">
                {isEn ? '40 HD Downloads' : isAr ? '٤٠ خلفية عالية الدقة' : '৪০টি এইচডি ছবি'}
              </span>
            </div>

            <svg viewBox="0 0 56 56" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 group-hover:scale-105 transition-transform" aria-hidden="true">
              <rect x="10" y="6" width="36" height="44" rx="7" fill="#0F3D34" />
              <rect x="14" y="10" width="28" height="36" rx="4" fill="#184F43" stroke="#D4A243" strokeWidth="1.2" />
              <path d="M31 19a7 7 0 1 0 0 12 5.6 5.6 0 0 1 0-12z" fill="#F3DFB0" />
              <path d="M18 42l7-8 5 5 4-4 6 7z" fill="#D4A243" opacity="0.85" />
            </svg>
          </button>
        </div>
      </section>

      {/* 4. Quick Access Prayer Dot Timeline + Mini Info Row */}
      <section className="space-y-3 [contain:layout_style]">
        <h2 className="text-sm font-semibold text-[#2A3A34] px-1">
          {isEn ? 'Quick Access' : isAr ? 'وصول سريع' : 'দ্রুত দেখুন'}
        </h2>

        {/* 5-Prayer Track */}
        <button
          type="button"
          onClick={() => onNavigate('salat')}
          className="w-full text-left rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <div className="grid grid-cols-5 gap-1 items-center relative">
            {/* Horizontal connecting line behind dots */}
            <div className="absolute left-[10%] right-[10%] top-[10px] h-[2px] bg-[#E8D8B4]" />
            <div
              className="absolute left-[10%] top-[10px] h-[2px] bg-[#0F3D34] transition-all"
              style={{
                width: `${Math.max(0, (Math.max(0, currentIdx) / 4) * 80)}%`,
              }}
            />

            {prayerOrder.map((p, idx) => {
              const isPassed = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div key={p.key} className="relative z-10 flex flex-col items-center text-center">
                  <div
                    className={`w-5 h-5 rounded-full border-2 transition-colors ${
                      isCurrent
                        ? 'bg-[#0F3D34] border-[#0F3D34] ring-4 ring-[#0F3D34]/15'
                        : isPassed
                        ? 'bg-[#FAF3E3] border-[#0F3D34]'
                        : 'bg-[#F0E1BF] border-[#E8D5AB]'
                    }`}
                  />
                  <span className="text-[11px] font-medium text-[#54635D] mt-2">{p.label}</span>
                  <span className="text-xs sm:text-sm font-bold text-[#14241F] tabular-nums mt-0.5">
                    {p.time.replace(/\s*(AM|PM)$/i, '')}
                  </span>
                </div>
              );
            })}
          </div>
        </button>

        {/* Three Clean Info Mini-Cards: Sunrise, Maghrib/Iftar, Qibla */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('salat')}
            className="rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-3.5 sm:p-4 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Sunrise className="w-4 h-4 text-[#0F3D34]" />
            <span className="text-[11px] text-[#5B6963] block">
              {isEn ? 'Sunrise' : isAr ? 'الشروق' : 'সূর্যোদয়'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#14241F] tabular-nums block">
              {prayerTimes.sunrise}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('salat')}
            className="rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-3.5 sm:p-4 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Sunset className="w-4 h-4 text-[#B47D1E]" />
            <span className="text-[11px] text-[#5B6963] block">
              {isEn ? 'Iftar' : isAr ? 'الإفطار' : 'ইফতার'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#14241F] tabular-nums block">
              {prayerTimes.maghrib}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compass')}
            className="rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-3.5 sm:p-4 text-left transition-colors cursor-pointer space-y-1.5"
          >
            <Compass className="w-4 h-4 text-[#0F3D34]" />
            <span className="text-[11px] text-[#5B6963] block">
              {isEn ? 'Qibla' : isAr ? 'القبلة' : 'কিবলা'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#14241F] tabular-nums block">
              {qiblaBearing}°
            </span>
          </button>
        </div>
      </section>

      {/* 5. Serene Daily Timeline (Daily Ayah & Corresponding Hadith — renewed 6:00 PM daily) */}
      <section className="space-y-3 pb-4 [contain:layout_style]">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold text-[#2A3A34]">
            {isEn ? 'Timeline' : isAr ? 'تأملات اليوم' : 'দৈনিক স্মরণ'}
          </h2>
          <span className="text-xs font-medium text-[#0F3D34]">
            {dailyPair.topic[language]}
          </span>
        </div>

        <div className="relative pl-6 space-y-3">
          <div className="absolute left-[7px] top-6 bottom-6 w-[1.5px] bg-[#E7D8B6]" />

          {/* Daily Ayah */}
          <div className="relative">
            <span className="w-3.5 h-3.5 rounded-full bg-[#ECD088] border-2 border-[#FCFBF4] ring-1 ring-[#D9BA73] absolute -left-6 top-6" />
            <button
              type="button"
              onClick={() => onNavigate('quran')}
              className="w-full text-left rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-4 sm:p-5 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#5B6963]">
                  {isEn ? 'Daily Ayah' : isAr ? 'آية اليوم' : 'আজকের আয়াত'}
                </span>
                <span className="text-[10px] font-medium text-[#7A857F]">
                  {isEn ? 'Renews 6:00 PM' : isAr ? 'يتجدد ٦:٠٠ م' : 'সন্ধ্যা ৬:০০-এ নবায়ন'}
                </span>
              </div>
              <p
                className={`text-sm sm:text-base text-[#14241F] leading-relaxed ${
                  isAr ? 'font-amiri text-right text-lg' : ''
                }`}
                dir={isAr ? 'rtl' : 'ltr'}
              >
                {dailyPair.ayah.text[language]}
              </p>
              <span className="text-xs font-semibold text-[#0F3D34] block">
                {dailyPair.ayah.reference[language]}
              </span>
            </button>
          </div>

          {/* Corresponding Daily Hadith */}
          <div className="relative">
            <span className="w-3.5 h-3.5 rounded-full bg-[#ECD088] border-2 border-[#FCFBF4] ring-1 ring-[#D9BA73] absolute -left-6 top-6" />
            <button
              type="button"
              onClick={() => onNavigate(dailyPair.hadith.targetMode)}
              className="w-full text-left rounded-2xl bg-[#FAF3E3] hover:bg-[#F5EBD4] border border-[#EDE1C8] p-4 sm:p-5 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#5B6963]">
                  {isEn ? 'Daily Hadith' : isAr ? 'الحديث اليومي' : 'আজকের হাদীস'}
                </span>
                <span className="text-[10px] font-medium text-[#7A857F]">
                  {dailyPair.topic[language]}
                </span>
              </div>
              <p
                className={`text-sm sm:text-base text-[#14241F] leading-relaxed ${
                  isAr ? 'font-amiri text-right text-lg' : ''
                }`}
                dir={isAr ? 'rtl' : 'ltr'}
              >
                {dailyPair.hadith.text[language]}
              </p>
              <span className="text-xs font-semibold text-[#0F3D34] block">
                {dailyPair.hadith.reference[language]}
              </span>
            </button>
          </div>
        </div>
      </section>

      {showCitySwitcher && (
        <Suspense fallback={null}>
          <CitySwitcherModal
            isOpen={showCitySwitcher}
            onClose={() => setShowCitySwitcher(false)}
            language={language}
            currentCityName={location.displayName}
            onSelectCity={(lat, lon, city, country, extra) =>
              setManualLocation(lat, lon, city, country, extra)
            }
            onUseGps={requestLocation}
            isGpsRequesting={isRequesting}
            gpsError={locError}
          />
        </Suspense>
      )}
    </div>
  );
});
