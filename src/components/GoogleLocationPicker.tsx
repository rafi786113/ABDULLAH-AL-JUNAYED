/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
  useMapsLibrary,
  useApiLoadingStatus,
  APILoadingStatus,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import { Search, MapPin, Crosshair, Loader2, Check, AlertCircle, RotateCcw } from 'lucide-react';
import type { ExplanationLanguage } from '../types/grammar';
import {
  notifyGoogleMapsQuotaExceeded,
  reverseGeocodeCoordinates,
  type UserLocation,
} from '../utils/useUserLocation';

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

export interface GoogleLocationSelectionExtra {
  formattedAddress?: string;
  areaName?: string;
  placeId?: string;
  plusCode?: string;
  locationProvider?: UserLocation['locationProvider'];
}

interface GoogleLocationPickerProps {
  language: ExplanationLanguage;
  currentLocation: UserLocation;
  onSelectLocation: (
    lat: number,
    lon: number,
    city: string,
    country: string,
    extra?: GoogleLocationSelectionExtra
  ) => void;
  onUseGps: () => Promise<unknown> | void;
  isGpsBusy?: boolean;
}

interface PendingPinDetails {
  lat: number;
  lng: number;
  areaName?: string;
  city: string;
  country: string;
  formattedAddress?: string;
  placeId?: string;
  plusCode?: string;
  changed: boolean;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err || '').toUpperCase();
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('QUOTA')
  );
}

function extractPlaceComponents(
  components: google.maps.places.AddressComponent[] | null | undefined
): { areaName?: string; city: string; country: string } {
  const list = Array.isArray(components) ? components : [];
  const pick = (types: string[]): string => {
    for (const wanted of types) {
      const hit = list.find((c) => Array.isArray(c.types) && c.types.includes(wanted));
      const text = hit?.longText || hit?.shortText || '';
      if (text.trim()) return text.trim();
    }
    return '';
  };

  const area = pick([
    'neighborhood',
    'sublocality_level_1',
    'sublocality_level_2',
    'sublocality',
    'route',
  ]);
  const city = pick([
    'locality',
    'administrative_area_level_2',
    'administrative_area_level_3',
    'postal_town',
    'administrative_area_level_1',
  ]);
  const country = pick(['country']);

  return {
    areaName: area && area.toLowerCase() !== city.toLowerCase() ? area : undefined,
    city: city || area || '',
    country,
  };
}

/**
 * Keeps the Google Map camera smoothly synced to active coordinates and draws an
 * imperative accuracy circle stored strictly in useRef (never useState).
 */
const MapCameraAndAccuracySync: React.FC<{
  lat: number;
  lng: number;
  accuracyMeters?: number;
}> = ({ lat, lng, accuracyMeters }) => {
  const map = useMap();
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat, lng });
  }, [map, lat, lng]);

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.Circle) return;
    const validAccuracy =
      typeof accuracyMeters === 'number' && Number.isFinite(accuracyMeters) && accuracyMeters > 5
        ? Math.min(accuracyMeters, 3000)
        : 0;

    if (validAccuracy <= 0) {
      if (circleRef.current) {
        circleRef.current.setMap(null);
        circleRef.current = null;
      }
      return;
    }

    if (!circleRef.current) {
      circleRef.current = new google.maps.Circle({
        map,
        center: { lat, lng },
        radius: validAccuracy,
        strokeColor: '#0F3D34',
        strokeOpacity: 0.55,
        strokeWeight: 1.5,
        fillColor: '#0F3D34',
        fillOpacity: 0.12,
        clickable: false,
      });
    } else {
      circleRef.current.setCenter({ lat, lng });
      circleRef.current.setRadius(validAccuracy);
      circleRef.current.setMap(map);
    }

    return () => {
      if (circleRef.current) {
        circleRef.current.setMap(null);
        circleRef.current = null;
      }
    };
  }, [map, lat, lng, accuracyMeters]);

  return null;
};

