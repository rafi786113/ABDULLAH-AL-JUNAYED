/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import {
  Cloud,
  Sun,
  Moon,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog,
  Wind,
  Droplets,
  MapPin,
  RefreshCw,
  Clock,
  AlertTriangle,
  Sunrise,
  Sunset,
  Gauge,
  Compass,
  Thermometer,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { resolveTimezoneOffsetHours } from '../utils/islamicCalculations';
import { syncStoredLocationTimezone, useUserLocation } from '../utils/useUserLocation';
import { LocationPermissionPrompt } from './LocationPermissionPrompt';
import { CitySwitcherModal } from './CitySwitcherModal';

interface WeatherViewProps {
  language: ExplanationLanguage;
}

interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection?: number;
  weatherCode: number;
  isDay: number;
  pressure?: number;
  precipitation?: number;
  tempMax?: number;
  tempMin?: number;
  precipitationProb?: number;
  sunrise?: string;
  sunset?: string;
  uvIndex?: number;
}

interface HourlyForecast {
  time: string[];
  temperature: number[];
  apparentTemperature?: number[];
  weatherCode: number[];
  precipitationProb?: number[];
  humidity?: number[];
}

interface DailyForecast {
  time: string[];
  weatherCode: number[];
  tempMax: number[];
  tempMin: number[];
  apparentMax?: number[];
  apparentMin?: number[];
  precipitationProbMax?: number[];
  sunrise?: string[];
  sunset?: string[];
}

/**
 * Extracts wall-clock hour/minute/date from Open-Meteo local city ISO string (e.g. "2026-12-06T14:30")
 * without shifting through browser local timezone. Only UTC 'Z'-suffixed fallback strings use Date.
 */
function parseWallClockDateParts(isoStr: string | undefined): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  comparableKey: string;
} | null {
  if (!isoStr) return null;
  if (isoStr.endsWith('Z')) {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return null;
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const h = d.getHours();
    const min = d.getMinutes();
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      year: y,
      month: m,
      day,
      hour: h,
      minute: min,
      comparableKey: `${y}-${pad(m)}-${pad(day)}T${pad(h)}:${pad(min)}`,
    };
  }
  const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  const hour = match[4] ? parseInt(match[4], 10) : 0;
  const minute = match[5] ? parseInt(match[5], 10) : 0;
  return {
    year,
    month,
    day,
    hour,
    minute,
    comparableKey: `${match[1]}-${match[2]}-${match[3]}T${match[4] || '00'}:${match[5] || '00'}`,
  };
}

function getTargetCityNowKey(data: any): string {
  const currentIso = typeof data?.current?.time === 'string' ? data.current.time : '';
  const parts = parseWallClockDateParts(currentIso);
  if (parts) {
    return parts.comparableKey.slice(0, 13) + ':00';
  }
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;
}

const weatherClientCache = new Map<string, { data: any; fetchedAt: number }>();

/**
 * Realistic seasonal fallback weather generator for when network / rate limits block upstream APIs
 */
