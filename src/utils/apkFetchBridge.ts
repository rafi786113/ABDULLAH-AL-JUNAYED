/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fetchWithTimeout } from './fetchWithTimeout';

const APK_HOST = 'appassets.androidplatform.net';
export const PRIMARY_CLOUD_APP_URL = 'https://nurapp03.ai.studio';
export const SECONDARY_CLOUD_APP_URL =
  'https://nurapp-subtle-arabic-grammar-morphology-anal-obbe-571087977536.asia-southeast1.run.app';
export const LEGACY_CLOUD_APP_URL = SECONDARY_CLOUD_APP_URL;
export const DEFAULT_CLOUD_APP_URL = PRIMARY_CLOUD_APP_URL;
export const SERVER_BASE_STORAGE_KEY = 'noor_api_base';
export const LAST_WORKING_SERVER_KEY = 'noor_last_working_server_v1';
const RATINGS_CACHE_KEY = 'noor_cached_ratings_v1';

export function isApkEnvironment(): boolean {
  return typeof window !== 'undefined' && window.location.hostname === APK_HOST;
}

export function getConfiguredServerBase(): string {
  if (typeof window === 'undefined') return '';
  return (localStorage.getItem(SERVER_BASE_STORAGE_KEY) || '').trim().replace(/\/+$/, '');
}

