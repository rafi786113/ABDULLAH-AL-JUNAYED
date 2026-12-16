/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Search, MapPin, Building2, Check, Loader2, AlertCircle, Map as MapIcon } from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { BANGLADESH_CITIES, BD_DIVISIONS } from '../data/bangladeshCities';
import { useUserLocation, type UserLocation } from '../utils/useUserLocation';
import { GoogleLocationPicker, type GoogleLocationSelectionExtra } from './GoogleLocationPicker';

interface CitySwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: ExplanationLanguage;
  currentCityName?: string;
  onSelectCity: (
    lat: number,
    lon: number,
    city: string,
    country: string,
    extra?: GoogleLocationSelectionExtra
  ) => void;
  onUseGps: () => Promise<UserLocation | null> | void;
  isGpsRequesting?: boolean;
  gpsError?: string | null;
}

const HAS_GOOGLE_MAPS = Boolean((import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim());

export const CitySwitcherModal: React.FC<CitySwitcherModalProps> = ({
  isOpen,
  onClose,
  language,
  currentCityName,
  onSelectCity,
  onUseGps,
  isGpsRequesting,
  gpsError,
}) => {
  const { location: sharedLocation } = useUserLocation({ autoTrack: false });
  const [activeTab, setActiveTab] = useState<'google_map' | 'districts'>(
    HAS_GOOGLE_MAPS ? 'google_map' : 'districts'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All Divisions');
  const [localGpsPending, setLocalGpsPending] = useState(false);
  const [localGpsError, setLocalGpsError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isEn = language === 'en';
  const isAr = language === 'ar';
  const gpsBusy = Boolean(isGpsRequesting || localGpsPending);
  const activeGpsError = localGpsError || gpsError;

  const handleUseGpsClick = async (closeOnSuccess = true) => {
    setLocalGpsError(null);
    setLocalGpsPending(true);
    try {
      const result = await onUseGps();
      if (result !== null && result !== undefined) {
        if (closeOnSuccess) onClose();
      } else if (result === null) {
        setLocalGpsError(
          isEn
            ? 'Could not detect GPS automatically. Pin your exact spot on the Google Map or pick your city below.'
            : isAr
            ? 'تعذر تحديد الموقع تلقائياً. حدد موقعك على خريطة جوجل أو اختر مدينتك.'
            : 'স্বয়ংক্রিয় জিপিএস পাওয়া যায়নি। গুগল ম্যাপে আপনার অবস্থান ট্যাপ করুন অথবা জেলা নির্বাচন করুন।'
        );
      } else if (closeOnSuccess) {
        onClose();
      }
    } catch {
      setLocalGpsError(
        isEn
          ? 'Location request failed. Please pin your spot on Google Maps or pick a city.'
          : isAr
          ? 'فشل طلب الموقع. يرجى اختيار موقعك على الخريطة.'
          : 'লোকেশন অনুরোধ ব্যর্থ হয়েছে। ম্যাপ থেকে অবস্থান নির্বাচন করুন।'
      );
    } finally {
      setLocalGpsPending(false);
    }
  };

  const filteredCities = BANGLADESH_CITIES.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.city.toLowerCase().includes(q) ||
      c.cityBn.includes(q) ||
      (c.division && c.division.toLowerCase().includes(q));

    const matchesDivision =
      selectedDivision === 'All Divisions'
        ? true
        : selectedDivision === 'International'
        ? !c.isBdDistrict
        : c.division === selectedDivision;

    return matchesSearch && matchesDivision;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#14241F]/55 animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#14241F]">
                {isEn
                  ? 'Exact Location (Google Maps & GPS)'
                  : isAr
                  ? 'الموقع الدقيق (خرائط جوجل و GPS)'
                  : 'সঠিক অবস্থান (গুগল ম্যাপ ও জিপিএস)'}
              </h3>
              <p className="text-[11px] text-[#5B6862]">
                {isEn
                  ? 'Used for Salat, Qibla, Hijri, Weather & Adhan Alerts'
                  : isAr
                  ? 'يُستخدم للصلاة والقبلة والهجري والطقس والتنبيهات'
                  : 'নামাজ, কিবলা, হিজরি, আবহাওয়া ও আযান অ্যালার্টের জন্য ব্যবহৃত'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#EFE6D2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Quick Action + Mode Switcher */}
        <div className="p-3.5 sm:p-4 border-b border-[#E6DAC0] bg-[#FAF3E3]/50 space-y-2.5">
          <button
            type="button"
            onClick={() => void handleUseGpsClick(true)}
            disabled={gpsBusy}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] disabled:opacity-60 text-white font-semibold text-xs transition-all cursor-pointer shadow-xs"
          >
            {gpsBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4" />
            )}
            <span>
              {gpsBusy
                ? isEn
                  ? 'Locking Exact GPS + Google Address...'
                  : isAr
                  ? 'جاري تحديد الموقع الدقيق عبر جوجل...'
                  : 'সঠিক জিপিএস ও গুগল ঠিকানা খুঁজছে...'
                : isEn
                ? 'Detect My Exact Live Location (GPS + Google)'
                : isAr
                ? 'تحديد موقعي المباشر بدقة (GPS + جوجل)'
                : 'আমার সঠিক লাইভ অবস্থান খুঁজুন (জিপিএস + গুগল)'}
            </span>
          </button>

          {HAS_GOOGLE_MAPS && (
            <div className="grid grid-cols-2 gap-1.5 bg-[#EFE6D2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('google_map')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'google_map'
                    ? 'bg-[#FCFBF4] text-[#0F3D34] shadow-xs'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>
                  {isEn ? 'Google Map & Search' : isAr ? 'خريطة وبحث جوجل' : 'গুগল ম্যাপ ও সার্চ'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('districts')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'districts'
                    ? 'bg-[#FCFBF4] text-[#0F3D34] shadow-xs'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  {isEn ? '64 Districts & Cities' : isAr ? 'المدن والأقاليم' : '৬৪ জেলা ও শহর'}
                </span>
              </button>
            </div>
          )}

          {activeGpsError && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-snug">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{gpsError || activeGpsError}</span>
            </div>
          )}
        </div>

        {/* Body */}
        {activeTab === 'google_map' && HAS_GOOGLE_MAPS ? (
          <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
            <GoogleLocationPicker
              language={language}
              currentLocation={sharedLocation}
              isGpsBusy={gpsBusy}
              onUseGps={() => handleUseGpsClick(false)}
              onSelectLocation={(lat, lon, city, country, extra) => {
                onSelectCity(lat, lon, city, country, extra);
                onClose();
              }}
            />
          </div>
        ) : (
          <>
            {/* Search & Filter */}
            <div className="p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B7872] absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder={
                    isEn
                      ? 'Search district (e.g. Bogura, Barishal, কুমিল্লা)...'
                      : isAr
                      ? 'ابحث عن اسم المدينة أو المقاطعة...'
                      : 'জেলার নাম দিয়ে খুঁজুন...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-xs sm:text-sm text-[#14241F] placeholder-[#8A948E] focus:outline-none focus:border-[#0F3D34]"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                {BD_DIVISIONS.map((div) => {
                  const label = div === 'All Divisions' ? (isEn ? 'All' : isAr ? 'الكل' : 'সকল') : div;
                  const isActive = selectedDivision === div;
                  return (
                    <button
                      type="button"
                      key={div}
                      onClick={() => setSelectedDivision(div)}
                      className={`px-3 py-1 rounded-lg shrink-0 font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0F3D34] text-white font-bold shadow-xs'
                          : 'bg-[#FAF3E3] text-[#5B6862] hover:text-[#14241F] border border-[#E6DAC0]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* City Grid */}
            <div className="flex-1 overflow-y-auto p-4 pt-0 space-y-1.5 no-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredCities.map((c) => {
                  const lowerCurrent = (currentCityName || '').trim().toLowerCase();
                  const isSelected =
                    Boolean(lowerCurrent) &&
                    (lowerCurrent.includes(c.city.toLowerCase()) ||
                      (currentCityName || '').includes(c.cityBn));

                  return (
                    <button
                      key={`${c.city}-${c.country}`}
                      type="button"
                      onClick={() => {
                        onSelectCity(
                          c.lat,
                          c.lon,
                          language === 'bn' ? c.cityBn : c.city,
                          language === 'bn' ? c.countryBn : c.country
                        );
                        onClose();
                      }}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#F5E0A9] border-[#C99B3B] text-[#14241F] shadow-xs'
                          : 'bg-[#FAF3E3] hover:bg-[#F4EBD4] border-[#E6DAC0] hover:border-[#0F3D34]/40 text-[#4F5D57]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#14241F]">{c.cityBn}</span>
                          <span className="text-[11px] text-[#5B6862]">({c.city})</span>
                        </div>
                        {c.division && (
                          <span className="text-[10px] text-[#6B7872] block">
                            {isEn ? `${c.division} Division` : isAr ? `إقليم ${c.division}` : `${c.division} বিভাগ`}
                          </span>
                        )}
                      </div>

                      {isSelected ? (
                        <Check className="w-4 h-4 text-[#0F3D34]" />
                      ) : (
                        <span className="text-[10px] text-[#0F3D34] font-mono font-semibold">
                          {isEn ? 'Select' : isAr ? 'اختيار' : 'নির্বাচন'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
