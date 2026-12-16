/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  Bell,
  BellOff,
  Volume2,
  Square,
  Play,
  ShieldCheck,
  Clock,
  BookOpen,
  Moon,
  Sun,
  RefreshCw,
  MapPin,
  Vibrate,
  BatteryCharging,
  AlarmClock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { calculatePrayerTimes } from '../utils/islamicCalculations';
import { useUserLocation } from '../utils/useUserLocation';
import {
  PRAYER_CALCULATION_METHODS,
  usePrayerSettings,
} from '../utils/prayerSettings';
import {
  AdhanTrackId,
  DEFAULT_MORNING_QURAN_BODY,
  DEFAULT_MORNING_QURAN_TITLE,
  DEFAULT_NIGHT_QURAN_BODY,
  DEFAULT_NIGHT_QURAN_TITLE,
  NativePermissionStatus,
  NotificationSlotType,
  PrayerKey,
  QuranSoundMode,
  SALAH_KEYS,
  SalahSoundMode,
  ScheduledSummary,
  getNativePermissionStatus,
  getNativeScheduledSummary,
  isNativeNotificationBridgeAvailable,
  openNativeAppNotificationSettings,
  openNativeBatterySettings,
  playAdhanPreview,
  requestNativeExactAlarmPermission,
  requestNativeNotificationPermission,
  stopAdhanPreview,
  triggerTestNotification,
  useNotificationSettings,
} from '../utils/notificationSettings';

const CitySwitcherModal = lazy(() =>
  import('./CitySwitcherModal').then((m) => ({ default: m.CitySwitcherModal }))
);

interface NotificationSettingsViewProps {
  language: ExplanationLanguage;
  onNavigateToSalat?: () => void;
  onNavigateToQuran?: () => void;
}

function parse12hToMinutes(timeStr: string): number {
  const m = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + mins;
}

function formatMinutes12h(totalMins: number): string {
  const safe = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(safe / 60);
  const m = safe % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}