/**
 * Places API (New) programmatic Autocomplete using AutocompleteSuggestion +
 * AutocompleteSessionToken + place.fetchFields() with primitive useEffect deps
 * and strict request deduplication.
 */
const GooglePlacesSearchBox: React.FC<{
  language: ExplanationLanguage;
  biasLat: number;
  biasLng: number;
  onPlaceChosen: (result: PendingPinDetails) => void;
}> = ({ language, biasLat, biasLng, onPlaceChosen }) => {
  const placesLib = useMapsLibrary('places');
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isResolvingPlace, setIsResolvingPlace] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onPlaceChosenRef = useRef(onPlaceChosen);
  onPlaceChosenRef.current = onPlaceChosen;

  const trimmed = query.trim();
  const biasKey = `${biasLat.toFixed(2)},${biasLng.toFixed(2)}`;

  useEffect(() => {
    if (!placesLib) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const requestKey = `${trimmed}::${language}::${biasKey}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      const request: google.maps.places.AutocompleteRequest = {
        input: trimmed,
        language,
        sessionToken: sessionTokenRef.current,
        locationBias: {
          center: { lat: biasLat, lng: biasLng },
          radius: 50000,
        },
      };

      setIsSearching(true);
      setSearchError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions(request)
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(Array.isArray(res?.suggestions) ? res.suggestions : []);
          setIsSearching(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          setSuggestions([]);
          setIsSearching(false);
          if (isQuotaError(err)) {
            notifyGoogleMapsQuotaExceeded();
          }
          setSearchError(
            isEn
              ? 'Unable to search places right now.'
              : isAr
              ? 'تعذر البحث عن الأماكن حالياً.'
              : 'এই মুহূর্তে জায়গা খোঁজা যাচ্ছে না।'
          );
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsSearching(false);
      }
    };
  }, [placesLib, trimmed, language, biasKey, biasLat, biasLng, retryCount, isEn, isAr]);

  const handleSelectSuggestion = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;

    setIsResolvingPlace(true);
    setSearchError(null);
    try {
      const place = prediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location', 'addressComponents', 'id', 'plusCode'],
      });

      // Reset session token after consuming Place Details
      sessionTokenRef.current = null;
      lastFetchedKeyRef.current = null;
      setSuggestions([]);
      setQuery(place.formattedAddress || place.displayName || '');

      const loc = place.location;
      if (!loc) {
        setSearchError(
          isEn
            ? 'Selected place did not include coordinates.'
            : isAr
            ? 'المكان المختار لا يحتوي على إحداثيات.'
            : 'নির্বাচিত স্থানে কোঅর্ডিনেট পাওয়া যায়নি।'
        );
        return;
      }

      const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
      const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
      const comps = extractPlaceComponents(place.addressComponents);
      const fallbackName = place.displayName || prediction.mainText?.text || `${lat.toFixed(4)}°N`;

      onPlaceChosenRef.current({
        lat,
        lng,
        areaName: comps.areaName || (fallbackName !== comps.city ? fallbackName : undefined),
        city: comps.city || fallbackName,
        country: comps.country,
        formattedAddress: place.formattedAddress || undefined,
        placeId: place.id || undefined,
        plusCode: place.plusCode?.compoundCode || place.plusCode?.globalCode || undefined,
        changed: true,
      });
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        notifyGoogleMapsQuotaExceeded();
      }
      setSearchError(
        isEn
          ? 'Could not load place details. Please try again.'
          : isAr
          ? 'تعذر تحميل تفاصيل المكان. حاول مجدداً.'
          : 'স্থানের বিস্তারিত পাওয়া যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setIsResolvingPlace(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Search className="w-4 h-4 text-[#0F3D34] absolute left-3 top-3 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isEn
              ? 'Search exact street, mosque, area, or city on Google...'
              : isAr
              ? 'ابحث عن الشارع أو المسجد أو الحي بدقة عبر جوجل...'
              : 'গুগলে সঠিক রাস্তা, মসজিদ, এলাকা বা শহর খুঁজুন...'
          }
          className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D8C9A8] text-xs sm:text-sm text-[#14241F] placeholder-[#7B8680] focus:outline-none focus:border-[#0F3D34]"
        />
        {(isSearching || isResolvingPlace) && (
          <Loader2 className="w-4 h-4 text-[#0F3D34] animate-spin absolute right-3 top-3" />
        )}
      </div>

      {searchError && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {searchError}
          </span>
          <button
            type="button"
            onClick={() => {
              lastFetchedKeyRef.current = null;
              setRetryCount((c) => c + 1);
            }}
            className="inline-flex items-center gap-1 font-semibold underline cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            {isEn ? 'Retry' : isAr ? 'إعادة' : 'আবার'}
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <ul className="max-h-44 overflow-y-auto rounded-xl bg-[#FFFDF8] border border-[#D8C9A8] divide-y divide-[#EFE6D2] shadow-md">
          {suggestions.map((item, idx) => {
            const pred = item.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || idx}>
                <button
                  type="button"
                  onClick={() => void handleSelectSuggestion(item)}
                  className="w-full px-3 py-2 text-left hover:bg-[#FAF3E3] transition-colors flex items-start gap-2 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#0F3D34] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#14241F] truncate">
                      {pred.mainText?.text || pred.text?.text}
                    </div>
                    {pred.secondaryText?.text && (
                      <div className="text-[11px] text-[#5B6862] truncate">
                        {pred.secondaryText.text}
                      </div>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const GoogleMapViewportInner: React.FC<{
  language: ExplanationLanguage;
  currentLocation: UserLocation;
  pin: PendingPinDetails;
  isGeocodingPin: boolean;
  onMapTap: (lat: number, lng: number) => void;
  onPlaceChosen: (result: PendingPinDetails) => void;
  onConfirmPin: () => void;
  onUseGps: () => void;
  isGpsBusy?: boolean;
}> = ({
  language,
  currentLocation,
  pin,
  isGeocodingPin,
  onMapTap,
  onPlaceChosen,
  onConfirmPin,
  onUseGps,
  isGpsBusy,
}) => {
  const apiStatus = useApiLoadingStatus();
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail?.latLng;
      if (!latLng) return;
      onMapTap(latLng.lat, latLng.lng);
    },
    [onMapTap]
  );

  const mapLoadFailed =
    apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="space-y-3">
      <GooglePlacesSearchBox
        language={language}
        biasLat={pin.lat}
        biasLng={pin.lng}
        onPlaceChosen={onPlaceChosen}
      />

      {/* Interactive Google Map Container (explicit height prevents CF2 collapse) */}
      <div className="relative w-full h-[220px] sm:h-[250px] rounded-2xl overflow-hidden border border-[#DFC075] bg-[#EFE9D8] shadow-inner">
        {mapLoadFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#4F5D57] gap-2">
            <AlertCircle className="w-5 h-5 text-amber-700" />
            <p className="font-semibold text-[#14241F]">
              {isEn
                ? 'Google Map preview could not load right now.'
                : isAr
                ? 'تعذر تحميل معاينة خريطة جوجل حالياً.'
                : 'এই মুহূর্তে গুগল ম্যাপ লোড করা যায়নি।'}
            </p>
            <p className="text-[11px] text-[#6B7872]">
              {isEn
                ? 'You can still use Live GPS or pick any city below.'
                : isAr
                ? 'يمكنك استخدام GPS أو اختيار المدينة أدناه.'
                : 'আপনি লাইভ জিপিএস বা নিচের তালিকা থেকে অবস্থান নির্বাচন করতে পারেন।'}
            </p>
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat: pin.lat, lng: pin.lng }}
            defaultZoom={15}
            gestureHandling="greedy"
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={false}
            onClick={handleMapClick}
            internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
            style={{ width: '100%', height: '100%' }}
          >
            <MapCameraAndAccuracySync
              lat={pin.lat}
              lng={pin.lng}
              accuracyMeters={!pin.changed && currentLocation.source === 'gps' ? currentLocation.accuracy : undefined}
            />
            <AdvancedMarker
              position={{ lat: pin.lat, lng: pin.lng }}
              title={pin.formattedAddress || pin.city}
            >
              <Pin
                background="#0F3D34"
                borderColor="#F5E0A9"
                glyphColor="#F5E0A9"
                scale={1.15}
              />
            </AdvancedMarker>
          </GoogleMap>
        )}

        {/* Recenter / Detect Exact GPS floating button */}
        <button
          type="button"
          onClick={onUseGps}
          disabled={isGpsBusy}
          title={isEn ? 'Detect exact GPS location' : isAr ? 'تحديد الموقع الدقيق' : 'সঠিক জিপিএস অবস্থান খুঁজুন'}
          className="absolute right-2.5 bottom-2.5 z-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] disabled:opacity-70 text-white text-[11px] font-bold shadow-md cursor-pointer transition-colors"
        >
          {isGpsBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Crosshair className="w-3.5 h-3.5" />
          )}
          <span>
            {isEn ? 'My Exact Spot' : isAr ? 'موقعي الدقيق' : 'আমার সঠিক অবস্থান'}
          </span>
        </button>
      </div>

      {/* Exact Resolved Address Summary + Confirm Bar */}
      <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0F3D34] shrink-0" />
              <span className="text-xs font-bold text-[#14241F] truncate">
                {pin.areaName && pin.city && pin.areaName.toLowerCase() !== pin.city.toLowerCase()
                  ? `${pin.areaName}, ${pin.city}`
                  : pin.country
                  ? `${pin.city}, ${pin.country}`
                  : pin.city}
              </span>
              {isGeocodingPin && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F3D34]" />}
            </div>
            {pin.formattedAddress && (
              <p className="text-[11px] text-[#4F5D57] mt-0.5 leading-snug">
                {pin.formattedAddress}
              </p>
            )}
            <p className="text-[10px] text-[#6B7872] font-mono mt-1">
              {pin.lat.toFixed(5)}°, {pin.lng.toFixed(5)}°
              {pin.plusCode ? ` · ${pin.plusCode}` : ''}
              {!pin.changed && typeof currentLocation.accuracy === 'number'
                ? ` · ±${Math.round(currentLocation.accuracy)}m`
                : ''}
            </p>
          </div>

          {pin.changed && (
            <button
              type="button"
              onClick={onConfirmPin}
              disabled={isGeocodingPin}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] disabled:opacity-60 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isEn ? 'Use This Spot' : isAr ? 'اعتماد الموقع' : 'এই স্থান ব্যবহার করুন'}</span>
            </button>
          )}
        </div>
        <p className="text-[10px] text-[#7A6B4A]">
          {isEn
            ? 'Tip: Tap anywhere on the Google Map or search your exact neighborhood/mosque above for pinpoint Prayer, Qibla, Hijri & Weather accuracy.'
            : isAr
            ? 'تلميح: انقر على أي نقطة في الخريطة أو ابحث عن حيك/مسجدك أعلاه لدقة متناهية في الصلاة والقبلة والطقس.'
            : 'টিপস: নামাজ, কিবলা, হিজরি ও আবহাওয়ার সর্বোচ্চ নির্ভুলতার জন্য গুগল ম্যাপে যেকোনো স্থানে ট্যাপ করুন অথবা উপরে আপনার এলাকা খুঁজুন।'}
        </p>
      </div>
    </div>
  );
};

export const GoogleLocationPicker: React.FC<GoogleLocationPickerProps> = ({
  language,
  currentLocation,
  onSelectLocation,
  onUseGps,
  isGpsBusy,
}) => {
  const [pin, setPin] = useState<PendingPinDetails>(() => ({
    lat: currentLocation.latitude,
    lng: currentLocation.longitude,
    areaName: currentLocation.areaName,
    city: currentLocation.cityName,
    country: currentLocation.countryName,
    formattedAddress: currentLocation.formattedAddress,
    placeId: currentLocation.placeId,
    plusCode: currentLocation.plusCode,
    changed: false,
  }));
  const [isGeocodingPin, setIsGeocodingPin] = useState(false);
  const geocodeSeqRef = useRef(0);

  // Sync pin whenever live GPS updates currentLocation while user has not tapped a custom spot
  useEffect(() => {
    setPin((prev) => {
      if (prev.changed) return prev;
      return {
        lat: currentLocation.latitude,
        lng: currentLocation.longitude,
        areaName: currentLocation.areaName,
        city: currentLocation.cityName,
        country: currentLocation.countryName,
        formattedAddress: currentLocation.formattedAddress,
        placeId: currentLocation.placeId,
        plusCode: currentLocation.plusCode,
        changed: false,
      };
    });
  }, [
    currentLocation.latitude,
    currentLocation.longitude,
    currentLocation.areaName,
    currentLocation.cityName,
    currentLocation.countryName,
    currentLocation.formattedAddress,
    currentLocation.placeId,
    currentLocation.plusCode,
  ]);

  const handleMapTap = useCallback(async (lat: number, lng: number) => {
    const seq = ++geocodeSeqRef.current;
    setIsGeocodingPin(true);
    setPin((prev) => ({
      ...prev,
      lat,
      lng,
      changed: true,
    }));

    try {
      const geo = await reverseGeocodeCoordinates(lat, lng);
      if (seq !== geocodeSeqRef.current) return;
      setPin({
        lat,
        lng,
        areaName: geo.areaName,
        city: geo.city,
        country: geo.country,
        formattedAddress: geo.formattedAddress,
        placeId: geo.placeId,
        plusCode: geo.plusCode,
        changed: true,
      });
    } finally {
      if (seq === geocodeSeqRef.current) {
        setIsGeocodingPin(false);
      }
    }
  }, []);

  const handlePlaceChosen = useCallback(
    (chosen: PendingPinDetails) => {
      setPin(chosen);
      onSelectLocation(chosen.lat, chosen.lng, chosen.city, chosen.country, {
        formattedAddress: chosen.formattedAddress,
        areaName: chosen.areaName,
        placeId: chosen.placeId,
        plusCode: chosen.plusCode,
        locationProvider: 'google-places',
      });
    },
    [onSelectLocation]
  );

  const handleConfirmPin = useCallback(() => {
    onSelectLocation(pin.lat, pin.lng, pin.city, pin.country, {
      formattedAddress: pin.formattedAddress,
      areaName: pin.areaName,
      placeId: pin.placeId,
      plusCode: pin.plusCode,
      locationProvider: 'google-places',
    });
  }, [onSelectLocation, pin]);

  const handleGpsAction = useCallback(() => {
    setPin((prev) => ({ ...prev, changed: false }));
    void onUseGps();
  }, [onUseGps]);

  if (!GOOGLE_MAPS_API_KEY) {
    return null;
  }

  const mapLanguage = language === 'bn' ? 'bn' : language === 'ar' ? 'ar' : 'en';
  const mapRegion =
    currentLocation.countryName?.toLowerCase().includes('bangladesh') ? 'BD' : undefined;

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['places', 'marker']}
      language={mapLanguage}
      region={mapRegion}
      solutionChannel={GMP_ATTRIBUTION_ID}
    >
      <GoogleMapViewportInner
        language={language}
        currentLocation={currentLocation}
        pin={pin}
        isGeocodingPin={isGeocodingPin}
        onMapTap={handleMapTap}
        onPlaceChosen={handlePlaceChosen}
        onConfirmPin={handleConfirmPin}
        onUseGps={handleGpsAction}
        isGpsBusy={isGpsBusy}
      />
    </APIProvider>
  );
};
