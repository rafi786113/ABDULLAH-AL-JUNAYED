/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { X, LayoutGrid, CheckCircle2, Smartphone, MapPin, RefreshCw } from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { useUserLocation } from '../utils/useUserLocation';
import {
  computeLiveWidgetPreview,
  hasNativeWidgetBridge,
  requestPinNativeWidget,
  syncNativeWidgetWithLocation,
} from '../utils/widgetSync';

interface WidgetPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: ExplanationLanguage;
}

export const WidgetPreviewModal: React.FC<WidgetPreviewModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const { location, isRequesting, error: locationError, requestLocation } = useUserLocation({
    autoTrack: true,
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [pinStatus, setPinStatus] = useState<'idle' | 'requested' | 'manual'>('idle');

  useEffect(() => {
    if (!isOpen) return;
    setPinStatus('idle');
    setNow(new Date());
    syncNativeWidgetWithLocation(location);

    const tickId = window.setInterval(() => setNow(new Date()), 1000);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearInterval(tickId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, location, onClose]);

  if (!isOpen) return null;

  const lat = location.latitude;
  const lon = location.longitude;
  const city = location.cityName || location.displayName?.split(',')[0] || 'Khulna';
  const preview = computeLiveWidgetPreview(
    lat,
    lon,
    city,
    now,
    location.timezone,
    location.utcOffsetSeconds,
    location.countryName
  );
  const nativeSupported = hasNativeWidgetBridge();

  const handleDeployWidget = () => {
    syncNativeWidgetWithLocation(location);
    if (nativeSupported) {
      const ok = requestPinNativeWidget();
      setPinStatus(ok ? 'requested' : 'manual');
    } else {
      setPinStatus('manual');
    }
  };

  const handleSyncGps = async () => {
    const updated = await requestLocation();
    if (updated) {
      syncNativeWidgetWithLocation(updated);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Home Screen Widget"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FCFBF4] border border-[#E6DAC0] p-4 sm:p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className={`text-lg font-bold text-[#0F3D34] ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'মোবাইল হোম স্ক্রিন উইজেট'
                : isAr
                ? 'أداة الشاشة الرئيسية للهاتف'
                : 'Mobile Home Screen Widget'}
            </h2>
            <p className={`text-xs text-[#5B6862] leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'লোকেশন অনুযায়ী সময়, আরবি হিজরি ও বাংলা তারিখ এবং ইফতার-সাহরির বাকি সময় সরাসরি ফোনের স্ক্রিনে দেখুন।'
                : isAr
                ? 'اعرض الوقت حسب موقعك والتاريخ الهجري والبنغالي ومواقيت الإفطار والسحور مباشرة على شاشة هاتفك.'
                : 'Live location clock, Arabic Hijri & Bangla dates, and Iftar / Sahri countdowns directly on your phone screen.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FAF3E3] hover:bg-[#EFE5CE] text-[#5B6862] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close widget dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Location & Live GPS Sync Bar */}
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FAF3E3]/80 border border-[#E6DAC0] px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#0F3D34] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="text-xs font-bold text-[#0F3D34] truncate">
                  {location.displayName || preview.cityLabel}
                </p>
                {location.source === 'gps' && typeof location.accuracy === 'number' && (
                  <span className="text-[10px] font-mono text-[#5B6862] shrink-0">
                    ±{Math.round(location.accuracy)}m
                  </span>
                )}
              </div>
              {locationError && (
                <p className="text-[11px] text-amber-800 leading-tight mt-0.5">{locationError}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncGps}
            disabled={isRequesting}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white hover:bg-[#EAF3EF] border border-[#D4E2DC] text-[11px] font-bold text-[#0F3D34] flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRequesting ? 'animate-spin' : ''}`} />
            <span className={isBn ? 'font-bengali' : ''}>
              {isRequesting
                ? isBn
                  ? 'আপডেট হচ্ছে'
                  : 'Syncing'
                : isBn
                ? 'GPS আপডেট'
                : isAr
                ? 'تحديث GPS'
                : 'Sync GPS'}
            </span>
          </button>
        </div>

        {/* Sleek Emerald Widget Preview (matches native Android widget 1:1) */}
        <div className="rounded-[18px] bg-[#0D312B] border border-[#1F544A] p-2.5 shadow-lg space-y-2">
          {/* Unified Top Header Card */}
          <div className="rounded-[12px] bg-[#14423A] border border-[#235C51] px-3 py-2.5 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full border border-[#D9B96B] bg-[#311D2B] overflow-hidden flex items-center justify-center shrink-0"
                title="Tap logo to open Noor"
              >
                <img
                  src="/assets/noor-logo-clean.png"
                  alt="نور Logo"
                  className="w-full h-full object-cover rounded-full select-none"
                />
              </div>
              <span className="text-xl sm:text-[22px] font-bold text-[#FCFBF4] tabular-nums tracking-tight leading-none whitespace-nowrap">
                {preview.timeLabel}
              </span>
              <span className="ml-auto text-[11px] font-bold text-[#D9C07E] truncate">
                {preview.cityLabel}
              </span>
            </div>

            <p className="font-bengali text-[13.5px] font-semibold text-[#E2EFEA] text-left truncate leading-snug tracking-[0.01em]">
              {preview.banglaDate}
            </p>
            <p
              className={`${
                preview.hijriLocale === 'bn'
                  ? 'font-bengali text-[13.5px]'
                  : preview.hijriIsRtl
                  ? 'font-amiri text-[15px]'
                  : 'text-[13.5px]'
              } font-bold text-[#F7E8C1] text-left truncate leading-snug`}
              dir={preview.hijriIsRtl ? 'rtl' : 'ltr'}
            >
              {preview.hijriArabic}
            </p>
          </div>

          {/* Bottom Row: Iftar & Sahri Times + Time Left on Left, Current Active Prayer + Time Left on Right */}
          <div className="grid grid-cols-[1.2fr_0.8fr] gap-2">
            <div className="rounded-[12px] bg-[#14423A] border border-[#235C51] px-3 py-2 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bengali text-[10.5px] font-bold text-[#E8C670] tracking-wide truncate">
                  IFTAR · ইফতার
                </span>
                <div className="text-right shrink-0">
                  <span className="block text-[14px] font-bold text-[#FCFBF4] tabular-nums leading-none whitespace-nowrap">
                    {preview.iftarTime}
                  </span>
                  <span className="block text-[10px] font-medium text-[#C5DBD4] tabular-nums leading-tight mt-0.5 whitespace-nowrap">
                    {preview.iftarLeft}
                  </span>
                </div>
              </div>
              <div className="h-px bg-[#235C51] my-1.5" />
              <div className="flex items-center justify-between gap-2">
                <span className="font-bengali text-[10.5px] font-bold text-[#8EE0C9] tracking-wide truncate">
                  SAHRI · সাহরি
                </span>
                <div className="text-right shrink-0">
                  <span className="block text-[14px] font-bold text-[#FCFBF4] tabular-nums leading-none whitespace-nowrap">
                    {preview.sahriTime}
                  </span>
                  <span className="block text-[10px] font-medium text-[#C5DBD4] tabular-nums leading-tight mt-0.5 whitespace-nowrap">
                    {preview.sahriLeft}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#14423A] border border-[#235C51] px-3 py-2 flex flex-col justify-center">
              <span className="font-bengali block text-[9.5px] font-bold text-[#BBD3CB] tracking-wider truncate">
                PRAYER · ওয়াক্ত
              </span>
              <span
                className="font-bengali block text-[12.5px] font-bold mt-1 truncate"
                style={{ color: preview.currentPrayerAccent }}
              >
                {preview.currentPrayerLabel}
              </span>
              <span className="block text-[15.5px] font-bold text-[#FCFBF4] tabular-nums leading-tight mt-1 whitespace-nowrap">
                {preview.currentPrayerLeft}
              </span>
            </div>
          </div>
        </div>

        {/* Status Feedback */}
        {pinStatus === 'requested' && (
          <div className="rounded-xl bg-[#EAF3EF] border border-[#BBD8CC] px-3.5 py-2.5 text-xs text-[#0F3D34] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className={`space-y-1 ${isBn ? 'font-bengali' : ''}`}>
              <p className="font-semibold">
                {isBn
                  ? 'উইজেট যোগ করার পপআপ ওপেন হয়েছে — অনুগ্রহ করে Add চাপুন।'
                  : isAr
                  ? 'تم فتح نافذة إضافة الأداة — اضغط على إضافة لتثبيتها على الشاشة.'
                  : 'System widget prompt opened — tap Add to place it on your home screen.'}
              </p>
              <p className="text-[11px] text-[#3B554E]">
                {isBn
                  ? 'পপআপ না এলে (Xiaomi/Oppo/Vivo ফোনে): হোম স্ক্রিনে চেপে ধরে Widgets → Noor সিলেক্ট করুন।'
                  : isAr
                  ? 'إن لم تظهر النافذة تلقائياً: اضغط مطولاً على الشاشة الرئيسية ← الأدوات ← Noor.'
                  : 'If no popup appears on Xiaomi/Oppo/Vivo launchers, long-press your Home Screen → Widgets → Noor.'}
              </p>
            </div>
          </div>
        )}

        {pinStatus === 'manual' && (
          <div className="rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] px-3.5 py-2.5 text-xs text-[#3B4A44] flex items-start gap-2">
            <Smartphone className="w-4 h-4 text-[#0F3D34] shrink-0 mt-0.5" />
            <span className={isBn ? 'font-bengali' : ''}>
              {isBn
                ? 'ফোনে Noor অ্যাপ ইনস্টল করা থাকলে হোম স্ক্রিনে কিছুক্ষণ চেপে ধরে রাখুন → Widgets → Noor সিলেক্ট করে স্ক্রিনে বসান।'
                : isAr
                ? 'مع تثبيت تطبيق Noor، اضغط مطولاً على الشاشة الرئيسية ← الأدوات (Widgets) ← اسحب أداة Noor.'
                : 'With the Noor app installed on your phone, long-press any empty space on your Home Screen → Widgets → Noor, then drag it onto your screen.'}
            </span>
          </div>
        )}

        {/* Primary Deploy CTA */}
        <button
          type="button"
          onClick={handleDeployWidget}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#0F3D34] hover:bg-[#175549] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.99] transition-all"
        >
          <LayoutGrid className="w-4 h-4" />
          <span className={isBn ? 'font-bengali' : ''}>
            {nativeSupported
              ? isBn
                ? 'হোম স্ক্রিনে উইজেট যোগ করুন'
                : isAr
                ? 'إضافة الأداة إلى الشاشة الرئيسية'
                : 'Add Widget to Mobile Screen'
              : isBn
              ? 'অ্যান্ড্রয়েড স্ক্রিনে যোগ করার নিয়ম দেখুন'
              : isAr
              ? 'عرض خطوات الإضافة للشاشة الرئيسية'
              : 'Deploy to Android Home Screen'}
          </span>
        </button>
      </div>
    </div>
  );
};