export const NotificationSettingsView: React.FC<NotificationSettingsViewProps> = ({
  language,
  onNavigateToSalat,
  onNavigateToQuran,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const {
    location,
    requestLocation,
    setManualLocation,
    isRequesting,
    error: locError,
  } = useUserLocation({ autoTrack: false });
  const { settings: prayerSettings } = usePrayerSettings();
  const { settings, updateSettings } = useNotificationSettings(language);

  const isNativeApk = isNativeNotificationBridgeAvailable();
  const [showCitySwitcher, setShowCitySwitcher] = useState(false);
  const [permStatus, setPermStatus] = useState<NativePermissionStatus | null>(null);
  const [nativeSummary, setNativeSummary] = useState<ScheduledSummary | null>(null);
  const [playingPreviewKey, setPlayingPreviewKey] = useState<string | null>(null);
  const [testSlot, setTestSlot] = useState<NotificationSlotType>('fajr');
  const [testCountdown, setTestCountdown] = useState<number>(0);
  const [testFeedback, setTestFeedback] = useState<{
    title: string;
    body: string;
    targetTab: 'salat' | 'quran';
    nativeDispatched: boolean;
  } | null>(null);
  const [showScheduleList, setShowScheduleList] = useState<boolean>(true);

  const refreshNativeStatus = useCallback(() => {
    if (!isNativeApk) return;
    setPermStatus(getNativePermissionStatus());
    setNativeSummary(getNativeScheduledSummary());
  }, [isNativeApk]);

  useEffect(() => {
    refreshNativeStatus();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        refreshNativeStatus();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      stopAdhanPreview();
    };
  }, [refreshNativeStatus]);

  // Refresh native summary shortly after settings updates inside APK
  useEffect(() => {
    if (!isNativeApk) return;
    const id = window.setTimeout(() => {
      refreshNativeStatus();
    }, 280);
    return () => window.clearTimeout(id);
  }, [settings, isNativeApk, refreshNativeStatus]);

  useEffect(() => {
    if (testCountdown <= 0) return;
    const timer = window.setTimeout(() => {
      setTestCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [testCountdown]);

  const customOffsetHours =
    typeof location?.utcOffsetSeconds === 'number'
      ? location.utcOffsetSeconds / 3600
      : undefined;

  const todayTimes = useMemo(() => {
    return calculatePrayerTimes(
      location.latitude,
      location.longitude,
      new Date(),
      prayerSettings.asrMethod,
      prayerSettings.fajrAngle,
      prayerSettings.ishaAngle,
      customOffsetHours,
      prayerSettings.ishaIntervalMinutes,
      location.timezone
    );
  }, [location, prayerSettings, customOffsetHours]);

  const morningQuranTimeFormatted = useMemo(() => {
    const fajrMin = parse12hToMinutes(todayTimes.fajr);
    return formatMinutes12h(fajrMin + settings.quranMorning.delayMinutes);
  }, [todayTimes.fajr, settings.quranMorning.delayMinutes]);

  const nightQuranTimeFormatted = useMemo(() => {
    return formatMinutes12h(settings.quranNight.hour * 60 + settings.quranNight.minute);
  }, [settings.quranNight.hour, settings.quranNight.minute]);

  const nightInputValue = `${String(settings.quranNight.hour).padStart(2, '0')}:${String(
    settings.quranNight.minute
  ).padStart(2, '0')}`;

  const prayerLabels: Record<PrayerKey, { en: string; bn: string; ar: string }> = {
    fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر' },
    dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر' },
    asr: { en: 'Asr', bn: 'আসর', ar: 'العصر' },
    maghrib: { en: 'Maghrib', bn: 'মাগরিব', ar: 'المغرب' },
    isha: { en: 'Isha', bn: 'ইশা', ar: 'العشاء' },
  };

  const trackOptions: Array<{ id: AdhanTrackId; en: string; bn: string; ar: string }> = [
    { id: 'adhan_makkah', en: 'Makkah (Al-Haram)', bn: 'মক্কা (হারাম শরীফ)', ar: 'أذان مكة' },
    { id: 'adhan_madinah', en: 'Madinah', bn: 'মদিনা', ar: 'أذان المدينة' },
    { id: 'adhan_classic', en: 'Classic Adhan', bn: 'ক্লাসিক আযান', ar: 'الأذان التقليدي' },
  ];

  const slotLabelForTest = (slot: NotificationSlotType): string => {
    if (slot === 'quran_morning') {
      return isEn ? 'Morning Quran (After Fajr)' : isAr ? 'تذكير القرآن الصباحي' : 'সকালের কুরআন (ফজরের পর)';
    }
    if (slot === 'quran_night') {
      return isEn ? 'Night Quran (10 PM)' : isAr ? 'تذكير القرآن المسائي' : 'রাতের কুরআন রিমাইন্ডার';
    }
    return prayerLabels[slot][language];
  };

  const todayFormattedByPrayer: Record<PrayerKey, string> = {
    fajr: todayTimes.fajr,
    dhuhr: todayTimes.dhuhr,
    asr: todayTimes.asr,
    maghrib: todayTimes.maghrib,
    isha: todayTimes.isha,
  };

  const handleTogglePreview = (
    previewKey: string,
    trackId: AdhanTrackId | 'quran_chime',
    mode: SalahSoundMode | QuranSoundMode
  ) => {
    if (playingPreviewKey === previewKey) {
      stopAdhanPreview();
      setPlayingPreviewKey(null);
      return;
    }
    const started = playAdhanPreview(trackId, mode, () => {
      setPlayingPreviewKey((curr) => (curr === previewKey ? null : curr));
    });
    if (started) {
      setPlayingPreviewKey(previewKey);
    }
  };

  const handleRunTest = async (slot: NotificationSlotType, delaySeconds: number) => {
    if (delaySeconds > 0) {
      setTestCountdown(delaySeconds);
    }
    const res = await triggerTestNotification(slot, delaySeconds, settings);
    setTestFeedback(res);
  };

  const methodObj =
    PRAYER_CALCULATION_METHODS[prayerSettings.methodId] || PRAYER_CALCULATION_METHODS.ifb;
  const methodLabel = isEn ? methodObj.labelEn : isAr ? methodObj.labelAr : methodObj.labelBn;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 pb-24 space-y-6 animate-in fade-in duration-200">
      {/* Page Intro Header */}
      <section className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B47D1E]">
              <Bell className="w-4 h-4 shrink-0" />
              <span>
                {isEn
                  ? 'Daily Salah & Quran Notification System'
                  : isAr
                  ? 'نظام تنبيهات الصلاة والقرآن الكريم'
                  : 'দৈনিক সালাত ও কুরআন নোটিফিকেশন'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#14241F] tracking-tight">
              {isEn
                ? 'Adhan Alerts & Quran Reminders'
                : isAr
                ? 'تنبيهات الأذان وأوقات تلاوة القرآن'
                : 'আযান অ্যালার্ট ও কুরআন তিলাওয়াত রিমাইন্ডার'}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5B6862]">
              <span className="inline-flex items-center gap-1 font-medium text-[#0F3D34]">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {location.displayName}
              </span>
              {typeof location.accuracy === 'number' && location.source === 'gps' && (
                <span className="text-[10px] font-mono font-semibold text-[#0F3D34] bg-[#0F3D34]/10 px-1.5 py-0.5 rounded-md">
                  {location.locationProvider === 'google-gps'
                    ? 'Google GPS'
                    : location.locationProvider === 'google-geolocation'
                    ? 'Google Location'
                    : 'GPS'}{' '}
                  ±{Math.round(location.accuracy)}m
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span>{methodLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {prayerSettings.asrMethod === 'hanafi'
                  ? isEn
                    ? 'Hanafi Asr'
                    : isAr
                    ? 'العصر الحنفي'
                    : 'হানাফী আসর'
                  : isEn
                  ? 'Standard Asr'
                  : isAr
                  ? 'العصر الشافعي'
                  : 'শাফেয়ী আসর'}
              </span>
            </div>
            {location.formattedAddress &&
              location.formattedAddress !== location.displayName && (
                <p className="text-[11px] text-[#5B6862] leading-snug">
                  {location.formattedAddress}{' '}
                  <span className="font-mono text-[10px]">
                    ({location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°)
                  </span>
                </p>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void requestLocation()}
              disabled={isRequesting}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-[#0F3D34] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${isRequesting ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Sync GPS' : isAr ? 'تحديث GPS' : 'জিপিএস সিঙ্ক'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCitySwitcher(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-[#0F3D34] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-4 h-4" />
              <span>{isEn ? 'Map' : isAr ? 'الخريطة' : 'ম্যাপ'}</span>
            </button>
            {onNavigateToSalat && (
              <button
                type="button"
                onClick={onNavigateToSalat}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Clock className="w-4 h-4" />
                <span>{isEn ? 'Prayer Times' : isAr ? 'المواقيت' : 'নামাযের সময়'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Native Permission & Delivery Status Bar */}
        <div className="pt-4 border-t border-[#E6DAC0] space-y-3">
          {isNativeApk && permStatus ? (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                <div className="flex items-center gap-1.5">
                  {permStatus.postNotificationsGranted && permStatus.notificationsEnabled ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0F3D34] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span className="font-semibold text-[#14241F]">
                    {isEn ? 'Notifications:' : isAr ? 'الإشعارات:' : 'নোটিফিকেশন:'}
                  </span>
                  <span className="text-[#4F5D57]">
                    {permStatus.postNotificationsGranted && permStatus.notificationsEnabled
                      ? isEn
                        ? 'Allowed'
                        : isAr
                        ? 'مسموح'
                        : 'অনুমোদিত'
                      : isEn
                      ? 'Action Needed'
                      : isAr
                      ? 'يحتاج إذن'
                      : 'অনুমতি দিন'}
                  </span>
                </div>

                <span aria-hidden="true" className="text-[#C8B99B] hidden sm:inline">
                  ·
                </span>

                <div className="flex items-center gap-1.5">
                  {permStatus.canScheduleExactAlarms ? (
                    <AlarmClock className="w-4 h-4 text-[#0F3D34] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span className="font-semibold text-[#14241F]">
                    {isEn ? 'Exact Alarms:' : isAr ? 'المنبه الدقيق:' : 'সঠিক অ্যালার্ম:'}
                  </span>
                  <span className="text-[#4F5D57]">
                    {permStatus.canScheduleExactAlarms
                      ? isEn
                        ? 'Exact Timing Ready'
                        : isAr
                        ? 'جاهز'
                        : 'সক্রিয়'
                      : isEn
                      ? 'Enable for Exact Adhan'
                      : isAr
                      ? 'يرجى التفعيل'
                      : 'চালু করুন'}
                  </span>
                </div>

                <span aria-hidden="true" className="text-[#C8B99B] hidden sm:inline">
                  ·
                </span>

                <div className="flex items-center gap-1.5">
                  <BatteryCharging
                    className={`w-4 h-4 shrink-0 ${
                      permStatus.batteryOptimizationIgnored ? 'text-[#0F3D34]' : 'text-[#B47D1E]'
                    }`}
                  />
                  <span className="font-semibold text-[#14241F]">
                    {isEn ? 'Background:' : isAr ? 'الخلفية:' : 'ব্যাকগ্রাউন্ড:'}
                  </span>
                  <span className="text-[#4F5D57]">
                    {permStatus.batteryOptimizationIgnored
                      ? isEn
                        ? 'Unrestricted'
                        : isAr
                        ? 'غير مقيد'
                        : 'বাধাহীন'
                      : isEn
                      ? 'Battery Optimized'
                      : isAr
                      ? 'مقيد بالبطارية'
                      : 'ব্যাটারি অপ্টিমাইজড'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(!permStatus.postNotificationsGranted || !permStatus.notificationsEnabled) && (
                  <button
                    type="button"
                    onClick={() => {
                      requestNativeNotificationPermission();
                      window.setTimeout(refreshNativeStatus, 700);
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F3D34] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Allow Notifications' : isAr ? 'تفعيل الإشعارات' : 'অনুমতি দিন'}
                  </button>
                )}
                {!permStatus.canScheduleExactAlarms && (
                  <button
                    type="button"
                    onClick={() => requestNativeExactAlarmPermission()}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#B47D1E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Allow Exact Alarms' : isAr ? 'تفعيل الدقة' : 'অ্যালার্ম অনুমতি'}
                  </button>
                )}
                {!permStatus.batteryOptimizationIgnored && (
                  <button
                    type="button"
                    onClick={() => openNativeBatterySettings()}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-[#0F3D34] text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {isEn
                      ? 'Allow Background Adhan'
                      : isAr
                      ? 'استثناء البطارية'
                      : 'ব্যাটারি ছাড় দিন'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openNativeAppNotificationSettings()}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-[#4F5D57] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Channel Settings' : isAr ? 'إعدادات القنوات' : 'চ্যানেল সেটিংস'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5B6862]">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0F3D34] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Configure your 5 daily Salah & 2 Quran alerts here. Full background Adhan & reboot persistence run natively in the Android APK.'
                    : isAr
                    ? 'خصّص تنبيهات الصلوات الخمس وتلاوة القرآن هنا. يعمل الأذان في الخلفية وإعادة الجدولة تلقائياً في تطبيق أندرويد APK.'
                    : 'এখানে আপনার ৫ ওয়াক্ত সালাত ও দৈনিক ২টি কুরআন রিমাইন্ডার সেট করুন। ফোন বন্ধ বা রিস্টার্ট হলেও Android APK-তে আযান স্বয়ংক্রিয়ভাবে বাজবে।'}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Module 1: Daily Salah Notification System */}
      <section className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#14241F] flex items-center gap-2">
              <Sun className="w-5 h-5 text-[#B47D1E]" />
              <span>
                {isEn
                  ? 'Daily Salah Notifications (5 Prayers)'
                  : isAr
                  ? 'تنبيهات الصلوات الخمس اليومية'
                  : 'দৈনিক ৫ ওয়াক্ত সালাত নোটিফিকেশন'}
              </span>
            </h2>
            <p className="text-xs text-[#5B6862]">
              {isEn
                ? 'Calculated automatically for your location, calculation method, and Asr madhhab.'
                : isAr
                ? 'يتم الحساب تلقائياً حسب موقعك وطريقة الحساب ومذهب العصر.'
                : 'আপনার অবস্থান, গণনা পদ্ধতি ও আসর মাযহাব অনুযায়ী স্বয়ংক্রিয়ভাবে নির্ধারিত।'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.salahMasterEnabled}
            onClick={() =>
              updateSettings((prev) => ({
                ...prev,
                salahMasterEnabled: !prev.salahMasterEnabled,
              }))
            }
            className={`min-h-[44px] px-4 py-2 rounded-xl font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
              settings.salahMasterEnabled
                ? 'bg-[#0F3D34] text-white'
                : 'bg-[#FCFBF4] border border-[#D8CBAF] text-[#5B6862]'
            }`}
          >
            {settings.salahMasterEnabled ? (
              <Bell className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4" />
            )}
            <span>
              {settings.salahMasterEnabled
                ? isEn
                  ? 'Salah Alerts On'
                  : isAr
                  ? 'التنبيهات مفعلة'
                  : 'সালাত অ্যালার্ট চালু'
                : isEn
                ? 'Salah Alerts Paused'
                : isAr
                ? 'التنبيهات متوقفة'
                : 'সালাত অ্যালার্ট বন্ধ'}
            </span>
          </button>
        </div>

        {/* Quick Global Sound & Preview Bar */}
        <div className="pt-4 border-t border-[#E6DAC0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4F5D57] mr-1">
              {isEn ? 'Apply sound to all:' : isAr ? 'تطبيق للكل:' : 'সবার জন্য শব্দ:'}
            </span>
            {(
              [
                { id: 'full_adhan', en: 'Full Adhan', bn: 'পূর্ণ আযান', ar: 'أذان كامل' },
                { id: 'short_adhan', en: 'Short Takbir', bn: 'সংক্ষিপ্ত তাকবীর', ar: 'أذان قصير' },
                { id: 'silent', en: 'Silent', bn: 'নীরব', ar: 'صامت' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  updateSettings((prev) => {
                    const nextPrayers = { ...prev.prayers };
                    for (const k of SALAH_KEYS) {
                      nextPrayers[k] = { ...nextPrayers[k], soundMode: opt.id };
                    }
                    return { ...prev, prayers: nextPrayers };
                  })
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#E0D2B4] text-xs font-medium text-[#14241F] transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEn ? opt.en : isAr ? opt.ar : opt.bn}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4F5D57] mr-1">
              {isEn ? 'Default Adhan:' : isAr ? 'المؤذن:' : 'আযানের সুর:'}
            </span>
            {trackOptions.map((trk) => (
              <div key={trk.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings((prev) => {
                      const nextPrayers = { ...prev.prayers };
                      for (const k of SALAH_KEYS) {
                        nextPrayers[k] = { ...nextPrayers[k], adhanTrack: trk.id };
                      }
                      return { ...prev, prayers: nextPrayers };
                    })
                  }
                  className="min-h-[44px] px-3 py-2 rounded-l-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#E0D2B4] text-xs font-medium text-[#14241F] cursor-pointer whitespace-nowrap"
                >
                  {isEn ? trk.en : isAr ? trk.ar : trk.bn}
                </button>
                <button
                  type="button"
                  onClick={() => handleTogglePreview(`global_${trk.id}`, trk.id, 'full_adhan')}
                  aria-label={`Preview ${trk.en}`}
                  className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-r-xl border border-l-0 border-[#E0D2B4] flex items-center justify-center cursor-pointer transition-colors ${
                    playingPreviewKey === `global_${trk.id}`
                      ? 'bg-[#0F3D34] text-white'
                      : 'bg-[#F4EBD4] hover:bg-[#EADCB9] text-[#0F3D34]'
                  }`}
                >
                  {playingPreviewKey === `global_${trk.id}` ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 5 Daily Prayer Rows */}
        <div
          className={`divide-y divide-[#E6DAC0] border-t border-[#E6DAC0] transition-opacity ${
            settings.salahMasterEnabled ? 'opacity-100' : 'opacity-55'
          }`}
        >
          {SALAH_KEYS.map((key) => {
            const pCfg = settings.prayers[key];
            const nativeSlot = nativeSummary?.slots?.find((s) => s.slotKey === key);
            const prayerTimeLabel =
              nativeSlot?.todayTimeFormatted || todayFormattedByPrayer[key];
            const isPreviewingThis = playingPreviewKey === `row_${key}`;

            return (
              <div
                key={key}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Left: Toggle, Prayer Name & Dynamic Time */}
                <div className="flex items-center justify-between lg:justify-start gap-3 min-w-[220px]">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={pCfg.enabled}
                      aria-label={`Toggle ${prayerLabels[key].en} notification`}
                      onClick={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          prayers: {
                            ...prev.prayers,
                            [key]: { ...prev.prayers[key], enabled: !prev.prayers[key].enabled },
                          },
                        }))
                      }
                      className={`w-12 h-11 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                        pCfg.enabled
                          ? 'bg-[#0F3D34] border-[#0F3D34] text-white'
                          : 'bg-[#FCFBF4] border-[#D8CBAF] text-[#7A857F]'
                      }`}
                    >
                      {pCfg.enabled ? (
                        <Bell className="w-4 h-4" />
                      ) : (
                        <BellOff className="w-4 h-4" />
                      )}
                    </button>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-[#14241F]">
                          {prayerLabels[key][language]}
                        </span>
                        <span className="text-sm font-bold text-[#0F3D34] tabular-nums">
                          {prayerTimeLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B6862] tabular-nums">
                        {nativeSlot
                          ? nativeSlot.enabled
                            ? `${
                                isEn ? 'Next:' : isAr ? 'التالي:' : 'পরবর্তী:'
                              } ${nativeSlot.nextTriggerFormatted}`
                            : isEn
                            ? 'Paused'
                            : isAr
                            ? 'متوقف'
                            : 'বন্ধ'
                          : isEn
                          ? 'Follows calculated prayer time'
                          : isAr
                          ? 'يتبع وقت الصلاة المحسوب'
                          : 'লোকেশন সময় অনুযায়ী'}
                      </p>
                    </div>
                  </div>

                  {/* Quick Test on mobile right */}
                  <button
                    type="button"
                    onClick={() => void handleRunTest(key, 0)}
                    className="lg:hidden min-h-[44px] px-3 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-xs font-semibold text-[#0F3D34] cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Test' : isAr ? 'تجربة' : 'টেস্ট'}
                  </button>
                </div>

                {/* Right: Sound mode, Adhan track, Advance reminder, Vibration, Preview, Test */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Sound Mode */}
                  <div className="flex items-center bg-[#EFE6D2] p-1 rounded-xl border border-[#DFD2B6]">
                    {(
                      [
                        { id: 'full_adhan', en: 'Full', bn: 'পূর্ণ', ar: 'كامل' },
                        { id: 'short_adhan', en: 'Short', bn: 'সংক্ষিপ্ত', ar: 'قصير' },
                        { id: 'silent', en: 'Silent', bn: 'নীরব', ar: 'صامت' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          updateSettings((prev) => ({
                            ...prev,
                            prayers: {
                              ...prev.prayers,
                              [key]: { ...prev.prayers[key], soundMode: m.id },
                            },
                          }))
                        }
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          pCfg.soundMode === m.id
                            ? 'bg-[#0F3D34] text-white'
                            : 'text-[#4F5D57] hover:text-[#14241F]'
                        }`}
                      >
                        {isEn ? m.en : isAr ? m.ar : m.bn}
                      </button>
                    ))}
                  </div>

                  {/* Track Selector when Full Adhan */}
                  {pCfg.soundMode === 'full_adhan' && (
                    <select
                      aria-label={`${prayerLabels[key].en} Adhan Voice`}
                      value={pCfg.adhanTrack}
                      onChange={(e) => {
                        const val = e.target.value as AdhanTrackId;
                        updateSettings((prev) => ({
                          ...prev,
                          prayers: {
                            ...prev.prayers,
                            [key]: { ...prev.prayers[key], adhanTrack: val },
                          },
                        }));
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-xs font-medium text-[#14241F] cursor-pointer"
                    >
                      {trackOptions.map((trk) => (
                        <option key={trk.id} value={trk.id}>
                          {isEn ? trk.en : isAr ? trk.ar : trk.bn}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Advance Reminder */}
                  <select
                    aria-label={`${prayerLabels[key].en} Advance Reminder`}
                    value={pCfg.advanceMinutes}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateSettings((prev) => ({
                        ...prev,
                        prayers: {
                          ...prev.prayers,
                          [key]: { ...prev.prayers[key], advanceMinutes: val },
                        },
                      }));
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-xs font-medium text-[#14241F] cursor-pointer"
                  >
                    <option value={0}>
                      {isEn ? 'At Prayer Time' : isAr ? 'عند الأذان' : 'ঠিক ওয়াক্তে'}
                    </option>
                    <option value={5}>
                      {isEn ? '+5m Early Alert' : isAr ? 'قبل ٥ دقائق' : '৫ মি. আগে সতর্কতা'}
                    </option>
                    <option value={10}>
                      {isEn ? '+10m Early Alert' : isAr ? 'قبل ١٠ دقائق' : '১০ মি. আগে সতর্কতা'}
                    </option>
                    <option value={15}>
                      {isEn ? '+15m Early Alert' : isAr ? 'قبل ١٥ دقيقة' : '১৫ মি. আগে সতর্কতা'}
                    </option>
                  </select>

                  {/* Vibration */}
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings((prev) => ({
                        ...prev,
                        prayers: {
                          ...prev.prayers,
                          [key]: { ...prev.prayers[key], vibrate: !prev.prayers[key].vibrate },
                        },
                      }))
                    }
                    aria-label={`Vibration for ${prayerLabels[key].en}`}
                    title={isEn ? 'Toggle vibration' : isAr ? 'تبديل الاهتزاز' : 'ভাইব্রেশন চালু/বন্ধ'}
                    className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                      pCfg.vibrate
                        ? 'bg-[#EAF3EF] border-[#9EC3B5] text-[#0F3D34]'
                        : 'bg-[#FCFBF4] border-[#D8CBAF] text-[#8A948F]'
                    }`}
                  >
                    <Vibrate className="w-4 h-4" />
                  </button>

                  {/* Sound Preview */}
                  {pCfg.soundMode !== 'silent' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleTogglePreview(`row_${key}`, pCfg.adhanTrack, pCfg.soundMode)
                      }
                      aria-label={`Preview ${prayerLabels[key].en} sound`}
                      className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                        isPreviewingThis
                          ? 'bg-[#0F3D34] border-[#0F3D34] text-white'
                          : 'bg-[#FCFBF4] hover:bg-[#EFE6D2] border-[#D8CBAF] text-[#0F3D34]'
                      }`}
                    >
                      {isPreviewingThis ? (
                        <Square className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  )}

                  {/* Desktop Quick Test */}
                  <button
                    type="button"
                    onClick={() => void handleRunTest(key, 0)}
                    className="hidden lg:inline-flex min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-xs font-semibold text-[#0F3D34] items-center justify-center cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Test' : isAr ? 'تجربة' : 'টেস্ট'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Module 2: Daily Quran Reading Reminders */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 2A: Morning Quran Reminder (Dynamic Fajr + delay) */}
        <div className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F3D34]">
                <BookOpen className="w-4 h-4" />
                <span>
                  {isEn
                    ? 'Morning Quran Reminder'
                    : isAr
                    ? 'تذكير القرآن الصباحي'
                    : 'সকালের কুরআন রিমাইন্ডার'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#14241F] tabular-nums">
                {morningQuranTimeFormatted}
              </h3>
              <p className="text-xs text-[#5B6862] tabular-nums">
                {isEn
                  ? `Automatically follows Fajr (${todayTimes.fajr}) + ${settings.quranMorning.delayMinutes} min`
                  : isAr
                  ? `تلقائياً بعد الفجر (${todayTimes.fajr}) بـ ${settings.quranMorning.delayMinutes} دقيقة`
                  : `ফজর (${todayTimes.fajr})-এর ${settings.quranMorning.delayMinutes} মিনিট পর স্বয়ংক্রিয় সময়`}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.quranMorning.enabled}
              onClick={() =>
                updateSettings((prev) => ({
                  ...prev,
                  quranMorning: {
                    ...prev.quranMorning,
                    enabled: !prev.quranMorning.enabled,
                  },
                }))
              }
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                settings.quranMorning.enabled
                  ? 'bg-[#0F3D34] text-white'
                  : 'bg-[#FCFBF4] border border-[#D8CBAF] text-[#5B6862]'
              }`}
            >
              {settings.quranMorning.enabled ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              <span>
                {settings.quranMorning.enabled
                  ? isEn
                    ? 'On'
                    : isAr
                    ? 'مفعل'
                    : 'চালু'
                  : isEn
                  ? 'Off'
                  : isAr
                  ? 'متوقف'
                  : 'বন্ধ'}
              </span>
            </button>
          </div>

          {/* Delay After Fajr + Sound & Vibration */}
          <div className="pt-4 border-t border-[#E6DAC0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#4F5D57]">
                {isEn
                  ? 'Delay after Fajr'
                  : isAr
                  ? 'المدة بعد الفجر'
                  : 'ফজরের পর কত মিনিট'}
              </label>
              <select
                value={settings.quranMorning.delayMinutes}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    quranMorning: {
                      ...prev.quranMorning,
                      delayMinutes: Number(e.target.value),
                    },
                  }))
                }
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-xs font-semibold text-[#14241F] cursor-pointer"
              >
                {[5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {isEn ? `${m} minutes after Fajr` : isAr ? `بعد الفجر بـ ${m} دقيقة` : `ফজরের ${m} মিনিট পর`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center bg-[#EFE6D2] p-1 rounded-xl border border-[#DFD2B6]">
                {(
                  [
                    { id: 'chime', en: 'Gentle Chime', bn: 'মৃদু ঘণ্টাধ্বনি', ar: 'نغمة هادئة' },
                    { id: 'silent', en: 'Silent', bn: 'নীরব', ar: 'صامت' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      updateSettings((prev) => ({
                        ...prev,
                        quranMorning: { ...prev.quranMorning, soundMode: mode.id },
                      }))
                    }
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      settings.quranMorning.soundMode === mode.id
                        ? 'bg-[#0F3D34] text-white'
                        : 'text-[#4F5D57]'
                    }`}
                  >
                    {isEn ? mode.en : isAr ? mode.ar : mode.bn}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings((prev) => ({
                      ...prev,
                      quranMorning: {
                        ...prev.quranMorning,
                        vibrate: !prev.quranMorning.vibrate,
                      },
                    }))
                  }
                  aria-label="Morning Quran vibration"
                  className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer ${
                    settings.quranMorning.vibrate
                      ? 'bg-[#EAF3EF] border-[#9EC3B5] text-[#0F3D34]'
                      : 'bg-[#FCFBF4] border-[#D8CBAF] text-[#8A948F]'
                  }`}
                >
                  <Vibrate className="w-4 h-4" />
                </button>
                {settings.quranMorning.soundMode !== 'silent' && (
                  <button
                    type="button"
                    onClick={() => handleTogglePreview('qm_chime', 'quran_chime', 'chime')}
                    aria-label="Preview morning Quran chime"
                    className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer ${
                      playingPreviewKey === 'qm_chime'
                        ? 'bg-[#0F3D34] border-[#0F3D34] text-white'
                        : 'bg-[#FCFBF4] hover:bg-[#EFE6D2] border-[#D8CBAF] text-[#0F3D34]'
                    }`}
                  >
                    {playingPreviewKey === 'qm_chime' ? (
                      <Square className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleRunTest('quran_morning', 0)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-xs font-semibold text-[#0F3D34] cursor-pointer whitespace-nowrap"
                >
                  {isEn ? 'Test' : isAr ? 'تجربة' : 'টেস্ট'}
                </button>
              </div>
            </div>

            {/* Notification Copy */}
            <div className="space-y-2 pt-2">
              <input
                type="text"
                value={settings.quranMorning.customTitle}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    quranMorning: { ...prev.quranMorning, customTitle: e.target.value },
                  }))
                }
                placeholder={DEFAULT_MORNING_QURAN_TITLE}
                aria-label="Morning Quran reminder title"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#DFD2B6] text-xs font-semibold text-[#14241F] placeholder:text-[#7A857F]"
              />
              <textarea
                rows={2}
                value={settings.quranMorning.customBody}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    quranMorning: { ...prev.quranMorning, customBody: e.target.value },
                  }))
                }
                placeholder={DEFAULT_MORNING_QURAN_BODY}
                aria-label="Morning Quran reminder message"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#DFD2B6] text-xs text-[#4F5D57] placeholder:text-[#7A857F] resize-none"
              />
            </div>
          </div>
        </div>

        {/* Card 2B: Night Quran Reminder (Default 10:00 PM) */}
        <div className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F3D34]">
                <Moon className="w-4 h-4" />
                <span>
                  {isEn
                    ? 'Night Quran Reminder'
                    : isAr
                    ? 'تذكير القرآن المسائي'
                    : 'রাতের কুরআন রিমাইন্ডার'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#14241F] tabular-nums">
                {nightQuranTimeFormatted}
              </h3>
              <p className="text-xs text-[#5B6862]">
                {isEn
                  ? 'Peaceful evening reminder before sleep (default 10:00 PM).'
                  : isAr
                  ? 'تذكير ليلي هادئ قبل النوم (الافتراضي ١٠:٠٠ م).'
                  : 'ঘুমানোর আগে শান্তিপূর্ণ কুরআন তিলাওয়াতের স্মরণ (ডিফল্ট রাত ১০:০০টা)।'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.quranNight.enabled}
              onClick={() =>
                updateSettings((prev) => ({
                  ...prev,
                  quranNight: {
                    ...prev.quranNight,
                    enabled: !prev.quranNight.enabled,
                  },
                }))
              }
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                settings.quranNight.enabled
                  ? 'bg-[#0F3D34] text-white'
                  : 'bg-[#FCFBF4] border border-[#D8CBAF] text-[#5B6862]'
              }`}
            >
              {settings.quranNight.enabled ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              <span>
                {settings.quranNight.enabled
                  ? isEn
                    ? 'On'
                    : isAr
                    ? 'مفعل'
                    : 'চালু'
                  : isEn
                  ? 'Off'
                  : isAr
                  ? 'متوقف'
                  : 'বন্ধ'}
              </span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E6DAC0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="night-quran-time" className="text-xs font-semibold text-[#4F5D57]">
                {isEn ? 'Daily Reminder Time' : isAr ? 'وقت التذكير اليومي' : 'দৈনিক সময়'}
              </label>
              <input
                id="night-quran-time"
                type="time"
                value={nightInputValue}
                onChange={(e) => {
                  const parts = e.target.value.split(':');
                  if (parts.length === 2) {
                    const h = parseInt(parts[0], 10);
                    const m = parseInt(parts[1], 10);
                    if (!Number.isNaN(h) && !Number.isNaN(m)) {
                      updateSettings((prev) => ({
                        ...prev,
                        quranNight: { ...prev.quranNight, hour: h, minute: m },
                      }));
                    }
                  }
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-xs font-bold text-[#14241F] tabular-nums cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center bg-[#EFE6D2] p-1 rounded-xl border border-[#DFD2B6]">
                {(
                  [
                    { id: 'chime', en: 'Gentle Chime', bn: 'মৃদু ঘণ্টাধ্বনি', ar: 'نغمة هادئة' },
                    { id: 'silent', en: 'Silent', bn: 'নীরব', ar: 'صامت' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      updateSettings((prev) => ({
                        ...prev,
                        quranNight: { ...prev.quranNight, soundMode: mode.id },
                      }))
                    }
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      settings.quranNight.soundMode === mode.id
                        ? 'bg-[#0F3D34] text-white'
                        : 'text-[#4F5D57]'
                    }`}
                  >
                    {isEn ? mode.en : isAr ? mode.ar : mode.bn}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings((prev) => ({
                      ...prev,
                      quranNight: {
                        ...prev.quranNight,
                        vibrate: !prev.quranNight.vibrate,
                      },
                    }))
                  }
                  aria-label="Night Quran vibration"
                  className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer ${
                    settings.quranNight.vibrate
                      ? 'bg-[#EAF3EF] border-[#9EC3B5] text-[#0F3D34]'
                      : 'bg-[#FCFBF4] border-[#D8CBAF] text-[#8A948F]'
                  }`}
                >
                  <Vibrate className="w-4 h-4" />
                </button>
                {settings.quranNight.soundMode !== 'silent' && (
                  <button
                    type="button"
                    onClick={() => handleTogglePreview('qn_chime', 'quran_chime', 'chime')}
                    aria-label="Preview night Quran chime"
                    className={`min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center cursor-pointer ${
                      playingPreviewKey === 'qn_chime'
                        ? 'bg-[#0F3D34] border-[#0F3D34] text-white'
                        : 'bg-[#FCFBF4] hover:bg-[#EFE6D2] border-[#D8CBAF] text-[#0F3D34]'
                    }`}
                  >
                    {playingPreviewKey === 'qn_chime' ? (
                      <Square className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleRunTest('quran_night', 0)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-xs font-semibold text-[#0F3D34] cursor-pointer whitespace-nowrap"
                >
                  {isEn ? 'Test' : isAr ? 'تجربة' : 'টেস্ট'}
                </button>
              </div>
            </div>

            {/* Notification Copy */}
            <div className="space-y-2 pt-2">
              <input
                type="text"
                value={settings.quranNight.customTitle}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    quranNight: { ...prev.quranNight, customTitle: e.target.value },
                  }))
                }
                placeholder={DEFAULT_NIGHT_QURAN_TITLE}
                aria-label="Night Quran reminder title"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#DFD2B6] text-xs font-semibold text-[#14241F] placeholder:text-[#7A857F]"
              />
              <textarea
                rows={2}
                value={settings.quranNight.customBody}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    quranNight: { ...prev.quranNight, customBody: e.target.value },
                  }))
                }
                placeholder={DEFAULT_NIGHT_QURAN_BODY}
                aria-label="Night Quran reminder message"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#DFD2B6] text-xs text-[#4F5D57] placeholder:text-[#7A857F] resize-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Test Mode & Live Daily Schedule Verification */}
      <section className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#14241F]">
              {isEn
                ? 'Test Notifications & Scheduled Timeline'
                : isAr
                ? 'اختبار التنبيهات وجدول الإرسال'
                : 'টেস্ট নোটিফিকেশন ও দৈনিক সময়সূচি'}
            </h2>
            <p className="text-xs text-[#5B6862]">
              {isEn
                ? 'Trigger a 5-second delayed test, close the app or lock screen, and tap the alert to verify direct opening.'
                : isAr
                ? 'أرسل إشعاراً تجريبياً بعد ٥ ثوانٍ وأغلق التطبيق أو اقفل الشاشة للتحقق من الفتح المباشر.'
                : '৫ সেকেন্ডের টেস্ট দিয়ে অ্যাপ বন্ধ বা স্ক্রিন লক করে দেখুন—ট্যাপ করলে সরাসরি সালাত বা কুরআন পেজে নিয়ে যাবে।'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowScheduleList((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-xs font-semibold text-[#0F3D34] cursor-pointer whitespace-nowrap self-start"
          >
            {showScheduleList
              ? isEn
                ? 'Hide Schedule'
                : isAr
                ? 'إخفاء الجدول'
                : 'সময়সূচি লুকান'
              : isEn
              ? 'View 7 Alerts'
              : isAr
              ? 'عرض ٧ تنبيهات'
              : '৭টি অ্যালার্ট দেখুন'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-[#E6DAC0]">
          <select
            aria-label="Notification type for test"
            value={testSlot}
            onChange={(e) => setTestSlot(e.target.value as NotificationSlotType)}
            className="min-h-[44px] flex-1 px-3.5 py-2 rounded-xl bg-[#FCFBF4] border border-[#D8CBAF] text-xs font-semibold text-[#14241F] cursor-pointer"
          >
            {(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'quran_morning', 'quran_night'] as const).map(
              (slot) => (
                <option key={slot} value={slot}>
                  {slotLabelForTest(slot)}
                </option>
              )
            )}
          </select>

          <button
            type="button"
            onClick={() => void handleRunTest(testSlot, 0)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isEn ? 'Send Test Now' : isAr ? 'إرسال الآن' : 'এখনই টেস্ট পাঠান'}
          </button>

          <button
            type="button"
            onClick={() => void handleRunTest(testSlot, 5)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#D8CBAF] text-[#0F3D34] text-xs font-semibold cursor-pointer whitespace-nowrap tabular-nums"
          >
            {testCountdown > 0
              ? isEn
                ? `Triggering in ${testCountdown}s...`
                : isAr
                ? `سيصل خلال ${testCountdown} ث...`
                : `${testCountdown} সেকেন্ডে বাজবে...`
              : isEn
              ? 'Test in 5s (Lock/Close)'
              : isAr
              ? 'اختبار بعد ٥ ثوانٍ'
              : '৫ সেকেন্ড পর টেস্ট'}
          </button>
        </div>

        {testFeedback && (
          <div className="p-4 rounded-2xl bg-[#FCFBF4] border border-[#C6DDD4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#0F3D34]">{testFeedback.title}</div>
              <div className="text-xs text-[#4F5D57]">{testFeedback.body}</div>
              <div className="text-[11px] text-[#6A7670]">
                {testFeedback.nativeDispatched
                  ? isEn
                    ? 'Dispatched via Android AlarmManager.'
                    : isAr
                    ? 'تم الإرسال عبر نظام أندرويد.'
                    : 'Android সিস্টেম অ্যালার্মে পাঠানো হয়েছে।'
                  : isEn
                  ? 'Preview played in browser.'
                  : isAr
                  ? 'تم التشغيل في المتصفح.'
                  : 'ব্রাউজারে প্রিভিউ শোনানো হয়েছে।'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (testFeedback.targetTab === 'quran') {
                  onNavigateToQuran?.();
                } else {
                  onNavigateToSalat?.();
                }
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EAF3EF] hover:bg-[#DCECE5] text-[#0F3D34] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {testFeedback.targetTab === 'quran'
                ? isEn
                  ? 'Open Quran'
                  : isAr
                  ? 'فتح القرآن'
                  : 'কুরআন খুলুন'
                : isEn
                ? 'Open Prayer Times'
                : isAr
                ? 'فتح المواقيت'
                : 'সালাত পেজে যান'}
            </button>
          </div>
        )}

        {showScheduleList && (
          <div className="pt-3 border-t border-[#E6DAC0] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[#5B6862] border-b border-[#E6DAC0]">
                  <th className="py-2 pr-3 font-semibold">
                    {isEn ? 'Reminder' : isAr ? 'التنبيه' : 'অ্যালার্ট'}
                  </th>
                  <th className="py-2 pr-3 font-semibold">
                    {isEn ? 'Calculated Time' : isAr ? 'الوقت اليوم' : 'আজকের সময়'}
                  </th>
                  <th className="py-2 pr-3 font-semibold">
                    {isEn ? 'Sound' : isAr ? 'الصوت' : 'সাউন্ড'}
                  </th>
                  <th className="py-2 font-semibold">
                    {isEn ? 'State' : isAr ? 'الحالة' : 'অবস্থা'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE2CB] tabular-nums">
                {(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'quran_morning', 'quran_night'] as const).map(
                  (slot) => {
                    const nativeRow = nativeSummary?.slots?.find((s) => s.slotKey === slot);
                    const isQuran = slot === 'quran_morning' || slot === 'quran_night';
                    const enabled = nativeRow
                      ? nativeRow.enabled
                      : slot === 'quran_morning'
                      ? settings.quranMorning.enabled
                      : slot === 'quran_night'
                      ? settings.quranNight.enabled
                      : settings.salahMasterEnabled && settings.prayers[slot].enabled;

                    const timeText = nativeRow
                      ? nativeRow.todayTimeFormatted
                      : slot === 'quran_morning'
                      ? morningQuranTimeFormatted
                      : slot === 'quran_night'
                      ? nightQuranTimeFormatted
                      : todayFormattedByPrayer[slot];

                    const soundText = nativeRow
                      ? nativeRow.soundMode.replace('_', ' ')
                      : slot === 'quran_morning'
                      ? settings.quranMorning.soundMode
                      : slot === 'quran_night'
                      ? settings.quranNight.soundMode
                      : settings.prayers[slot].soundMode.replace('_', ' ');

                    return (
                      <tr key={slot} className="text-[#14241F]">
                        <td className="py-2.5 pr-3 font-semibold">
                          {slotLabelForTest(slot)}
                        </td>
                        <td className="py-2.5 pr-3 text-[#0F3D34] font-semibold">
                          {timeText}
                          {nativeRow?.nextTriggerFormatted ? (
                            <span className="text-[#5B6862] font-normal ml-1.5">
                              · {nativeRow.nextTriggerFormatted}
                            </span>
                          ) : null}
                        </td>
                        <td className="py-2.5 pr-3 text-[#4F5D57] capitalize">
                          {soundText}
                          {!isQuran && settings.prayers[slot].advanceMinutes > 0
                            ? ` · -${settings.prayers[slot].advanceMinutes}m`
                            : ''}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`font-semibold ${
                              enabled ? 'text-[#0F3D34]' : 'text-[#8A948F]'
                            }`}
                          >
                            {enabled
                              ? isEn
                                ? 'Scheduled'
                                : isAr
                                ? 'مجدول'
                                : 'সক্রিয়'
                              : isEn
                              ? 'Off'
                              : isAr
                              ? 'متوقف'
                              : 'বন্ধ'}
                          </span>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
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
};
