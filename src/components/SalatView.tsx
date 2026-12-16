/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  Clock,
  Compass,
  RefreshCw,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  AlertCircle,
  SlidersHorizontal,
  Bell,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { calculatePrayerTimes, calculatePrayerWindows } from '../utils/islamicCalculations';
import { useUserLocation } from '../utils/useUserLocation';
import {
  PRAYER_CALCULATION_METHODS,
  PrayerCalculationMethodId,
  usePrayerSettings,
} from '../utils/prayerSettings';
import { getTargetCalendarDate } from '../utils/widgetSync';
import { LocationPermissionPrompt } from './LocationPermissionPrompt';
import { CitySwitcherModal } from './CitySwitcherModal';

interface SalatViewProps {
  language: ExplanationLanguage;
  onNavigateToCompass?: () => void;
  onNavigateToNotifications?: () => void;
}

export const SalatView: React.FC<SalatViewProps> = ({
  language,
  onNavigateToCompass,
  onNavigateToNotifications,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const {
    location,
    isRequesting,
    error,
    isDenied,
    requestLocation,
    setManualLocation,
  } = useUserLocation({ autoTrack: true });

  const {
    settings: prayerSettings,
    setAsrMethod,
    setCalculationMethod,
    setCustomAngles,
  } = usePrayerSettings();
  const [minuteBucket, setMinuteBucket] = useState<number>(() => Math.floor(Date.now() / 60000));
  const [showCitySwitcher, setShowCitySwitcher] = useState(false);
  const [showMethodSettings, setShowMethodSettings] = useState(false);

  // Minute-aligned timer: keeps minute-precision countdowns, prayer boundaries, and local city clock exact
  // without re-rendering SalatView twice every second.
  useEffect(() => {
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
  }, []);

  const customOffsetHours =
    typeof location?.utcOffsetSeconds === 'number'
      ? location.utcOffsetSeconds / 3600
      : undefined;

  const bucketDate = useMemo(() => new Date(minuteBucket * 60000), [minuteBucket]);

  // Compute prayer times synchronously via useMemo (no extra state update / double render)
  const prayerTimes = useMemo(() => {
    if (!location) return null;
    return calculatePrayerTimes(
      location.latitude,
      location.longitude,
      bucketDate,
      prayerSettings.asrMethod,
      prayerSettings.fajrAngle,
      prayerSettings.ishaAngle,
      customOffsetHours,
      prayerSettings.ishaIntervalMinutes,
      location.timezone
    );
  }, [location, prayerSettings, customOffsetHours, bucketDate]);

  const localClockMeta = useMemo(() => {
    if (!location) return null;
    const winSummary = calculatePrayerWindows(
      location.latitude,
      location.longitude,
      bucketDate,
      prayerSettings.asrMethod,
      prayerSettings.fajrAngle,
      prayerSettings.ishaAngle,
      customOffsetHours,
      prayerSettings.ishaIntervalMinutes,
      location.timezone
    );
    const targetCal = getTargetCalendarDate(winSummary.timezoneOffsetHours, bucketDate);
    const dateText = targetCal.toLocaleDateString(
      language === 'ar' ? 'ar-SA' : language === 'bn' ? 'bn-BD' : 'en-US',
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    );
    return { localTimeFormatted: winSummary.localTimeFormatted, dateText };
  }, [location, prayerSettings, customOffsetHours, bucketDate, language]);

  const prayerIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    Fajr: Sunrise,
    Sunrise: Sun,
    Dhuhr: Sun,
    Asr: Sun,
    Maghrib: Sunset,
    Isha: Moon,
  };

  const prayerLabels: Record<string, { en: string; bn: string; ar: string }> = {
    Fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر' },
    Sunrise: { en: 'Sunrise (Ishraq)', bn: 'সূর্যোদয় (ইশরাক)', ar: 'الشروق' },
    Dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر' },
    Asr: { en: 'Asr', bn: 'আসর', ar: 'العصر' },
    Maghrib: { en: 'Maghrib', bn: 'মাগরিব', ar: 'المغرب' },
    Isha: { en: 'Isha', bn: 'ইশা', ar: 'العشاء' },
  };

  const formatCountdown = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0) {
      return isEn
        ? `in ${h} hr ${m} min`
        : isAr
        ? `خلال ${h} ساعة و ${m} دقيقة`
        : `${h} ঘণ্টা ${m} মিনিটে`;
    }
    return isEn
      ? `in ${m} minutes`
      : isAr
      ? `خلال ${m} دقيقة`
      : `${m} মিনিটের মধ্যে`;
  };

  // If user hasn't allowed location yet, display dedicated permission prompt
  if (!location) {
    return (
      <LocationPermissionPrompt
        language={language}
        featureTitle="salat"
        isRequesting={isRequesting}
        error={error}
        isDenied={isDenied}
        onRequestLocation={requestLocation}
        onSelectManualCity={(lat, lon, city, country) => setManualLocation(lat, lon, city, country)}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24 space-y-6 animate-in fade-in duration-300">
      {/* Location Banner & Controls */}
      <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="p-3 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34]">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-[#B47D1E]">
                {isEn ? 'Current Location' : isAr ? 'الموقع الجغرافي' : 'আপনার বর্তমান অবস্থান'}
              </span>
              <button
                type="button"
                onClick={requestLocation}
                disabled={isRequesting}
                className="p-1 text-[#5B6862] hover:text-[#0F3D34] transition-colors cursor-pointer"
                title={isEn ? 'Refresh location' : isAr ? 'تحديث الموقع' : 'অবস্থান রিফ্রেশ করুন'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRequesting ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setShowCitySwitcher(true)}
                className="text-[11px] text-[#0F3D34] hover:text-[#165347] underline ml-1 cursor-pointer font-semibold"
              >
                {isEn ? 'Map / Change' : isAr ? 'الخريطة / تغيير' : 'ম্যাপ ও পরিবর্তন'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <h2 className="text-base font-bold text-[#14241F]">{location.displayName}</h2>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  location.source === 'gps'
                    ? 'bg-[#0F3D34]/10 text-[#0F3D34] border-[#0F3D34]/20'
                    : location.source === 'manual'
                    ? 'bg-[#FFFDF8] text-[#7A520B] border-[#DFC075]'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {location.source === 'gps'
                  ? location.locationProvider === 'google-geolocation'
                    ? isEn
                      ? `Google Location${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                      : isAr
                      ? `موقع Google${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}م)` : ''}`
                      : `গুগল লোকেশন${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                    : isEn
                    ? `${location.locationProvider === 'google-gps' ? 'Google GPS' : 'Live GPS'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                    : isAr
                    ? `${location.locationProvider === 'google-gps' ? 'Google GPS' : 'GPS مباشر'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}م)` : ''}`
                    : `${location.locationProvider === 'google-gps' ? 'গুগল জিপিএস' : 'লাইভ জিপিএস'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                  : location.source === 'manual'
                  ? location.locationProvider === 'google-places' ||
                    location.locationProvider === 'google-gps'
                    ? 'Google Maps'
                    : isEn
                    ? 'Manual City'
                    : isAr
                    ? 'مدينة مختارة'
                    : 'নির্বাচিত শহর'
                  : isEn
                  ? 'Default City'
                  : isAr
                  ? 'افتراضي'
                  : 'ডিফল্ট শহর'}
              </span>
            </div>
            {(location.formattedAddress || typeof location.latitude === 'number') && (
              <p className="text-[11px] text-[#5B6862] mt-0.5 leading-snug">
                {location.formattedAddress &&
                location.formattedAddress !== location.displayName
                  ? `${location.formattedAddress} · `
                  : ''}
                <span className="font-mono text-[10px]">
                  {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°
                  {location.plusCode ? ` · ${location.plusCode}` : ''}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Calculation Settings */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <div className="flex items-center bg-[#F0E6CE] p-1 rounded-xl border border-[#E6DAC0] text-xs">
            <button
              type="button"
              onClick={() => setAsrMethod('hanafi')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                prayerSettings.asrMethod === 'hanafi'
                  ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                  : 'text-[#5B6862] hover:text-[#14241F]'
              }`}
            >
              {isEn ? 'Hanafi Asr' : isAr ? 'عصر الحنفي' : 'হানাফী আসর'}
            </button>
            <button
              type="button"
              onClick={() => setAsrMethod('standard')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                prayerSettings.asrMethod === 'standard'
                  ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                  : 'text-[#5B6862] hover:text-[#14241F]'
              }`}
            >
              {isEn ? 'Shafi / Standard' : isAr ? 'عصر الشافعي' : 'শাফেয়ী / জমহুর'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMethodSettings((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-sm ${
              showMethodSettings
                ? 'bg-[#0F3D34] text-white border-[#0F3D34]'
                : 'bg-[#FFFDF8] text-[#0F3D34] border-[#D8CBAF] hover:bg-[#F4EBD4]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isEn ? 'Method' : isAr ? 'المذهب' : 'পদ্ধতি'}</span>
          </button>

          {onNavigateToNotifications && (
            <button
              type="button"
              onClick={onNavigateToNotifications}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDF8] text-[#0F3D34] border border-[#D8CBAF] text-xs font-semibold hover:bg-[#F4EBD4] transition-all cursor-pointer shrink-0 shadow-sm"
            >
              <Bell className="w-4 h-4 text-[#B47D1E]" />
              <span>{isEn ? 'Alerts' : isAr ? 'التنبيهات' : 'অ্যালার্ট'}</span>
            </button>
          )}

          {onNavigateToCompass && (
            <button
              type="button"
              onClick={onNavigateToCompass}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDF8] text-[#0F3D34] border border-[#D8CBAF] text-xs font-semibold hover:bg-[#F4EBD4] transition-all cursor-pointer shrink-0 shadow-sm"
            >
              <Compass className="w-4 h-4 text-[#0F3D34]" />
              <span>{isEn ? 'Qibla' : isAr ? 'القبلة' : 'কিবলা'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Calculation Method & Angles Panel */}
      {showMethodSettings && (
        <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#DFC075] shadow-sm space-y-3 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F3D34]">
                {isEn
                  ? 'Prayer Calculation Method & Angles'
                  : isAr
                  ? 'طريقة حساب المواقيت والزوايا'
                  : 'সালাতের সময় গণনা পদ্ধতি ও কোণ'}
              </h3>
              <p className="text-[11px] text-[#5B6862]">
                {isEn
                  ? `Fajr ${prayerSettings.fajrAngle}° · ${
                      prayerSettings.ishaIntervalMinutes
                        ? `Isha +${prayerSettings.ishaIntervalMinutes}m`
                        : `Isha ${prayerSettings.ishaAngle}°`
                    }`
                  : isAr
                  ? `الفجر ${prayerSettings.fajrAngle}° · ${
                      prayerSettings.ishaIntervalMinutes
                        ? `العشاء +${prayerSettings.ishaIntervalMinutes} د`
                        : `العشاء ${prayerSettings.ishaAngle}°`
                    }`
                  : `ফজর ${prayerSettings.fajrAngle}° · ${
                      prayerSettings.ishaIntervalMinutes
                        ? `ইশা +${prayerSettings.ishaIntervalMinutes} মি.`
                        : `ইশা ${prayerSettings.ishaAngle}°`
                    }`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(Object.keys(PRAYER_CALCULATION_METHODS) as PrayerCalculationMethodId[]).map((id) => {
              const m = PRAYER_CALCULATION_METHODS[id];
              const isSelected = prayerSettings.methodId === id;
              const label = isEn ? m.labelEn : isAr ? m.labelAr : m.labelBn;
              const meta =
                id === 'custom'
                  ? isEn
                    ? 'Manual angles'
                    : isAr
                    ? 'يدوي'
                    : 'নিজস্ব কোণ'
                  : m.ishaIntervalMinutes
                  ? `${m.fajrAngle}° / +${m.ishaIntervalMinutes}m`
                  : `${m.fajrAngle}° / ${m.ishaAngle}°`;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCalculationMethod(id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#0F3D34] border-[#0F3D34] text-white shadow-xs'
                      : 'bg-[#FFFDF8] border-[#E6DAC0] text-[#14241F] hover:border-[#0F3D34]/40'
                  }`}
                >
                  <span className="text-xs font-semibold leading-snug">{label}</span>
                  <span
                    className={`text-[10px] font-mono shrink-0 ${
                      isSelected ? 'text-[#F3DC9F]' : 'text-[#5B6862]'
                    }`}
                  >
                    {meta}
                  </span>
                </button>
              );
            })}
          </div>

          {prayerSettings.methodId === 'custom' && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="text-xs space-y-1">
                <span className="text-[#4F5D57] font-semibold block">
                  {isEn ? 'Fajr Angle (°)' : isAr ? 'زاوية الفجر (°)' : 'ফজর কোণ (°)'}
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={10}
                  max={24}
                  value={prayerSettings.fajrAngle}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) setCustomAngles(val, prayerSettings.ishaAngle);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBAF] text-sm font-mono text-[#14241F]"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="text-[#4F5D57] font-semibold block">
                  {isEn ? 'Isha Angle (°)' : isAr ? 'زاوية العشاء (°)' : 'ইশা কোণ (°)'}
                </span>
                <input
                  type="number"
                  step="0.5"
                  min={10}
                  max={24}
                  value={prayerSettings.ishaAngle}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) setCustomAngles(prayerSettings.fajrAngle, val);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#D8CBAF] text-sm font-mono text-[#14241F]"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={requestLocation}
              disabled={isRequesting}
              className="px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold cursor-pointer"
            >
              {isEn ? 'Retry GPS' : isAr ? 'إعادة المحاولة' : 'জিপিএস চেষ্টা করুন'}
            </button>
            <button
              type="button"
              onClick={() => setShowCitySwitcher(true)}
              className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-amber-300 text-amber-900 font-semibold cursor-pointer"
            >
              {isEn ? 'Choose City' : isAr ? 'اختر مدينة' : 'শহর বাছুন'}
            </button>
          </div>
        </div>
      )}

      {/* Hero Next Prayer Card */}
      {prayerTimes && (
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#F7E5B4] via-[#F2D996] to-[#E6C372] border border-[#DFC075] shadow-sm overflow-hidden">
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D34] flex items-center gap-1.5 mb-1">
                <Clock className="w-4 h-4 text-[#0F3D34]" />
                <span>{isEn ? 'Upcoming Prayer' : isAr ? 'الصلاة القادمة' : 'পরবর্তী সালাত'}</span>
              </span>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14241F]">
                {prayerLabels[prayerTimes.nextPrayer.name]?.[language] || prayerTimes.nextPrayer.name}
              </h1>

              <p className="text-xl sm:text-2xl font-mono text-[#0F3D34] font-bold mt-1">
                {prayerTimes.nextPrayer.time}
              </p>
            </div>

            <div className="text-left sm:text-right bg-[#FFFDF8]/85 p-4 rounded-2xl border border-[#DFC075] shadow-xs">
              <span className="text-xs text-[#5B6862] font-medium block mb-1">
                {isEn ? 'Time Remaining' : isAr ? 'الوقت المتبقي' : 'বাকি সময়'}
              </span>
              <span className="text-lg sm:text-xl font-bold text-[#0F3D34] font-mono">
                {formatCountdown(prayerTimes.nextPrayer.remainingMinutes)}
              </span>
              {localClockMeta && (
                <>
                  <span className="text-[11px] text-[#0F3D34] font-semibold block mt-1 font-mono">
                    {localClockMeta.localTimeFormatted}
                  </span>
                  <span className="text-[11px] text-[#6B7872] block mt-0.5 font-mono">
                    {localClockMeta.dateText}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Grid of 6 Daily Prayer Times */}
      {prayerTimes && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {[
            { key: 'Fajr', time: prayerTimes.fajr },
            { key: 'Sunrise', time: prayerTimes.sunrise },
            { key: 'Dhuhr', time: prayerTimes.dhuhr },
            { key: 'Asr', time: prayerTimes.asr },
            { key: 'Maghrib', time: prayerTimes.maghrib },
            { key: 'Isha', time: prayerTimes.isha },
          ].map((item) => {
            const isNext = prayerTimes.nextPrayer.name === item.key;
            const Icon = prayerIcons[item.key] || Sun;
            const label = prayerLabels[item.key]?.[language] || item.key;

            return (
              <div
                key={item.key}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isNext
                    ? 'bg-gradient-to-b from-[#F5E0A9] to-[#FAF3E3] border-[#C99B3B] shadow-sm'
                    : 'bg-[#FAF3E3] border-[#E6DAC0] hover:border-[#D3C2A3]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-2 rounded-xl ${
                        isNext ? 'bg-[#0F3D34] text-white' : 'bg-[#F0E6CE] text-[#0F3D34]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-[#14241F]">{label}</span>
                  </div>

                  {isNext && (
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[#0F3D34] text-white font-bold uppercase tracking-wider">
                      {isEn ? 'Next' : isAr ? 'التالي' : 'আসন্ন'}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <span className="text-xl sm:text-2xl font-mono font-bold text-[#14241F]">
                    {item.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tahajjud & Qiyamul Layl Indicator */}
      {prayerTimes && (
        <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex items-center justify-between gap-4 text-xs text-[#4F5D57]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0F3D34]/10 text-[#0F3D34]">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-[#14241F] block text-sm">
                {isEn ? 'Tahajjud (Last Third of Night)' : isAr ? 'ثلث الليل الأخير (التهجد)' : 'তাহাজ্জুদ (রাত্রির শেষ তৃতীয়াংশ)'}
              </span>
              <span className="text-[#5B6862] text-[11px]">
                {isEn
                  ? 'Best time for voluntary nocturnal prayer & supplications'
                  : isAr
                  ? 'أفضل أوقات الدعاء والقيام والتضرع إلى الله'
                  : 'নফল সালাত ও দোয়ার সর্বোত্তম মহিমান্বিত সময়'}
              </span>
            </div>
          </div>
          <span className="font-mono text-base font-bold text-white bg-[#0F3D34] px-3.5 py-1.5 rounded-xl shadow-xs shrink-0">
            {prayerTimes.tahajjud}
          </span>
        </div>
      )}

      {/* 64 Districts of Bangladesh City Switcher Modal */}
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
        gpsError={error}
      />
    </div>
  );
};