export function setConfiguredServerBase(url: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = url.trim().replace(/\/+$/, '');
  if (trimmed) {
    localStorage.setItem(SERVER_BASE_STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(SERVER_BASE_STORAGE_KEY);
  }
}

export function getLastWorkingServerBase(): string {
  if (typeof window === 'undefined') return '';
  return (localStorage.getItem(LAST_WORKING_SERVER_KEY) || '').trim().replace(/\/+$/, '');
}

export function persistLastWorkingServerBase(url: string): void {
  if (typeof window === 'undefined') return;
  const clean = url.trim().replace(/\/+$/, '');
  if (
    clean &&
    clean.startsWith('http') &&
    !clean.includes('ais-pre-') &&
    !clean.includes('ais-mob-')
  ) {
    try {
      localStorage.setItem(LAST_WORKING_SERVER_KEY, clean);
    } catch {
      // ignore
    }
  }
}

export function getOrderedServerCandidates(): string[] {
  const raw = [
    getConfiguredServerBase(),
    getLastWorkingServerBase(),
    PRIMARY_CLOUD_APP_URL,
    LEGACY_CLOUD_APP_URL,
  ];
  const unique: string[] = [];
  for (const item of raw) {
    const clean = item.trim().replace(/\/+$/, '');
    if (
      clean &&
      clean.startsWith('http') &&
      !clean.includes('ais-pre-') &&
      !clean.includes('ais-mob-') &&
      !unique.includes(clean)
    ) {
      unique.push(clean);
    }
  }
  return unique;
}

export function resolveServerAssetUrl(relativePath: string): string {
  if (!relativePath || !relativePath.startsWith('/')) {
    return relativePath;
  }
  if (!isApkEnvironment()) {
    return relativePath;
  }
  const candidates = getOrderedServerCandidates();
  const base = candidates[0] || PRIMARY_CLOUD_APP_URL;
  return `${base}${relativePath}`;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function fetchOnlineMeaning(text: string, targetLang: string): Promise<string | null> {
  if (!text || (targetLang !== 'en' && targetLang !== 'bn')) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=ar|${encodeURIComponent(targetLang)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const translated = json?.responseData?.translatedText;
    if (typeof translated === 'string' && translated.trim()) {
      return translated.trim();
    }
    return null;
  } catch {
    return null;
  }
}

async function handleAnalyzeInApk(bodyText: string): Promise<Response> {
  let parsed: any = {};
  try {
    parsed = JSON.parse(bodyText || '{}');
  } catch {
    parsed = {};
  }

  const rawText = typeof parsed.text === 'string' ? parsed.text : '';
  const language: string = parsed.language || 'en';
  const isDeeper = Boolean(parsed.isDeeper);

  const {
    cleanAndLocalizeAnalysis,
    cleanArabicInput,
    generateDeterministicFallbackAnalysis,
  } = await import('../engine/arabicGrammarEngine');

  const cleaned = cleanArabicInput(rawText);
  if (!cleaned) {
    const errMsg =
      language === 'bn'
        ? 'অনুগ্রহ করে বিশ্লেষণের জন্য একটি আরবি শব্দ বা বাক্য লিখুন।'
        : language === 'ar'
        ? 'يرجى إدخال كلمة أو جملة عربية للتحليل.'
        : 'Please enter an Arabic word or sentence to analyze.';
    return jsonResponse({ error: errMsg }, 400);
  }

  const analysis = cleanAndLocalizeAnalysis(
    generateDeterministicFallbackAnalysis(cleaned, language, isDeeper),
    language
  );

  // Enrich any dictionary-missing word meanings over Wi-Fi / internet when online
  if ((language === 'bn' || language === 'en') && Array.isArray(analysis?.words)) {
    await Promise.all(
      analysis.words.map(async (w: any) => {
        const m = String(w?.meaning || '');
        if (
          !m ||
          m.startsWith('Contextual term:') ||
          m.startsWith('শব্দার্থ (') ||
          m.startsWith('প্রসঙ্গ অনুযায়ী অর্থ (') ||
          m.startsWith("ক্রিয়াপদ (ফে'ল):")
        ) {
          const online = await fetchOnlineMeaning(w.word || w.cleanWord, language);
          if (online && !/[\u0600-\u06FF]/.test(online)) {
            w.meaning = online;
          }
        }
      })
    );
  }

  return jsonResponse(analysis, 200);
}

async function handleTranslateInApk(bodyText: string): Promise<Response> {
  try {
    const parsed = JSON.parse(bodyText || '{}');
    const text = String(parsed.text || '').trim();
    const sourceLang = String(parsed.sourceLang || 'ar');
    const targetLang = String(parsed.targetLang || 'bn');
    if (!text) {
      return jsonResponse({ error: 'Text is required' }, 400);
    }

    const {
      cleanAndLocalizeAnalysis,
      cleanArabicInput,
      generateDeterministicFallbackAnalysis,
    } = await import('../engine/arabicGrammarEngine');

    const cleaned = cleanArabicInput(text) || text;
    const grammar = cleanAndLocalizeAnalysis(
      generateDeterministicFallbackAnalysis(cleaned, targetLang, false),
      targetLang
    );

    const words: any[] = Array.isArray(grammar?.words) ? grammar.words : [];

    // Fetch fluent full-sentence translation over Wi-Fi/internet + fill missing word meanings
    const [fullTranslated] = await Promise.all([
      (async () => {
        const res = await fetchWithTimeout(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(targetLang)}`,
          {},
          7000
        );
        if (!res.ok) throw new Error(`Translation service error: ${res.status}`);
        const json = await res.json();
        return String(json?.responseData?.translatedText || '').trim();
      })(),
      ...words.map(async (w) => {
        const m = String(w?.meaning || '');
        if (
          !m ||
          m.startsWith('Contextual term:') ||
          m.startsWith('শব্দার্থ (') ||
          m.startsWith('প্রসঙ্গ অনুযায়ী অর্থ (') ||
          m.startsWith("ক্রিয়াপদ (ফে'ল):")
        ) {
          const online = await fetchOnlineMeaning(w.word || w.cleanWord, targetLang);
          if (online && !/[\u0600-\u06FF]/.test(online)) w.meaning = online;
        }
      }),
    ]);

    const wordGlossary = words.map((w) => ({
      arabic: w.word,
      bengali: w.meaning,
      grammarRole: w.irabRole && w.irabRole !== '—' ? w.irabRole : w.wordType || 'اسم',
    }));

    const literalTranslation = wordGlossary.map((g) => g.bengali).filter(Boolean).join(' ');

    return jsonResponse({
      sourceText: text,
      translatedText: fullTranslated || literalTranslation || text,
      literalTranslation: literalTranslation || fullTranslated || text,
      wordGlossary,
      contextNotes: grammar?.analysisSummary || '',
    });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Translation failed.' }, 502);
  }
}

const MAX_APK_CACHE_ENTRIES = 15;
const surahMemoryCache = new Map<number, any>();

function setBoundedCache<K, V>(cache: Map<K, V>, key: K, value: V): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= MAX_APK_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, value);
}

async function handleQuranSurah(surahNum: number): Promise<Response> {
  if (isNaN(surahNum) || surahNum < 1 || surahNum > 114) {
    return jsonResponse({ error: 'Invalid surah number (1-114).' }, 400);
  }

  if (surahMemoryCache.has(surahNum)) {
    const cached = surahMemoryCache.get(surahNum);
    setBoundedCache(surahMemoryCache, surahNum, cached);
    return jsonResponse(cached);
  }

  const [alQuranRes, qcEnRes, qcBnRes] = await Promise.all([
    fetchWithTimeout(
      `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,quran-tajweed,bn.bengali,en.sahih,en.yusufali,ar.muyassar`,
      {},
      14000
    ),
    fetchWithTimeout(
      `https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?language=en&words=true&word_fields=text_uthmani,location,translation,transliteration&per_page=300`,
      {},
      9000
    ).catch(() => null),
    fetchWithTimeout(
      `https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?language=bn&words=true&word_fields=text_uthmani,location,translation&per_page=300`,
      {},
      9000
    ).catch(() => null),
  ]);

  if (!alQuranRes.ok) {
    return jsonResponse({ error: `Upstream Quran API error: ${alQuranRes.status}` }, 502);
  }

  const alData = await alQuranRes.json();
  const qcEn = qcEnRes && qcEnRes.ok ? await qcEnRes.json() : null;
  const qcBn = qcBnRes && qcBnRes.ok ? await qcBnRes.json() : null;

  const editions = alData.data || [];
  const arabicEd = editions[0];
  const tajweedEd = editions[1];
  const bengaliEd = editions[2];
  const englishSahihEd = editions[3];
  const englishYusufAliEd = editions[4];
  const arabicMuyassarEd = editions[5];

  const ayahs = (arabicEd?.ayahs || []).map((ayah: any, idx: number) => {
    const surahPadded = String(surahNum).padStart(3, '0');
    const ayahPadded = String(ayah.numberInSurah).padStart(3, '0');

    const vWordsEn = qcEn?.verses?.[idx]?.words || [];
    const vWordsBn = qcBn?.verses?.[idx]?.words || [];

    let words = vWordsEn.map((w: any, wIdx: number) => ({
      wordIndex: wIdx,
      location: w.location,
      textArabic: w.text_uthmani || '',
      transliteration: w.transliteration?.text || '',
      translationEn: w.translation?.text || '',
      translationBn: vWordsBn[wIdx]?.translation?.text || w.translation?.text || '',
      isEndChar: w.char_type_name === 'end',
    }));

    if (!words || words.length === 0) {
      const arabicTokens = String(ayah.text || '').split(/\s+/).filter(Boolean);
      words = arabicTokens.map((token: string, tIdx: number) => ({
        wordIndex: tIdx,
        location: `${surahNum}:${ayah.numberInSurah}:${tIdx + 1}`,
        textArabic: token,
        transliteration: '',
        translationEn: '',
        translationBn: '',
        isEndChar: false,
      }));
    }

    return {
      numberInSurah: ayah.numberInSurah,
      numberInQuran: ayah.number,
      textArabic: ayah.text,
      textTajweed: tajweedEd?.ayahs?.[idx]?.text || ayah.text,
      translations: {
        bengaliMuhiuddin: bengaliEd?.ayahs?.[idx]?.text || '',
        englishSahih: englishSahihEd?.ayahs?.[idx]?.text || '',
        englishYusufAli: englishYusufAliEd?.ayahs?.[idx]?.text || '',
        arabicTafsirMuyassar: arabicMuyassarEd?.ayahs?.[idx]?.text || '',
      },
      textBengali: bengaliEd?.ayahs?.[idx]?.text || '',
      textEnglish: englishSahihEd?.ayahs?.[idx]?.text || '',
      words,
      audio: {
        alafasy: `https://everyayah.com/data/Alafasy_128kbps/${surahPadded}${ayahPadded}.mp3`,
        sudais: `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/${surahPadded}${ayahPadded}.mp3`,
        minshawi: `https://everyayah.com/data/Minshawy_Murattal_128kbps/${surahPadded}${ayahPadded}.mp3`,
        ghamdi: `https://everyayah.com/data/Ghamadi_40kbps/${surahPadded}${ayahPadded}.mp3`,
        husary: `https://everyayah.com/data/Husary_128kbps/${surahPadded}${ayahPadded}.mp3`,
        abdulbasit: `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/${surahPadded}${ayahPadded}.mp3`,
      },
      juz: ayah.juz,
      page: ayah.page,
      manzil: ayah.manzil,
      ruku: ayah.ruku,
    };
  });

  const payload = {
    surahNumber: surahNum,
    nameArabic: arabicEd?.name || '',
    englishName: arabicEd?.englishName || '',
    numberOfAyahs: arabicEd?.numberOfAyahs || ayahs.length,
    revelationType: arabicEd?.revelationType || '',
    ayahs,
  };

  setBoundedCache(surahMemoryCache, surahNum, payload);
  return jsonResponse(payload);
}

const hadithMemoryCache = new Map<string, any>();

async function handleHadithSection(collectionRaw: string, sectionNum: number): Promise<Response> {
  const collection = collectionRaw.toLowerCase();
  if ((collection !== 'bukhari' && collection !== 'muslim') || isNaN(sectionNum) || sectionNum < 1) {
    return jsonResponse({ error: 'Invalid hadith collection or section' }, 400);
  }

  const cacheKey = `${collection}___${sectionNum}`;
  if (hadithMemoryCache.has(cacheKey)) {
    const cached = hadithMemoryCache.get(cacheKey);
    setBoundedCache(hadithMemoryCache, cacheKey, cached);
    return jsonResponse(cached);
  }

  const [araRes, benRes] = await Promise.all([
    fetchWithTimeout(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${collection}/sections/${sectionNum}.json`, {}, 14000),
    fetchWithTimeout(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ben-${collection}/sections/${sectionNum}.json`, {}, 14000),
  ]);

  if (!araRes.ok) {
    return jsonResponse({ error: `Hadith section not found (${araRes.status})` }, 502);
  }

  const araData = await araRes.json();
  const benData = benRes.ok ? await benRes.json() : { hadiths: [] };

  const benMap = new Map<number, string>();
  (benData.hadiths || []).forEach((h: any) => {
    benMap.set(h.hadithnumber, h.text);
  });

  const pairedHadiths = (araData.hadiths || []).map((h: any) => ({
    hadithNumber: h.hadithnumber,
    arabicNumber: h.arabicnumber,
    arabicText: h.text,
    bengaliText: benMap.get(h.hadithnumber) || '',
    reference: h.reference,
  }));

  const payload = {
    collection,
    section: sectionNum,
    sectionName: araData.metadata?.name || '',
    totalInChapter: pairedHadiths.length,
    hadiths: pairedHadiths,
  };

  setBoundedCache(hadithMemoryCache, cacheKey, payload);
  return jsonResponse(payload);
}

function getCachedOfflineRatingsResponse(): Response {
  try {
    const raw = localStorage.getItem(RATINGS_CACHE_KEY);
    if (raw) {
      const reviews = JSON.parse(raw);
      if (Array.isArray(reviews)) {
        return jsonResponse({ reviews, ok: true, offlineCached: true });
      }
    }
  } catch {
    // ignore
  }
  return jsonResponse({ reviews: [], ok: true, offlineCached: true });
}

const unreachableServerUntil = new Map<string, number>();

interface ApkCachedApiEntry {
  body: string;
  contentType: string;
  ts: number;
}

interface ApkInFlightResult {
  status: number;
  body: string;
  contentType: string;
  ok: boolean;
}

const APK_MEM_CACHE_MAX = 64;
const apkApiMemoryCache = new Map<string, ApkCachedApiEntry>();
const apkInFlightGets = new Map<string, Promise<ApkInFlightResult>>();
const apkBgRevalidating = new Set<string>();

function setApkApiMemoryCache(key: string, entry: ApkCachedApiEntry): void {
  if (apkApiMemoryCache.has(key)) {
    apkApiMemoryCache.delete(key);
  } else if (apkApiMemoryCache.size >= APK_MEM_CACHE_MAX) {
    const oldest = apkApiMemoryCache.keys().next().value;
    if (oldest !== undefined) {
      apkApiMemoryCache.delete(oldest);
    }
  }
  apkApiMemoryCache.set(key, entry);
}

function getApkCachePolicy(pathname: string): { mode: 'cache-first' | 'swr' | 'none'; freshMs: number; staleMs: number } {
  if (
    pathname === '/api/maps/reverse-geocode' ||
    pathname === '/api/maps/timezone' ||
    pathname === '/api/quran/surahs' ||
    pathname === '/api/hadith/collections' ||
    pathname.startsWith('/api/quran/surah/') ||
    pathname.startsWith('/api/hadith/')
  ) {
    return { mode: 'cache-first', freshMs: 24 * 60 * 60 * 1000, staleMs: 7 * 24 * 60 * 60 * 1000 };
  }
  if (pathname === '/api/weather') {
    return { mode: 'swr', freshMs: 5 * 60 * 1000, staleMs: 45 * 60 * 1000 };
  }
  if (pathname === '/api/wallpapers') {
    return { mode: 'swr', freshMs: 15 * 60 * 1000, staleMs: 6 * 60 * 60 * 1000 };
  }
  if (pathname === '/api/ratings') {
    return { mode: 'swr', freshMs: 2 * 60 * 1000, staleMs: 30 * 60 * 1000 };
  }
  return { mode: 'none', freshMs: 0, staleMs: 0 };
}

function normalizeApkApiKey(rawUrl: string): { pathname: string; key: string } {
  try {
    const u = new URL(rawUrl, 'https://appassets.androidplatform.net');
    if (u.pathname === '/api/maps/reverse-geocode' || u.pathname === '/api/maps/timezone') {
      const lat = Number(u.searchParams.get('lat'));
      const lng = Number(u.searchParams.get('lng'));
      const lang = (u.searchParams.get('lang') || 'en').toLowerCase();
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const decimals = u.pathname === '/api/maps/timezone' ? 2 : 3;
        return {
          pathname: u.pathname,
          key: `${u.pathname}:${lat.toFixed(decimals)},${lng.toFixed(decimals)},${lang}`,
        };
      }
    }
    if (u.pathname === '/api/weather') {
      const lat = Number(u.searchParams.get('latitude') || u.searchParams.get('lat'));
      const lon = Number(u.searchParams.get('longitude') || u.searchParams.get('lon'));
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        return {
          pathname: u.pathname,
          key: `${u.pathname}:${lat.toFixed(2)},${lon.toFixed(2)}`,
        };
      }
    }
    return { pathname: u.pathname, key: `${u.pathname}${u.search}` };
  } catch {
    return { pathname: rawUrl.split('?')[0] || rawUrl, key: rawUrl };
  }
}

export function installApkFetchBridge(): void {
  if (!isApkEnvironment()) {
    return;
  }

  const nativeFetch = window.fetch.bind(window);
  let lastApkWarmAt = 0;

  const warmBestServerCandidate = (force = false) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const now = Date.now();
    if (!force && now - lastApkWarmAt < 45_000) return;
    lastApkWarmAt = now;
    const candidates = getOrderedServerCandidates();
    const top = candidates[0];
    if (!top) return;
    fetchWithTimeout(`${top}/api/health`, { method: 'HEAD', cache: 'no-store' }, 2800)
      .then((res) => {
        if (res.ok || res.status === 204) {
          unreachableServerUntil.delete(top);
          persistLastWorkingServerBase(top);
        }
      })
      .catch(() => {
        // Keep warm-up silent; regular requests handle failover cleanly
      });
  };

  window.setTimeout(() => warmBestServerCandidate(true), 200);
  window.addEventListener('online', () => {
    unreachableServerUntil.clear();
    warmBestServerCandidate(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      warmBestServerCandidate(false);
    }
  });

  const executeLiveOrFallback = async (
    rawUrl: string,
    init: RequestInit | undefined,
    cacheKey: string,
    policy: { mode: 'cache-first' | 'swr' | 'none'; freshMs: number; staleMs: number },
    isGet: boolean,
    forceRefresh: boolean
  ): Promise<Response> => {
    // 1. Try ordered live backend server candidates (skip recently unreachable hosts for 60s to avoid multi-second hangs)
    const isLongAiRoute = rawUrl.startsWith('/api/analyze') || rawUrl.startsWith('/api/translate');
    const isHeavyReadRoute =
      rawUrl.startsWith('/api/quran/') ||
      rawUrl.startsWith('/api/hadith/') ||
      rawUrl.startsWith('/api/hafezi-quran/') ||
      rawUrl.includes('/image') ||
      rawUrl.includes('/download');
    const requestTimeoutMs = isLongAiRoute ? 45000 : isHeavyReadRoute ? 11000 : 3500;
    const candidates = getOrderedServerCandidates();
    const nowMs = Date.now();

    for (const targetBase of candidates) {
      const cooldownUntil = unreachableServerUntil.get(targetBase) || 0;
      if (cooldownUntil > nowMs && !isLongAiRoute) {
        continue;
      }
      try {
        const res = await fetchWithTimeout(`${targetBase}${rawUrl}`, init, requestTimeoutMs);
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (
          res.ok &&
          (contentType.includes('application/json') ||
            contentType.startsWith('image/') ||
            contentType.startsWith('audio/') ||
            contentType.includes('application/octet-stream'))
        ) {
          unreachableServerUntil.delete(targetBase);
          persistLastWorkingServerBase(targetBase);
          if (isGet && policy.mode !== 'none' && contentType.includes('application/json')) {
            res
              .clone()
              .text()
              .then((text) => {
                if (text) {
                  setApkApiMemoryCache(cacheKey, { body: text, contentType, ts: Date.now() });
                }
              })
              .catch(() => {});
          }
          return res;
        }
      } catch {
        unreachableServerUntil.set(targetBase, Date.now() + 60_000);
        // try next live server candidate
      }
    }

    // If live server candidates failed and we have a cached response, serve it immediately
    if (isGet && !forceRefresh && policy.mode !== 'none') {
      const stale = apkApiMemoryCache.get(cacheKey);
      if (stale && Date.now() - stale.ts < policy.staleMs * 2) {
        return new Response(stale.body, {
          status: 200,
          headers: { 'Content-Type': stale.contentType || 'application/json' },
        });
      }
    }

    // 2. Direct Wi-Fi / Internet APIs + Embedded Classical Arabic Engine + Local Cache
    if (rawUrl === '/api/wallpapers' || rawUrl.startsWith('/api/wallpapers?')) {
      const { ISLAMIC_WALLPAPERS_FOLDER_ID, ISLAMIC_WALLPAPERS_SEED } = await import(
        '../data/islamicWallpapersSeed'
      );
      const wallpapers = ISLAMIC_WALLPAPERS_SEED.map((entry, idx) => {
        const index = idx + 1;
        return {
          id: entry.id,
          index,
          name: entry.name,
          title: 'Islamic Wallpaper',
          previewUrl: `https://lh3.googleusercontent.com/d/${encodeURIComponent(entry.id)}=w600`,
          fullUrl: `https://lh3.googleusercontent.com/d/${encodeURIComponent(entry.id)}=s0`,
          downloadUrl: `https://drive.google.com/uc?export=download&id=${encodeURIComponent(entry.id)}`,
        };
      });
      return jsonResponse({
        ok: true,
        folderId: ISLAMIC_WALLPAPERS_FOLDER_ID,
        count: wallpapers.length,
        wallpapers,
      });
    }

    if (rawUrl.startsWith('/api/analyze')) {
      const bodyStr = typeof init?.body === 'string' ? init.body : '';
      return handleAnalyzeInApk(bodyStr);
    }

    if (rawUrl.startsWith('/api/translate')) {
      const bodyStr = typeof init?.body === 'string' ? init.body : '';
      return handleTranslateInApk(bodyStr);
    }

    const quranMatch = rawUrl.match(/^\/api\/quran\/surah\/(\d+)/);
    if (quranMatch) {
      return handleQuranSurah(parseInt(quranMatch[1], 10));
    }

    const hadithMatch = rawUrl.match(/^\/api\/hadith\/([a-zA-Z]+)\/(\d+)/);
    if (hadithMatch) {
      return handleHadithSection(hadithMatch[1], parseInt(hadithMatch[2], 10));
    }

    if (rawUrl.startsWith('/api/weather')) {
      return jsonResponse({ error: 'Use client Open-Meteo fallback' }, 503);
    }

    if (rawUrl.startsWith('/api/app-meta')) {
      return jsonResponse({
        ok: true,
        status: 'offline-bundle',
        buildId: 'offline-apk',
        serverTime: Date.now(),
      });
    }

    if (rawUrl.startsWith('/api/ratings')) {
      return getCachedOfflineRatingsResponse();
    }

    if (rawUrl.startsWith('/api/auth/')) {
      return jsonResponse({ ok: true, user: null, history: [] });
    }

    return jsonResponse({ error: 'Offline APK mode: endpoint unavailable' }, 503);
  };

  const apkFetch: typeof window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

    if (!rawUrl.startsWith('/api/')) {
      return nativeFetch(input, init);
    }

    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const isGet = method === 'GET';
    const { pathname, key: cacheKey } = normalizeApkApiKey(rawUrl);

    if (!isGet && pathname.startsWith('/api/ratings')) {
      for (const k of Array.from(apkApiMemoryCache.keys())) {
        if (k.startsWith('/api/ratings')) apkApiMemoryCache.delete(k);
      }
    }

    const policy = isGet ? getApkCachePolicy(pathname) : { mode: 'none' as const, freshMs: 0, staleMs: 0 };
    const forceRefresh = rawUrl.includes('refresh=true');
    const isBinaryLike = pathname.includes('/image') || pathname.includes('/download') || pathname.startsWith('/api/hafezi-quran/');

    // Fast path: instant memory cache + silent SWR background refresh
    if (isGet && !forceRefresh && !isBinaryLike && policy.mode !== 'none') {
      const cached = apkApiMemoryCache.get(cacheKey);
      if (cached) {
        const ageMs = Date.now() - cached.ts;
        if (ageMs < policy.freshMs) {
          return new Response(cached.body, {
            status: 200,
            headers: { 'Content-Type': cached.contentType || 'application/json' },
          });
        }
        if (policy.mode === 'swr' && ageMs < policy.staleMs) {
          if (!apkBgRevalidating.has(cacheKey) && !apkInFlightGets.has(cacheKey)) {
            apkBgRevalidating.add(cacheKey);
            void executeLiveOrFallback(rawUrl, undefined, cacheKey, policy, true, false)
              .catch(() => {})
              .finally(() => {
                apkBgRevalidating.delete(cacheKey);
              });
          }
          return new Response(cached.body, {
            status: 200,
            headers: { 'Content-Type': cached.contentType || 'application/json' },
          });
        }
      }
    }

    // Coalesce duplicate concurrent GET calls so APK never fires redundant requests to live server
    const canDedupe = isGet && !init?.signal && !forceRefresh && !isBinaryLike && policy.mode !== 'none';
    if (canDedupe && apkInFlightGets.has(cacheKey)) {
      try {
        const shared = await apkInFlightGets.get(cacheKey)!;
        return new Response(shared.body, {
          status: shared.status,
          headers: { 'Content-Type': shared.contentType || 'application/json' },
        });
      } catch {
        // fall through
      }
    }

    if (!canDedupe) {
      return executeLiveOrFallback(rawUrl, init, cacheKey, policy, isGet, forceRefresh);
    }

    const sharedPromise = executeLiveOrFallback(rawUrl, init, cacheKey, policy, true, false).then(
      async (res): Promise<ApkInFlightResult> => {
        const ct = res.headers.get('content-type') || 'application/json';
        const body = await res.text();
        return { status: res.status, body, contentType: ct, ok: res.ok };
      }
    );

    apkInFlightGets.set(cacheKey, sharedPromise);
    try {
      const shared = await sharedPromise;
      return new Response(shared.body, {
        status: shared.status,
        headers: { 'Content-Type': shared.contentType || 'application/json' },
      });
    } finally {
      apkInFlightGets.delete(cacheKey);
    }
  };

  try {
    const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (!desc || desc.configurable) {
      Object.defineProperty(window, 'fetch', {
        value: apkFetch,
        configurable: true,
        writable: true,
      });
      return;
    }
    if (desc.writable) {
      window.fetch = apkFetch;
    }
  } catch {
    // Host environment locked window.fetch
  }
}