function generateFallbackWeatherData(
  lat: number,
  lon: number,
  customOffsetHours?: number,
  ianaTimezone?: string
) {
  const realNow = new Date();
  const deviceOffset = -realNow.getTimezoneOffset() / 60;
  const effectiveOffset = resolveTimezoneOffsetHours(
    lat,
    lon,
    realNow,
    customOffsetHours,
    ianaTimezone
  );
  const shiftedMs = realNow.getTime() + (effectiveOffset - deviceOffset) * 3600000;
  const now = new Date(shiftedMs);
  const currentHour = now.getHours();
  const isDay = currentHour >= 6 && currentHour < 18 ? 1 : 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatLocalIso = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

  const month = now.getMonth(); // 0-11
  const absLat = Math.abs(lat);
  const latCoolFactor = Math.max(0, (absLat - 23) * 0.45);
  let baseHigh = 32 - latCoolFactor;
  let baseLow = 23 - latCoolFactor;

  if (month >= 11 || month <= 1) {
    baseHigh = Math.round(26 - latCoolFactor);
    baseLow = Math.round(16 - latCoolFactor);
  } else if (month >= 3 && month <= 5) {
    baseHigh = Math.round(35 - latCoolFactor);
    baseLow = Math.round(26 - latCoolFactor);
  } else if (month >= 6 && month <= 8) {
    baseHigh = Math.round(32 - latCoolFactor);
    baseLow = Math.round(26 - latCoolFactor);
  } else {
    baseHigh = Math.round(32 - latCoolFactor);
    baseLow = Math.round(23 - latCoolFactor);
  }

  const tempDiff = baseHigh - baseLow;
  const hourAngle = ((currentHour - 5) / 24) * 2 * Math.PI;
  const currentTemp = Math.round((baseLow + (tempDiff * (1 - Math.cos(hourAngle))) / 2) * 10) / 10;
  const apparentTemp = Math.round((currentTemp + (isDay ? 3.5 : 2)) * 10) / 10;

  const hourlyTimes: string[] = [];
  const hourlyTemps: number[] = [];
  const hourlyCodes: number[] = [];
  const hourlyRain: number[] = [];
  const hourlyHum: number[] = [];

  for (let i = 0; i < 24; i++) {
    const d = new Date(now.getTime() + i * 3600000);
    hourlyTimes.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`);
    const h = d.getHours();
    const hAngle = ((h - 5) / 24) * 2 * Math.PI;
    const hTemp = Math.round((baseLow + (tempDiff * (1 - Math.cos(hAngle))) / 2) * 10) / 10;
    hourlyTemps.push(hTemp);
    hourlyCodes.push(h >= 6 && h <= 18 ? 1 : 0);
    hourlyRain.push(i % 5 === 0 ? 10 : 0);
    hourlyHum.push(h >= 6 && h <= 18 ? 62 : 78);
  }

  const dailyTimes: string[] = [];
  const dailyCodes: number[] = [];
  const dailyMax: number[] = [];
  const dailyMin: number[] = [];
  const dailyRain: number[] = [];

  for (let i = 0; i < 10; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    dailyTimes.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
    dailyCodes.push(i % 3 === 0 ? 1 : 0);
    dailyMax.push(baseHigh + ((i % 3) - 1));
    dailyMin.push(baseLow + ((i % 2) - 1));
    dailyRain.push(i === 0 ? 20 : i === 1 ? 30 : 5);
  }

  const todayLocal = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return {
    current: {
      time: formatLocalIso(now),
      temperature: currentTemp,
      apparentTemperature: apparentTemp,
      humidity: isDay ? 62 : 78,
      windSpeed: 5.5,
      windDirection: 315, // NW
      weatherCode: 1,
      isDay,
      pressure: 1013,
      precipitation: 0,
      tempMax: baseHigh,
      tempMin: baseLow,
      precipitationProb: 20,
      sunrise: `${todayLocal}T06:07`,
      sunset: `${todayLocal}T17:23`,
      uvIndex: isDay ? 5 : 0,
    },
    hourly: {
      time: hourlyTimes,
      temperature: hourlyTemps,
      weatherCode: hourlyCodes,
      precipitationProb: hourlyRain,
      humidity: hourlyHum,
    },
    daily: {
      time: dailyTimes,
      weatherCode: dailyCodes,
      tempMax: dailyMax,
      tempMin: dailyMin,
      precipitationProbMax: dailyRain,
    },
  };
}

export const WeatherView: React.FC<WeatherViewProps> = ({ language }) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const {
    location,
    isRequesting,
    error: locError,
    isDenied,
    requestLocation,
    setManualLocation,
    clearLocation,
  } = useUserLocation({ autoTrack: true });

  const weatherCacheTtlMs = 5 * 60 * 1000;

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isEstimatedFallback, setIsEstimatedFallback] = useState<boolean>(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [weatherTimezoneLabel, setWeatherTimezoneLabel] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [hourly, setHourly] = useState<HourlyForecast | null>(null);
  const [daily, setDaily] = useState<DailyForecast | null>(null);
  const [showCitySwitcher, setShowCitySwitcher] = useState(false);
  const weatherReqSeqRef = useRef<number>(0);
  const lastFetchedMetaRef = useRef<{ lat: number; lon: number; fetchedAt: number } | null>(null);

  const applyWeatherData = (data: any, lat: number, lon: number, fetchedAtTs: number = Date.now()) => {
    if (!data || !data.current) return false;

    if (data.timezone || typeof data.utc_offset_seconds === 'number') {
      syncStoredLocationTimezone(lat, lon, data.timezone, data.utc_offset_seconds);
      setWeatherTimezoneLabel(data.timezone_abbreviation || data.timezone || null);
    }
    setLastSyncedAt(fetchedAtTs);

    const targetNowKey = getTargetCityNowKey(data);

    // Extract current UV index matching the target city's current local hour
    let currentUvIndex: number | undefined = data.current.uv_index ?? data.current.uvIndex;
    if (currentUvIndex === undefined && data.hourly?.uv_index && Array.isArray(data.hourly.time)) {
      let closestIdx = 0;
      for (let i = 0; i < data.hourly.time.length; i++) {
        const parts = parseWallClockDateParts(data.hourly.time[i]);
        if (parts && parts.comparableKey >= targetNowKey) {
          closestIdx = i;
          break;
        }
      }
      currentUvIndex = data.hourly.uv_index[closestIdx];
    }

    const todayMax = data.daily?.temperature_2m_max?.[0] ?? data.daily?.tempMax?.[0];
    const todayMin = data.daily?.temperature_2m_min?.[0] ?? data.daily?.tempMin?.[0];
    const todayRainProb = data.daily?.precipitation_probability_max?.[0] ?? data.daily?.precipitationProbMax?.[0];
    const todaySunrise = data.daily?.sunrise?.[0] ?? data.current?.sunrise;
    const todaySunset = data.daily?.sunset?.[0] ?? data.current?.sunset;

    setCurrent({
      temperature: data.current.temperature_2m ?? data.current.temperature ?? 28,
      apparentTemperature:
        data.current.apparent_temperature ??
        data.current.apparentTemperature ??
        data.current.temperature_2m ??
        29,
      humidity: data.current.relative_humidity_2m ?? data.current.humidity ?? 65,
      windSpeed: data.current.wind_speed_10m ?? data.current.windSpeed ?? 5,
      windDirection: data.current.wind_direction_10m ?? data.current.windDirection,
      weatherCode: data.current.weather_code ?? data.current.weatherCode ?? 1,
      isDay: data.current.is_day ?? data.current.isDay ?? 1,
      pressure: data.current.pressure_msl ?? data.current.surface_pressure ?? data.current.pressure ?? 1013,
      precipitation: data.current.precipitation ?? data.current.rain ?? 0,
      tempMax: todayMax,
      tempMin: todayMin,
      precipitationProb: todayRainProb,
      sunrise: todaySunrise,
      sunset: todaySunset,
      uvIndex: currentUvIndex,
    });

    if (data.hourly && Array.isArray(data.hourly.time)) {
      // Match target city's current local hour so "Now" reflects destination city clock
      let startIdx = 0;
      for (let i = 0; i < data.hourly.time.length; i++) {
        const parts = parseWallClockDateParts(data.hourly.time[i]);
        if (parts && parts.comparableKey >= targetNowKey) {
          startIdx = i;
          break;
        }
      }

      setHourly({
        time: data.hourly.time.slice(startIdx, startIdx + 24),
        temperature: (data.hourly.temperature_2m ?? data.hourly.temperature ?? []).slice(startIdx, startIdx + 24),
        weatherCode: (data.hourly.weather_code ?? data.hourly.weatherCode ?? []).slice(startIdx, startIdx + 24),
        apparentTemperature: (data.hourly.apparent_temperature ?? []).slice(startIdx, startIdx + 24),
        precipitationProb: (data.hourly.precipitation_probability ?? data.hourly.precipitationProb ?? []).slice(startIdx, startIdx + 24),
        humidity: (data.hourly.relative_humidity_2m ?? data.hourly.humidity ?? []).slice(startIdx, startIdx + 24),
      });
    }

    if (data.daily && Array.isArray(data.daily.time)) {
      setDaily({
        time: data.daily.time,
        weatherCode: data.daily.weather_code ?? data.daily.weatherCode ?? [],
        tempMax: data.daily.temperature_2m_max ?? data.daily.tempMax ?? [],
        tempMin: data.daily.temperature_2m_min ?? data.daily.tempMin ?? [],
        apparentMax: data.daily.apparent_temperature_max ?? [],
        apparentMin: data.daily.apparent_temperature_min ?? [],
        precipitationProbMax: data.daily.precipitation_probability_max ?? data.daily.precipitationProbMax ?? [],
        sunrise: data.daily.sunrise ?? [],
        sunset: data.daily.sunset ?? [],
      });
    }

    return true;
  };

  const fetchWeather = async (lat: number, lon: number, forceRefresh = false) => {
    const reqSeq = ++weatherReqSeqRef.current;
    const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    const cached = weatherClientCache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < weatherCacheTtlMs) {
      setError(null);
      setIsEstimatedFallback(false);
      if (applyWeatherData(cached.data, lat, lon, cached.fetchedAt)) {
        lastFetchedMetaRef.current = { lat, lon, fetchedAt: cached.fetchedAt };
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setError(null);
    setIsEstimatedFallback(false);

    // Step 1: Query server-side proxy route (cached, avoids browser CORS/ad-blockers)
    try {
      const refreshQuery = forceRefresh ? '&refresh=true' : '';
      const serverRes = await fetchWithTimeout(
        `/api/weather?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}${refreshQuery}`,
        {},
        8000
      );
      if (reqSeq !== weatherReqSeqRef.current) return;
      if (serverRes.ok) {
        const json = await serverRes.json();
        if (reqSeq !== weatherReqSeqRef.current) return;
        const nowTs = Date.now();
        if (applyWeatherData(json, lat, lon, nowTs)) {
          weatherClientCache.set(cacheKey, { data: json, fetchedAt: nowTs });
          lastFetchedMetaRef.current = { lat, lon, fetchedAt: nowTs };
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fall through to step 2
    }

    if (reqSeq !== weatherReqSeqRef.current) return;

    // Step 2: Attempt direct Open-Meteo client request
    try {
      const currentParams = [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'precipitation',
        'rain',
        'weather_code',
        'pressure_msl',
        'surface_pressure',
        'wind_speed_10m',
        'wind_direction_10m',
      ].join(',');

      const hourlyParams = [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'precipitation_probability',
        'weather_code',
        'wind_speed_10m',
        'uv_index',
      ].join(',');

      const dailyParams = [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'apparent_temperature_max',
        'apparent_temperature_min',
        'sunrise',
        'sunset',
        'precipitation_sum',
        'precipitation_probability_max',
      ].join(',');

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${currentParams}&hourly=${hourlyParams}&daily=${dailyParams}&forecast_days=10&timezone=auto`;
      const directRes = await fetchWithTimeout(url, {}, 8000);
      if (reqSeq !== weatherReqSeqRef.current) return;
      if (directRes.ok) {
        const json = await directRes.json();
        if (reqSeq !== weatherReqSeqRef.current) return;
        const nowTs = Date.now();
        if (applyWeatherData(json, lat, lon, nowTs)) {
          weatherClientCache.set(cacheKey, { data: json, fetchedAt: nowTs });
          lastFetchedMetaRef.current = { lat, lon, fetchedAt: nowTs };
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fall through to step 3
    }

    if (reqSeq !== weatherReqSeqRef.current) return;

    // Step 3: Resilient realistic fallback model ensures the UI stays functional
    try {
      const fallbackOffset =
        typeof location?.utcOffsetSeconds === 'number'
          ? location.utcOffsetSeconds / 3600
          : undefined;
      const fallbackData = generateFallbackWeatherData(
        lat,
        lon,
        fallbackOffset,
        location?.timezone
      );
      applyWeatherData(fallbackData, lat, lon);
      setIsEstimatedFallback(true);
    } catch (err: any) {
      console.error('Weather fallback error:', err);
      setError(
        isEn
          ? 'Unable to load real-time weather. Please check internet connection.'
          : isAr
          ? 'تعذر تحميل بيانات الطقس الحالية. يرجى التحقق من الاتصال.'
          : 'আবহাওয়ার তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।'
      );
    } finally {
      if (reqSeq === weatherReqSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!location) return;
    const prev = lastFetchedMetaRef.current;
    const movedSignificantly =
      !prev ||
      Math.abs(prev.lat - location.latitude) >= 0.005 ||
      Math.abs(prev.lon - location.longitude) >= 0.005;
    const isStale = !prev || Date.now() - prev.fetchedAt > weatherCacheTtlMs;

    if (movedSignificantly) {
      // Never display stale previous-city weather when user moved or switched cities
      if (
        prev &&
        (Math.abs(prev.lat - location.latitude) >= 0.01 ||
          Math.abs(prev.lon - location.longitude) >= 0.01)
      ) {
        setCurrent(null);
        setHourly(null);
        setDaily(null);
        setWeatherTimezoneLabel(null);
      }
      void fetchWeather(location.latitude, location.longitude);
    } else if (isStale) {
      void fetchWeather(location.latitude, location.longitude);
    }
  }, [location?.latitude, location?.longitude]);

  // Keep live weather fresh & on app foreground resume
  useEffect(() => {
    if (!location) return;
    const lat = location.latitude;
    const lon = location.longitude;

    const refreshIfStale = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const prev = lastFetchedMetaRef.current;
      if (!prev || Date.now() - prev.fetchedAt >= weatherCacheTtlMs) {
        void fetchWeather(lat, lon, true);
      }
    };

    const intervalId = window.setInterval(() => {
      void fetchWeather(lat, lon, true);
    }, weatherCacheTtlMs);

    document.addEventListener('visibilitychange', refreshIfStale);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshIfStale);
    };
  }, [location?.latitude, location?.longitude]);

  // If user hasn't allowed location yet, display dedicated permission prompt
  if (!location) {
    return (
      <LocationPermissionPrompt
        language={language}
        featureTitle="weather"
        isRequesting={isRequesting}
        error={locError}
        isDenied={isDenied}
        onRequestLocation={requestLocation}
        onSelectManualCity={(lat, lon, city, country) => setManualLocation(lat, lon, city, country)}
      />
    );
  }

  const getWeatherInterpretation = (code: number, isDayTime: number = 1) => {
    const isNight = isDayTime === 0;

    if (code === 0) {
      return {
        label: isEn
          ? isNight ? 'Clear Night' : 'Clear Sky'
          : isAr
          ? isNight ? 'ليلة صافية' : 'سماء صافية'
          : isNight ? 'পরিষ্কার রাত' : 'পরিষ্কার আকাশ',
        icon: isNight ? Moon : Sun,
        color: isNight ? 'text-[#0F3D34]' : 'text-[#C48B28]',
      };
    }
    if (code === 1 || code === 2) {
      return {
        label: isEn
          ? isNight ? 'Mainly Clear Night' : 'Mainly Clear'
          : isAr
          ? isNight ? 'صافٍ غالباً ليلاً' : 'صافٍ غالباً'
          : isNight ? 'স্বচ্ছ রাত' : 'স্বচ্ছ ও কম মেঘলা',
        icon: isNight ? Moon : Sun,
        color: isNight ? 'text-[#0F3D34]' : 'text-[#C48B28]',
      };
    }
    if (code === 3) {
      return {
        label: isEn ? 'Overcast' : isAr ? 'غائم كلياً' : 'মেঘলা আকাশ',
        icon: Cloud,
        color: 'text-[#5B6862]',
      };
    }
    if (code >= 45 && code <= 48) {
      return {
        label: isEn ? 'Fog / Smoky Haze' : isAr ? 'ضباب / سديم خفيف' : 'কুয়াশাচ্ছন্ন / ধোঁয়াশা',
        icon: CloudFog,
        color: 'text-[#6B7872]',
      };
    }
    if (code >= 51 && code <= 57) {
      return {
        label: isEn ? 'Light Drizzle' : isAr ? 'رذاذ خفيف' : 'হালকা গুঁড়ি গুঁড়ি বৃষ্টি',
        icon: CloudRain,
        color: 'text-[#1D6B8A]',
      };
    }
    if (code >= 61 && code <= 67) {
      return {
        label: isEn ? 'Rain' : isAr ? 'أمطار' : 'বৃষ্টি',
        icon: CloudRain,
        color: 'text-[#165A75]',
      };
    }
    if (code >= 71 && code <= 77) {
      return {
        label: isEn ? 'Snowfall' : isAr ? 'تساقط الثلوج' : 'তুষারপাত',
        icon: CloudSnow,
        color: 'text-[#287D9C]',
      };
    }
    if (code >= 80 && code <= 82) {
      return {
        label: isEn ? 'Rain Showers' : isAr ? 'زخات مطر' : 'বৃষ্টির ধারা',
        icon: CloudRain,
        color: 'text-[#165A75]',
      };
    }
    if (code >= 95) {
      return {
        label: isEn ? 'Thunderstorm' : isAr ? 'عاصفة رعدية' : 'বজ্রঝড়',
        icon: CloudLightning,
        color: 'text-[#B47D1E]',
      };
    }
    return {
      label: isEn ? 'Partly Cloudy' : isAr ? 'غائم جزئياً' : 'আংশিক মেঘলা',
      icon: Cloud,
      color: 'text-[#5B6862]',
    };
  };

  const formatTemp = (valC: number | undefined) => {
    if (valC === undefined || isNaN(valC)) return '--°';
    if (tempUnit === 'F') {
      const f = Math.round((valC * 9) / 5 + 32);
      return `${f}°F`;
    }
    return `${Math.round(valC)}°C`;
  };

  const formatTimeOnly = (isoStr: string | undefined) => {
    if (!isoStr) return '--:--';
    const parts = parseWallClockDateParts(isoStr);
    if (!parts) return '--:--';
    const ampm = parts.hour >= 12 ? (isAr ? 'م' : 'PM') : (isAr ? 'ص' : 'AM');
    const h12 = parts.hour % 12 || 12;
    return `${String(h12).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')} ${ampm}`;
  };

  const getWindDirectionLabel = (deg: number | undefined) => {
    if (deg === undefined || isNaN(deg)) return '';
    const directions = [
      { en: 'N', bn: 'উত্তর', ar: 'شمال' },
      { en: 'NE', bn: 'উত্তর-পূর্ব', ar: 'شمال شرقي' },
      { en: 'E', bn: 'পূর্ব', ar: 'شرق' },
      { en: 'SE', bn: 'দক্ষিণ-পূর্ব', ar: 'جنوب شرقي' },
      { en: 'S', bn: 'দক্ষিণ', ar: 'جنوب' },
      { en: 'SW', bn: 'দক্ষিণ-পশ্চিম', ar: 'جنوب غربي' },
      { en: 'W', bn: 'পশ্চিম', ar: 'غرب' },
      { en: 'NW', bn: 'উত্তর-পশ্চিম', ar: 'شمال غربي' },
    ];
    const idx = Math.round(deg / 45) % 8;
    return directions[idx][language] || directions[idx].en;
  };

  const getUvIndexLabel = (uv: number | undefined) => {
    if (uv === undefined || isNaN(uv)) return '--';
    if (uv <= 2) return isEn ? `${uv} (Low)` : isAr ? `${uv} (منخفض)` : `${uv} (কম)`;
    if (uv <= 5) return isEn ? `${uv} (Moderate)` : isAr ? `${uv} (معتدل)` : `${uv} (মাঝারি)`;
    if (uv <= 7) return isEn ? `${uv} (High)` : isAr ? `${uv} (مرتفع)` : `${uv} (উচ্চ)`;
    if (uv <= 10) return isEn ? `${uv} (Very High)` : isAr ? `${uv} (مرتفع جداً)` : `${uv} (খুব উচ্চ)`;
    return isEn ? `${uv} (Extreme)` : isAr ? `${uv} (شديد)` : `${uv} (চরম)`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-28 sm:pb-32 space-y-6 animate-in fade-in duration-300">
      {/* Top Location Bar */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex items-center justify-between gap-3 shadow-sm flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34] shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-xs uppercase font-bold tracking-wider text-[#B47D1E]">
                {isEn ? 'Live Weather' : isAr ? 'الطقس المباشر' : 'সরাসরি আবহাওয়া'}
              </span>
              <button
                type="button"
                onClick={() => fetchWeather(location.latitude, location.longitude, true)}
                disabled={loading || isRequesting}
                className="p-1 text-[#5B6862] hover:text-[#0F3D34] transition-colors cursor-pointer"
                title={isEn ? 'Refresh Live Data' : isAr ? 'تحديث البيانات' : 'লাইভ ডেটা রিফ্রেশ করুন'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading || isRequesting ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[#14241F] truncate">{location.displayName}</h2>
            {location.formattedAddress &&
              location.formattedAddress !== location.displayName && (
                <p className="text-[11px] text-[#5B6862] truncate">
                  {location.formattedAddress}
                </p>
              )}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[#5B6862]">
              {location.source === 'gps' && typeof location.accuracy === 'number' ? (
                <span className="font-mono text-[#0F3D34] font-semibold">
                  {location.locationProvider === 'google-geolocation'
                    ? 'Google Location'
                    : location.locationProvider === 'google-gps'
                    ? 'Google GPS'
                    : 'GPS'}{' '}
                  ±{Math.round(location.accuracy)}m
                </span>
              ) : (location.locationProvider === 'google-places' ||
                  location.locationProvider === 'google-gps') ? (
                <span className="font-mono text-[#0F3D34] font-semibold">Google Maps</span>
              ) : null}
              <span className="font-mono">
                {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°
              </span>
              {(weatherTimezoneLabel || location.timezone) && (
                <span className="font-mono">{weatherTimezoneLabel || location.timezone}</span>
              )}
              {lastSyncedAt && !isEstimatedFallback && (
                <span>
                  {isEn ? 'Updated' : isAr ? 'حُدّث' : 'আপডেট'}{' '}
                  {new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={() => setShowCitySwitcher(true)}
            className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F4EBD4] border border-[#D8CBAF] text-[#0F3D34] text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            {isEn ? 'Map / Location' : isAr ? 'الموقع والخريطة' : 'অবস্থান ও ম্যাপ'}
          </button>

          {/* Unit Toggle */}
          <div className="flex items-center bg-[#F0E6CE] p-0.5 rounded-xl border border-[#E6DAC0] text-xs">
            <button
              type="button"
              onClick={() => setTempUnit('C')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                tempUnit === 'C' ? 'bg-[#0F3D34] text-white font-bold shadow-xs' : 'text-[#5B6862] hover:text-[#14241F]'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => setTempUnit('F')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                tempUnit === 'F' ? 'bg-[#0F3D34] text-white font-bold shadow-xs' : 'text-[#5B6862] hover:text-[#14241F]'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      {/* Fallback Notice if Upstream Was Limited */}
      {isEstimatedFallback && (
        <div className="p-3.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-[#6B4A10] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#B47D1E]" />
            <span>
              {isEn
                ? 'Showing regional estimated weather (live satellite API temporarily unreachable).'
                : isAr
                ? 'يتم عرض بيانات الطقس التقديرية للمنطقة نظراً لتعذر الاتصال المباشر بالأقمار الصناعية.'
                : 'লাইভ স্যাটেলাইট সংযোগে সাময়িক বিলম্বের কারণে এই অঞ্চলের পূর্বাভাস হিসাব দেখানো হচ্ছে।'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => fetchWeather(location.latitude, location.longitude, true)}
            className="px-3 py-1 rounded-lg bg-[#0F3D34] hover:bg-[#165347] text-white text-[11px] font-semibold cursor-pointer shrink-0 transition-colors w-fit"
          >
            {isEn ? 'Retry Live' : isAr ? 'إعادة المحاولة' : 'পুনরায় চেষ্টা'}
          </button>
        </div>
      )}

      {error && !current && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchWeather(location.latitude, location.longitude, true)}
            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
          >
            {isEn ? 'Retry' : isAr ? 'إعادة المحاولة' : 'আবার চেষ্টা করুন'}
          </button>
        </div>
      )}

      {loading && !current && (
        <div className="p-8 rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col items-center justify-center space-y-3 animate-pulse">
          <RefreshCw className="w-8 h-8 text-[#0F3D34] animate-spin" />
          <span className="text-sm text-[#5B6862]">
            {isEn ? 'Fetching latest weather...' : isAr ? 'جاري تحميل الطقس...' : 'আবহাওয়ার তথ্য লোড হচ্ছে...'}
          </span>
        </div>
      )}

      {/* Hero Current Weather */}
      {current && (
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#F7E5B4] via-[#FAF3E3] to-[#EFE2C0] border border-[#DFC075] shadow-sm overflow-hidden">
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {(() => {
                const interp = getWeatherInterpretation(current.weatherCode, current.isDay);
                const Icon = interp.icon;
                return (
                  <div className={`p-5 rounded-3xl bg-[#FFFDF8]/85 border border-[#DFC075] shadow-xs ${interp.color}`}>
                    <Icon className="w-14 h-14 sm:w-16 sm:h-16" />
                  </div>
                );
              })()}

              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl sm:text-6xl font-black text-[#14241F] font-mono tracking-tight">
                    {formatTemp(current.temperature)}
                  </span>
                </div>

                <p className="text-base sm:text-lg font-bold text-[#0F3D34]">
                  {getWeatherInterpretation(current.weatherCode, current.isDay).label}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4F5D57]">
                  <span>
                    {isEn ? 'Feels like:' : isAr ? 'يبدو كأنه:' : 'অনুভূত তাপমাত্রা:'}{' '}
                    <strong className="text-[#14241F]">{formatTemp(current.apparentTemperature)}</strong>
                  </span>
                  {current.precipitationProb !== undefined && (
                    <span className="flex items-center gap-1 text-[#165A75] font-semibold">
                      <Droplets className="w-3.5 h-3.5 text-[#165A75]" />
                      {current.precipitationProb}% {isEn ? 'rain chance' : isAr ? 'احتمال المطر' : 'বৃষ্টির সম্ভাবনা'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full md:w-auto">
              {/* Humidity */}
              <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                <Droplets className="w-4 h-4 text-[#165A75] shrink-0" />
                <div>
                  <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                    {isEn ? 'Humidity' : isAr ? 'الرطوبة' : 'আর্দ্রতা'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#14241F] font-mono">{current.humidity}%</span>
                </div>
              </div>

              {/* Wind with Direction */}
              <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                <Wind className="w-4 h-4 text-[#0F3D34] shrink-0" />
                <div>
                  <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                    {isEn ? 'Wind' : isAr ? 'الرياح' : 'বাতাস'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#14241F] font-mono">
                    {Math.round(current.windSpeed)} km/h {getWindDirectionLabel(current.windDirection)}
                  </span>
                </div>
              </div>

              {/* Barometric Pressure */}
              <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                <Gauge className="w-4 h-4 text-[#4F5D57] shrink-0" />
                <div>
                  <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                    {isEn ? 'Pressure' : isAr ? 'الضغط' : 'বায়ুচাপ'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#14241F] font-mono">
                    {Math.round(current.pressure || 1013)} hPa
                  </span>
                </div>
              </div>

              {/* UV Index */}
              {current.uvIndex !== undefined && (
                <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                  <Sun className="w-4 h-4 text-[#C48B28] shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                      {isEn ? 'UV Index' : isAr ? 'الأشعة فوق البنفسجية' : 'ইউভি সূচক'}
                    </span>
                    <span className="text-xs font-bold text-[#14241F] font-mono">
                      {getUvIndexLabel(current.uvIndex)}
                    </span>
                  </div>
                </div>
              )}

              {/* Sunrise */}
              {current.sunrise && (
                <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                  <Sunrise className="w-4 h-4 text-[#C48B28] shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                      {isEn ? 'Sunrise' : isAr ? 'الشروق' : 'সূর্যোদয়'}
                    </span>
                    <span className="text-xs font-bold text-[#14241F] font-mono">
                      {formatTimeOnly(current.sunrise)}
                    </span>
                  </div>
                </div>
              )}

              {/* Sunset */}
              {current.sunset && (
                <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-[#E6DAC0] flex items-center gap-2.5">
                  <Sunset className="w-4 h-4 text-[#B4631E] shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#5B6862] block uppercase font-medium">
                      {isEn ? 'Sunset' : isAr ? 'الغروب' : 'সূর্যাস্ত'}
                    </span>
                    <span className="text-xs font-bold text-[#14241F] font-mono">
                      {formatTimeOnly(current.sunset)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hourly 24h Slider starting from the CURRENT hour forward */}
      {hourly && (
        <div className="p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5B6862]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0F3D34]" />
              <span>{isEn ? 'Hourly Forecast (Next 24 Hours)' : isAr ? 'توقعات الساعات القادمة (٢٤ ساعة)' : 'ঘণ্টাভিত্তিক পূর্বাভাস (পরবর্তী ২৪ ঘণ্টা)'}</span>
            </div>
            <span className="text-[11px] text-[#6B7872] font-normal lowercase tracking-normal">
              {isEn ? 'live hourly trend' : isAr ? 'تطور تدريجي' : 'প্রতি ঘণ্টার পূর্বাভাস'}
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {hourly.time.map((t, idx) => {
              const parts = parseWallClockDateParts(t);
              const hNum = parts ? parts.hour : new Date(t).getHours();
              const isFirst = idx === 0;
              const hourLabel = isFirst
                ? isEn ? 'Now' : isAr ? 'الآن' : 'এখন'
                : (() => {
                    const ampm = hNum >= 12 ? (isEn ? 'PM' : isAr ? 'م' : 'PM') : (isEn ? 'AM' : isAr ? 'ص' : 'AM');
                    const h12 = hNum % 12 || 12;
                    return `${h12} ${ampm}`;
                  })();

              const hourIsDay = hNum >= 6 && hNum < 18 ? 1 : 0;
              const interp = getWeatherInterpretation(hourly.weatherCode[idx], hourIsDay);
              const Icon = interp.icon;
              const rainProb = hourly.precipitationProb?.[idx];

              return (
                <div
                  key={t}
                  className={`p-3 rounded-xl border min-w-[82px] text-center shrink-0 space-y-1.5 transition-all ${
                    isFirst
                      ? 'bg-[#0F3D34] border-[#0F3D34] text-white shadow-sm'
                      : 'bg-[#FFFDF8] border-[#E6DAC0] hover:border-[#C9B997]'
                  }`}
                >
                  <span className={`text-[11px] block font-semibold ${isFirst ? 'text-[#F3DC9F]' : 'text-[#5B6862]'}`}>
                    {hourLabel}
                  </span>
                  <div className="flex justify-center my-1">
                    <Icon className={`w-5 h-5 ${isFirst ? 'text-white' : interp.color}`} />
                  </div>
                  <span className={`text-xs font-bold font-mono block ${isFirst ? 'text-white' : 'text-[#14241F]'}`}>
                    {formatTemp(hourly.temperature[idx])}
                  </span>
                  {rainProb !== undefined && rainProb > 0 ? (
                    <span className={`text-[10px] font-mono block ${isFirst ? 'text-[#CBE8F3]' : 'text-[#165A75]'}`}>
                      💧{rainProb}%
                    </span>
                  ) : (
                    <span className={`text-[10px] font-mono block ${isFirst ? 'text-white/50' : 'text-[#9AA59F]'}`}>
                      -
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 10-Day Forecast */}
      {daily && (
        <div className="p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B6862] block">
              {isEn ? '10-Day Outlook' : isAr ? 'توقعات الأيام العشرة القادمة' : '১০ দিনের পূর্বাভাস'}
            </span>
            <span className="text-[11px] text-[#6B7872] font-mono">
              {daily.time.length} {isEn ? 'Days Forecast' : isAr ? 'أيام' : 'দিনের পূর্বাভাস'}
            </span>
          </div>

          <div className="space-y-2">
            {daily.time.slice(0, 10).map((d, idx) => {
              const parts = parseWallClockDateParts(d);
              const dateObj = parts ? new Date(parts.year, parts.month - 1, parts.day) : new Date(d);
              let dayName: string;
              if (idx === 0) {
                dayName = isEn ? 'Today' : isAr ? 'اليوم' : 'আজ';
              } else if (idx === 1) {
                dayName = isEn ? 'Tomorrow' : isAr ? 'غداً' : 'আগামীকাল';
              } else {
                dayName = dateObj.toLocaleDateString(
                  language === 'ar' ? 'ar-SA' : language === 'bn' ? 'bn-BD' : 'en-US',
                  { weekday: 'short', month: 'short', day: 'numeric' }
                );
              }

              const interp = getWeatherInterpretation(daily.weatherCode[idx], 1);
              const Icon = interp.icon;
              const rainProb = daily.precipitationProbMax?.[idx];

              return (
                <div
                  key={d}
                  className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                    idx === 0
                      ? 'bg-[#F3E5BF] border-[#DFC075]'
                      : 'bg-[#FFFDF8] border-[#E6DAC0] hover:bg-[#F4EBD4]'
                  }`}
                >
                  <div className="w-28 sm:w-32 flex items-center gap-2">
                    <span className="font-bold text-[#14241F]">{dayName}</span>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-center sm:justify-start">
                    <Icon className={`w-4 h-4 ${interp.color} shrink-0`} />
                    <span className="text-[#4F5D57] hidden sm:inline truncate max-w-[150px]">{interp.label}</span>
                    {rainProb !== undefined && rainProb > 0 && (
                      <span className="text-[10px] text-[#165A75] font-mono font-semibold flex items-center gap-0.5">
                        <Droplets className="w-3 h-3 text-[#165A75]" />
                        {rainProb}%
                      </span>
                    )}
                  </div>

                  {/* Temperature Range Bar */}
                  <div className="flex items-center gap-3 font-mono shrink-0">
                    <span className="font-bold text-[#14241F]" title="High">
                      {formatTemp(daily.tempMax[idx])}
                    </span>
                    <span className="text-[#9AA59F]">/</span>
                    <span className="text-[#5B6862]" title="Low">
                      {formatTemp(daily.tempMin[idx])}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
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
        gpsError={locError}
      />
    </div>
  );
};
