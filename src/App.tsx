/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, startTransition, lazy, Suspense } from 'react';
import {
  BookMarked,
  Search,
  Volume2,
  Table,
  RotateCcw,
  Download,
  Check,
  AlertCircle,
  Compass,
  Languages,
  Menu,
  LayoutGrid,
  Layers,
  Cog,
  UserCircle2,
  ChevronLeft,
} from 'lucide-react';
import { FullAnalysisResponse, ExplanationLanguage, TarkibStep, MorphologicalBreakdown, GrammarDepartment } from './types/grammar';
import type { PresetItem } from './data/presetExamples';
import { saveAnalysisToHistory, AnalysisHistoryItem } from './utils/analysisHistory';
import { UploadedBookOpenIcon } from './components/UploadedBookOpenIcon';
import { BottomNavBar } from './components/BottomNavBar';
import { HomeView } from './components/HomeView';
import type { AppFeatureMode } from './components/NavigationDrawer';
import { AppLogo, AppLogoIcon } from './components/AppLogo';
import { AppSplashScreen } from './components/AppSplashScreen';
import { DynamicIdeaIcon } from './components/DynamicIdeaIcon';
import { useAuth } from './contexts/AuthContext';
import type { AppRatingSummary } from './types/rating';
import { recordAppSession } from './utils/appRating';
import { TRANSLATIONS } from './utils/translations';
import { fetchWithTimeout } from './utils/fetchWithTimeout';
import { startLiveSyncMonitor, applyLiveReload } from './utils/liveSync';
import { copyTextToClipboard } from './utils/clipboard';
import { syncNotificationContextFromApp } from './utils/notificationSettings';

const TashkeelKeyboard = lazy(() =>
  import('./components/TashkeelKeyboard').then((m) => ({ default: m.TashkeelKeyboard }))
);
const AnalysisCard = lazy(() =>
  import('./components/AnalysisCard').then((m) => ({ default: m.AnalysisCard }))
);
const InteractiveSentenceBanner = lazy(() =>
  import('./components/InteractiveSentenceBanner').then((m) => ({ default: m.InteractiveSentenceBanner }))
);
const SentenceClausesView = lazy(() =>
  import('./components/SentenceClausesView').then((m) => ({ default: m.SentenceClausesView }))
);
const QuranShanENuzulCard = lazy(() =>
  import('./components/QuranShanENuzulCard').then((m) => ({ default: m.QuranShanENuzulCard }))
);
const SentenceTarkibCard = lazy(() =>
  import('./components/SentenceTarkibCard').then((m) => ({ default: m.SentenceTarkibCard }))
);
const ExplainWhyModal = lazy(() =>
  import('./components/ExplainWhyModal').then((m) => ({ default: m.ExplainWhyModal }))
);
const TasreefModal = lazy(() =>
  import('./components/TasreefModal').then((m) => ({ default: m.TasreefModal }))
);
const ClassicalAbwabModal = lazy(() =>
  import('./components/ClassicalAbwabModal').then((m) => ({ default: m.ClassicalAbwabModal }))
);
const TranslatorView = lazy(() =>
  import('./components/TranslatorView').then((m) => ({ default: m.TranslatorView }))
);
const QuranExplorerView = lazy(() =>
  import('./components/QuranExplorerView').then((m) => ({ default: m.QuranExplorerView }))
);
const HadithLibraryView = lazy(() =>
  import('./components/HadithLibraryView').then((m) => ({ default: m.HadithLibraryView }))
);
const SalatView = lazy(() =>
  import('./components/SalatView').then((m) => ({ default: m.SalatView }))
);
const QiblaCompassView = lazy(() =>
  import('./components/QiblaCompassView').then((m) => ({ default: m.QiblaCompassView }))
);
const WeatherView = lazy(() =>
  import('./components/WeatherView').then((m) => ({ default: m.WeatherView }))
);
const ContactAdviceView = lazy(() =>
  import('./components/ContactAdviceView').then((m) => ({ default: m.ContactAdviceView }))
);
const AsmaUlHusnaView = lazy(() =>
  import('./components/AsmaUlHusnaView').then((m) => ({ default: m.AsmaUlHusnaView }))
);
const IslamicWallpapersView = lazy(() =>
  import('./components/IslamicWallpapersView').then((m) => ({ default: m.IslamicWallpapersView }))
);
const NavigationDrawer = lazy(() =>
  import('./components/NavigationDrawer').then((m) => ({ default: m.NavigationDrawer }))
);
const RateAppModal = lazy(() =>
  import('./components/RateAppModal').then((m) => ({ default: m.RateAppModal }))
);
const AppReviewsModal = lazy(() =>
  import('./components/AppReviewsModal').then((m) => ({ default: m.AppReviewsModal }))
);
const AccountModal = lazy(() =>
  import('./components/AccountModal').then((m) => ({ default: m.AccountModal }))
);
const WidgetPreviewModal = lazy(() =>
  import('./components/WidgetPreviewModal').then((m) => ({ default: m.WidgetPreviewModal }))
);
const NotificationSettingsView = lazy(() =>
  import('./components/NotificationSettingsView').then((m) => ({
    default: m.NotificationSettingsView,
  }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="flex items-center justify-center py-20" aria-busy="true">
    <div className="w-7 h-7 rounded-full border-2 border-[#0F3D34]/25 border-t-[#0F3D34] animate-spin" />
  </div>
);

function normalizeArabic(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u200B-\u200D\uFEFF\u00A0\u200E\u200F]/g, '') // remove zero-width & invisible marks
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // strip tashkeel/harakat/quranic marks
    .replace(/[«»“”"''`()\[\]{}﴿﴾،؛؟.\-–—]/g, ' ') // strip quotes, brackets, and punctuation
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function App() {
  const initialSignInTarget = (() => {
    try {
      const val = new URLSearchParams(window.location.search).get('signin');
      return val === 'account' || val === 'rate' ? val : null;
    } catch {
      return null;
    }
  })();

  const initialDeepLinkTab = ((): AppFeatureMode | null => {
    const allowed: AppFeatureMode[] = [
      'home',
      'grammar',
      'quran',
      'bukhari',
      'muslim',
      'translate',
      'names99',
      'wallpapers',
      'salat',
      'compass',
      'weather',
      'notifications',
      'contact',
    ];
    try {
      const queryTab = new URLSearchParams(window.location.search).get('tab');
      const nativeTab = (window as unknown as { __noorInitialTab?: string }).__noorInitialTab;
      const candidate = (nativeTab || queryTab || '').trim() as AppFeatureMode;
      return allowed.includes(candidate) ? candidate : null;
    } catch {
      return null;
    }
  })();

  const [activeAppMode, setActiveAppMode] = useState<AppFeatureMode>(initialDeepLinkTab || 'home');
  const [showNavigationDrawer, setShowNavigationDrawer] = useState(false);
  // Telegram-style automatic intro splash screen upon opening the app (skipped only when opened via ?signin= or notification deep-link)
  const [showSplashScreen, setShowSplashScreen] = useState<boolean>(
    !initialSignInTarget && !initialDeepLinkTab
  );
  const [inputText, setInputText] = useState('وَأَنْتُمْ تَتْلُونَ الْكِتَابَ');
  const [language, setLanguage] = useState<ExplanationLanguage>(() => {
    try {
      const saved = localStorage.getItem('noor_preferred_lang');
      if (saved === 'en' || saved === 'bn' || saved === 'ar') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FullAnalysisResponse | null>(null);
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
  const [showTashkeelKeyboard, setShowTashkeelKeyboard] = useState(true);
  const [showAbwabModal, setShowAbwabModal] = useState(false);
  const [showTasreefModal, setShowTasreefModal] = useState(false);
  const [explainWhyWord, setExplainWhyWord] = useState<MorphologicalBreakdown | null>(null);
  const [explainWhyTarkibStep, setExplainWhyTarkibStep] = useState<TarkibStep | null>(null);
  const [grammarDepartment, setGrammarDepartment] = useState<GrammarDepartment>('both');
  const [isDeeperMode, setIsDeeperMode] = useState<boolean>(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const {
    user: authUser,
    profile: authProfile,
    ratingsSummary: authRatingsSummary,
    refreshRatings,
    syncPreferredLanguage,
  } = useAuth();
  const [fallbackRatingsSummary, setFallbackRatingsSummary] = useState<AppRatingSummary | null>(null);
  const ratingsSummary = authRatingsSummary || fallbackRatingsSummary;
  const [showRateModal, setShowRateModal] = useState<boolean>(initialSignInTarget === 'rate');
  const [showReviewsModal, setShowReviewsModal] = useState<boolean>(false);
  const [showAccountModal, setShowAccountModal] = useState<boolean>(initialSignInTarget === 'account');
  const [showWidgetModal, setShowWidgetModal] = useState<boolean>(false);
  const [liveUpdateAvailable, setLiveUpdateAvailable] = useState<boolean>(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [externalTranslateRequest, setExternalTranslateRequest] = useState<{ text: string; seq: number } | null>(null);

  const [presetsList, setPresetsList] = useState<PresetItem[]>([]);
  const presetsModRef = useRef<typeof import('./data/presetExamples') | null>(null);
  const languageRef = useRef<ExplanationLanguage>(language);
  languageRef.current = language;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const wordCardsRef = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const scrollPositionsRef = useRef<Partial<Record<AppFeatureMode, number>>>({});
  const forceTopOnNextModeRef = useRef<boolean>(false);
  const analyzeSeqRef = useRef<number>(0);
  const userChangedLangRef = useRef<boolean>(false);
  const appliedCloudLangUidRef = useRef<string | null>(null);

  const loadPresetsModule = useCallback(async () => {
    if (presetsModRef.current) return presetsModRef.current;
    const mod = await import('./data/presetExamples');
    presetsModRef.current = mod;
    setPresetsList(mod.PRESET_EXAMPLES);
    return mod;
  }, []);

  const activeAppModeRef = useRef<AppFeatureMode>(activeAppMode);
  activeAppModeRef.current = activeAppMode;

  const switchAppMode = useCallback((nextMode: AppFeatureMode, options?: { resetScroll?: boolean }) => {
    const currentMode = activeAppModeRef.current;
    const currentScroll =
      window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;

    if (nextMode === currentMode) {
      if (options?.resetScroll) {
        scrollPositionsRef.current[nextMode] = 0;
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
      return;
    }

    // Persist outgoing feature's scroll independently so it never leaks into other features
    scrollPositionsRef.current[currentMode] = currentScroll;
    if (options?.resetScroll) {
      scrollPositionsRef.current[nextMode] = 0;
      forceTopOnNextModeRef.current = true;
    } else {
      forceTopOnNextModeRef.current = false;
    }
    setActiveAppMode(nextMode);
  }, []);

  const handleHomeNavigate = useCallback(
    (mode: AppFeatureMode) => switchAppMode(mode, { resetScroll: true }),
    [switchAppMode]
  );

  const handleBottomNavSelect = useCallback(
    (mode: AppFeatureMode) => switchAppMode(mode),
    [switchAppMode]
  );

  useLayoutEffect(() => {
    const targetY = forceTopOnNextModeRef.current
      ? 0
      : (scrollPositionsRef.current[activeAppMode] ?? 0);
    forceTopOnNextModeRef.current = false;

    window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = targetY;
    document.body.scrollTop = targetY;
  }, [activeAppMode]);

  const t = TRANSLATIONS[language];

  // Record launch count & clean URL query param without blocking splash startup
  useEffect(() => {
    recordAppSession();

    try {
      const url = new URL(window.location.href);
      let modified = false;
      if (url.searchParams.has('signin')) {
        url.searchParams.delete('signin');
        modified = true;
      }
      if (url.searchParams.has('tab')) {
        url.searchParams.delete('tab');
        modified = true;
      }
      if (modified) {
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore
    }
  }, []);

  // Listen for native Android notification tap deep links (noorDeepLink event)
  useEffect(() => {
    const allowed: AppFeatureMode[] = [
      'home',
      'grammar',
      'quran',
      'bukhari',
      'muslim',
      'translate',
      'names99',
      'wallpapers',
      'salat',
      'compass',
      'weather',
      'notifications',
      'contact',
    ];
    const onDeepLink = (e: Event) => {
      const mode = (e as CustomEvent<{ mode?: string }>).detail?.mode as AppFeatureMode | undefined;
      if (mode && allowed.includes(mode)) {
        setShowSplashScreen(false);
        setShowNavigationDrawer(false);
        setActiveAppMode(mode);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    window.addEventListener('noorDeepLink', onDeepLink);
    return () => window.removeEventListener('noorDeepLink', onDeepLink);
  }, []);

  // Sync language, location, and prayer calculation settings to native Android notification store (deferred off startup paint)
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      syncNotificationContextFromApp(languageRef.current);
    }, 900);
    const onSync = () => syncNotificationContextFromApp(languageRef.current);
    window.addEventListener('noor:location-updated', onSync);
    window.addEventListener('noor:prayer-settings-updated', onSync);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener('noor:location-updated', onSync);
      window.removeEventListener('noor:prayer-settings-updated', onSync);
    };
  }, [language]);

  // Gently preload primary tab chunks during idle time after splash (network- and mobile-WebView-aware)
  useEffect(() => {
    if (showSplashScreen) return;
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') {
      return;
    }

    let cancelled = false;
    const isMobileWebView = Boolean((window as Window & { NoorCompass?: unknown }).NoorCompass);
    const isNarrowMobile = window.innerWidth < 768;

    const loaders =
      isMobileWebView || isNarrowMobile
        ? [
            () => import('./components/QuranExplorerView'),
            () => import('./components/SalatView'),
            () => import('./components/QiblaCompassView'),
            () => import('./components/WeatherView'),
          ]
        : [
            () => import('./components/QuranExplorerView'),
            () => import('./components/SalatView'),
            () => import('./components/QiblaCompassView'),
            () => import('./components/WeatherView'),
            () => import('./components/HadithLibraryView'),
            () => import('./components/TranslatorView'),
          ];

    const initialDelay = isMobileWebView ? 2600 : isNarrowMobile ? 2000 : 1200;
    const stepDelay = isMobileWebView ? 850 : isNarrowMobile ? 550 : 320;

    const timers: number[] = [];
    const scheduleNext = (idx: number) => {
      if (cancelled || idx >= loaders.length) return;
      const run = () => {
        if (cancelled) return;
        if (document.visibilityState === 'visible') {
          loaders[idx]().catch(() => {});
        }
        timers.push(window.setTimeout(() => scheduleNext(idx + 1), stepDelay));
      };
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
        .requestIdleCallback;
      if (typeof ric === 'function') {
        ric(run, { timeout: 1800 });
      } else {
        timers.push(window.setTimeout(run, 300));
      }
    };
    timers.push(window.setTimeout(() => scheduleNext(0), initialDelay));
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [showSplashScreen]);

  // Load default preset analysis strictly on demand when opening Grammar Studio (deferred via startTransition so initial paint stays instant)
  useEffect(() => {
    if (activeAppMode !== 'grammar') return;
    let active = true;
    void loadPresetsModule().then((mod) => {
      if (!active) return;
      startTransition(() => {
        setAnalysisResult((prev) => {
          if (prev) return prev;
          const defaultPreset = mod.PRESET_EXAMPLES.find((p) => p.id === 'tatloona-kitab') || mod.PRESET_EXAMPLES[0];
          const initial = defaultPreset ? mod.getPresetAnalysis(defaultPreset, languageRef.current) : null;
          if (initial) {
            setSelectedWordIndex(0);
          }
          return initial || prev;
        });
      });
    });
    return () => {
      active = false;
    };
  }, [activeAppMode, loadPresetsModule]);

  // Restore cloud language preference once per sign-in if user hasn't explicitly switched in this session
  useEffect(() => {
    if (!authProfile?.uid || !authProfile.preferredLanguage) return;
    if (appliedCloudLangUidRef.current === authProfile.uid) return;
    appliedCloudLangUidRef.current = authProfile.uid;
    if (!userChangedLangRef.current && authProfile.preferredLanguage !== language) {
      const cloudLang = authProfile.preferredLanguage;
      setLanguage(cloudLang);
      try {
        localStorage.setItem('noor_preferred_lang', cloudLang);
      } catch {
        // ignore
      }
      if (presetsModRef.current || activeAppMode === 'grammar') {
        void loadPresetsModule().then(({ PRESET_EXAMPLES, getPresetAnalysis }) => {
          const matchedPreset = PRESET_EXAMPLES.find(
            (p) => normalizeArabic(p.text) === normalizeArabic(inputText)
          );
          if (matchedPreset) {
            const cached = getPresetAnalysis(matchedPreset, cloudLang);
            if (cached) {
              setAnalysisResult(cached);
              setSelectedWordIndex(0);
            }
          }
        });
      }
    }
  }, [authProfile?.uid, authProfile?.preferredLanguage, inputText, language, activeAppMode, loadPresetsModule]);

  useEffect(() => {
    if (showNavigationDrawer || showReviewsModal) {
      void refreshRatings();
    }
  }, [showNavigationDrawer, showReviewsModal, refreshRatings]);

  useEffect(() => {
    return startLiveSyncMonitor({
      onUpdateAvailable: () => {
        setLiveUpdateAvailable(true);
      },
      onRatingsSynced: () => {
        void refreshRatings();
      },
    });
  }, [refreshRatings]);

  // Re-display intro splash screen only after extended background absence (> 5 minutes)
  const lastHiddenTimeRef = useRef<number | null>(null);
  const handleSplashFinish = useCallback(() => setShowSplashScreen(false), []);
  const handleSplashOpen = useCallback(() => setShowSplashScreen(true), []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        lastHiddenTimeRef.current = Date.now();
      } else if (document.visibilityState === 'visible') {
        if (lastHiddenTimeRef.current) {
          const elapsed = Date.now() - lastHiddenTimeRef.current;
          if (elapsed >= 300000) {
            setShowSplashScreen(true);
          }
        }
        lastHiddenTimeRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleAnalyze = async (textToAnalyze?: string, langOverride?: ExplanationLanguage) => {
    const text = (textToAnalyze !== undefined ? textToAnalyze : inputText).trim();
    const currentLang = langOverride || language;

    if (!text) {
      setError(
        currentLang === 'bn'
          ? 'অনুগ্রহ করে বিশ্লেষণের জন্য একটি আরবি শব্দ বা বাক্য লিখুন।'
          : currentLang === 'ar'
          ? 'يرجى إدخال كلمة أو جملة عربية للتحليل.'
          : 'Please enter an Arabic word or sentence to analyze.'
      );
      return;
    }

    setError(null);
    const requestSeq = ++analyzeSeqRef.current;

    // Check if it matches any cached preset for instantaneous, reliable response
    const normText = normalizeArabic(text);
    const tokens = text.trim().split(/\s+/).filter(Boolean);
    const isSingleWord = tokens.length <= 1;

    const { PRESET_EXAMPLES, getPresetAnalysis } = await loadPresetsModule();
    if (requestSeq !== analyzeSeqRef.current) return;

    const matchedPreset = PRESET_EXAMPLES.find((p) => {
      const normPresetText = normalizeArabic(p.text);
      if (normPresetText === normText || p.text.trim() === text) return true;

      // Check if user entered a specific single word present in the preset
      const words = [
        ...(p.cachedAnalysis?.words || []),
        ...(p.cachedAnalysisBn?.words || []),
        ...(p.cachedAnalysisEn?.words || []),
      ];
      return words.some(
        (w) =>
          normalizeArabic(w.word) === normText ||
          normalizeArabic(w.cleanWord) === normText ||
          w.word === text ||
          w.cleanWord === text
      );
    });

    if (matchedPreset) {
      const presetData = getPresetAnalysis(matchedPreset, currentLang);
      if (presetData) {
        setLoading(false);
        const wordIdx = presetData.words.findIndex(
          (w) =>
            normalizeArabic(w.word) === normText ||
            normalizeArabic(w.cleanWord) === normText ||
            w.word === text ||
            w.cleanWord === text
        );

        // If user entered only a single word, deliver a single-word Tahqiq analysis
        if (isSingleWord && presetData.words.length > 1 && wordIdx >= 0) {
          const singleWord = presetData.words[wordIdx];
          const singleWordResult: FullAnalysisResponse = {
            input: text,
            diacritizedText: singleWord.word,
            sentenceType: 'مفردة لغوية مستقلة',
            analysisSummary: currentLang === 'bn'
              ? `শব্দ: ${singleWord.word} (বিশুদ্ধ তাহকীক ও রূপতাত্ত্বিক বিশ্লেষণ)`
              : currentLang === 'ar'
              ? `مفردة: ${singleWord.word} (تحقيق صرفي دقيق)`
              : `Word: ${singleWord.word} (Morphological Tahqiq Breakdown)`,
            words: [singleWord],
            tarkib: {
              title: currentLang === 'bn' ? 'তারকীব' : currentLang === 'ar' ? 'تركيب الجملة' : 'Sentence Tarkib',
              finalSentenceType: 'مفردة لغوية مستقلة',
              breakdownSteps: [],
              syntaxArcs: [],
              synthesisText: currentLang === 'bn'
                ? 'এটি একটি একক শব্দ (مفردة)। পূর্ণাঙ্গ তাহকীক উপরে সম্পন্ন হয়েছে। বাক্যিক তারকীবের জন্য পূর্ণ বাক্য লিখুন।'
                : currentLang === 'ar'
                ? 'هذه مفردة لغوية مستقلة، تم تحقيقها الصرفي أعلاه، والتركيب النحوي يختص بالجمل المركبة.'
                : 'This is an independent single lexical word; full morphological Tahqiq is presented above. Enter a phrase or sentence for syntax compounding.',
            },
          };
          setAnalysisResult(singleWordResult);
          setSelectedWordIndex(0);
          setGrammarDepartment('tahqiq');
          saveAnalysisToHistory(singleWordResult);
          return;
        }

        setAnalysisResult(presetData);
        setSelectedWordIndex(wordIdx >= 0 ? wordIdx : 0);
        if (presetData.words.length <= 1) {
          setGrammarDepartment('tahqiq');
        }
        saveAnalysisToHistory(presetData);
        return;
      }
    }

    setLoading(true);

    try {
      let data: any;
      let lastErrMsg = '';

      for (let attempt = 0; attempt < 3; attempt++) {
        if (requestSeq !== analyzeSeqRef.current) return;
        try {
          const response = await fetchWithTimeout(
            '/api/analyze',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text, language: currentLang, isDeeper: isDeeperMode }),
            },
            45000
          );
          if (requestSeq !== analyzeSeqRef.current) return;

          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const jsonBody = await response.json();
            if (response.ok) {
              data = jsonBody;
              break;
            } else {
              lastErrMsg = jsonBody?.error || 'Analysis failed.';
              // If 503 or engine busy, retry once after a short pause
              if (response.status === 503 && attempt < 2) {
                await new Promise((r) => setTimeout(r, 1200));
                continue;
              }
              break;
            }
          } else {
            const rawText = await response.text();
            if ((rawText.includes('Starting Server') || rawText.includes('<!doctype')) && attempt < 2) {
              // Server is rebooting/starting up, wait 1.5s
              await new Promise((r) => setTimeout(r, 1500));
              continue;
            }
            lastErrMsg =
              currentLang === 'bn'
                ? 'সার্ভার সক্রিয় হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
                : 'Server is starting up. Please click Analyze again.';
          }
        } catch (fetchErr: any) {
          lastErrMsg = fetchErr?.message || '';
          if (attempt < 2 && requestSeq === analyzeSeqRef.current) {
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
        }
      }

      if (requestSeq !== analyzeSeqRef.current) return;

      if (!data) {
        throw new Error(
          lastErrMsg ||
            (currentLang === 'bn'
              ? 'বিশ্লেষণে ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
              : 'Analysis failed. Please try again.')
        );
      }

      setAnalysisResult(data);
      setSelectedWordIndex(0);
      if (data?.words?.length <= 1 && grammarDepartment === 'tarkib') {
        setGrammarDepartment('tahqiq');
      }
      saveAnalysisToHistory(data);
    } catch (err: any) {
      if (requestSeq !== analyzeSeqRef.current) return;
      console.error('Analysis error:', err);
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      if (requestSeq === analyzeSeqRef.current) {
        setLoading(false);
      }
    }
  };

  const handleOpenTranslateWithText = useCallback((txt: string) => {
    const clean = (txt || '').trim();
    if (clean) {
      setExternalTranslateRequest({ text: clean, seq: Date.now() });
    }
    switchAppMode('translate', { resetScroll: true });
  }, [switchAppMode]);

  const handleLanguageChange = (newLang: ExplanationLanguage) => {
    userChangedLangRef.current = true;
    setLanguage(newLang);
    try {
      localStorage.setItem('noor_preferred_lang', newLang);
    } catch {
      // ignore
    }
    void syncPreferredLanguage(newLang);
    const text = inputText.trim();
    if (text && (presetsModRef.current || activeAppMode === 'grammar')) {
      void loadPresetsModule().then(({ PRESET_EXAMPLES, getPresetAnalysis }) => {
        const matchedPreset = PRESET_EXAMPLES.find(
          (p) => normalizeArabic(p.text) === normalizeArabic(text)
        );
        if (matchedPreset) {
          const cached = getPresetAnalysis(matchedPreset, newLang);
          if (cached) {
            setAnalysisResult(cached);
            setSelectedWordIndex(0);
            setError(null);
            return;
          }
        }
        if (activeAppMode === 'grammar') {
          void handleAnalyze(text, newLang);
        }
      });
    }
  };

  const handleSelectPreset = async (preset: PresetItem) => {
    setInputText(preset.text);
    const { getPresetAnalysis } = await loadPresetsModule();
    const presetData = getPresetAnalysis(preset, language);
    if (presetData) {
      startTransition(() => {
        setAnalysisResult(presetData);
        setSelectedWordIndex(0);
        setError(null);
        if (presetData.words.length <= 1 && grammarDepartment === 'tarkib') {
          setGrammarDepartment('tahqiq');
        }
      });
      saveAnalysisToHistory(presetData);
    } else {
      void handleAnalyze(preset.text, language);
    }
  };

  const handleSelectHistoryItem = (item: AnalysisHistoryItem) => {
    setInputText(item.inputText);
    setAnalysisResult(item.result);
    setSelectedWordIndex(0);
    setShowNavigationDrawer(false);
    switchAppMode('grammar', { resetScroll: true });
  };

  const handleInsertTashkeel = useCallback((char: string) => {
    if (!inputRef.current) return;
    const textarea = inputRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    setInputText((current) => current.substring(0, start) + char + current.substring(end));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + char.length, start + char.length);
    }, 0);
  }, []);

  const handleClear = useCallback(() => {
    setInputText('');
    inputRef.current?.focus();
  }, []);

  const handleSelectWord = useCallback((index: number) => {
    setSelectedWordIndex(index);
    const cardEl = wordCardsRef.current[index];
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const handleSelectWordCard = useCallback((index: number) => {
    setSelectedWordIndex(index);
  }, []);

  const handleOpenExplainWhyWord = useCallback((w: MorphologicalBreakdown) => {
    setExplainWhyWord(w);
  }, []);

  const handleOpenTarkibExplainWhy = useCallback(
    (
      targetWord: MorphologicalBreakdown | null,
      _arc?: unknown,
      tarkibContext?: {
        token: string;
        roleText: string;
        roleArabic?: string;
        whyRule?: string;
        ruleDetail?: string;
        explainWhy?: any;
        caseType?: any;
      }
    ) => {
      if (targetWord) {
        setExplainWhyWord(targetWord);
      } else if (tarkibContext) {
        setExplainWhyTarkibStep(tarkibContext as TarkibStep);
      }
    },
    []
  );

  const normalizedInputText = useMemo(() => normalizeArabic(inputText), [inputText]);

  const normalizedPresetsList = useMemo(
    () => presetsList.map((preset) => ({ preset, normalized: normalizeArabic(preset.text) })),
    [presetsList]
  );

  const handleTranslateActiveAnalysis = useCallback(() => {
    const txt = analysisResult?.diacritizedText || inputRef.current?.value || '';
    handleOpenTranslateWithText(txt);
  }, [analysisResult?.diacritizedText, handleOpenTranslateWithText]);

  const handleCopyFullAnalysis = () => {
    if (!analysisResult) return;

    let text = `# ${t.appName} - Grammar Analysis\n\n`;
    text += `Text: ${analysisResult.diacritizedText}\n`;
    text += `Type: ${analysisResult.sentenceType}\n`;
    text += `Summary: ${analysisResult.analysisSummary}\n\n`;
    text += `## Word-by-Word Breakdown:\n`;

    analysisResult.words.forEach((w, i) => {
      text += `\n### ${i + 1}. ${w.word} (${w.cleanWord})\n`;
      text += `- ${t.fieldSighah}: ${w.sighah}\n`;
      text += `- ${t.fieldBahath}: ${w.bahath}\n`;
      text += `- ${t.fieldBaab}: ${w.baab}\n`;
      text += `- ${t.fieldMasdar}: ${w.masdar} ${w.masdarType ? `(${w.masdarType})` : ''}\n`;
      text += `- ${t.fieldRoot}: ${w.root} (${w.rootClassification})\n`;
      text += `- ${t.fieldMizan}: ${w.mizanSarfi}\n`;
      if (w.morphophonemicChange) text += `- ${t.fieldMorphophonemics} ${w.morphophonemicChange}\n`;
      text += `- ${t.fieldIrabRole}: ${w.irabRole}\n`;
      text += `- ${t.fieldDetailedIrab}: ${w.irabFull}\n`;
      if (w.subtleNote) text += `- ${t.fieldSubtleNote} ${w.subtleNote}\n`;
    });

    void copyTextToClipboard(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const getModePageTitle = (mode: AppFeatureMode): string => {
    switch (mode) {
      case 'home':
        return language === 'en' ? 'Home' : language === 'ar' ? 'الرئيسية' : 'হোম';
      case 'grammar':
        return language === 'en' ? 'Grammar & Sarf' : language === 'ar' ? 'النحو والصرف' : 'নাহু ও সরফ';
      case 'quran':
        return language === 'en' ? 'Holy Quran' : language === 'ar' ? 'القرآن الكريم' : 'পবিত্র কুরআন';
      case 'bukhari':
        return language === 'en' ? 'Sahih Bukhari' : language === 'ar' ? 'صحيح البخاري' : 'সহীহ বুখারী';
      case 'muslim':
        return language === 'en' ? 'Sahih Muslim' : language === 'ar' ? 'صحيح مسلم' : 'সহীহ মুসলিম';
      case 'translate':
        return language === 'en' ? 'Translation' : language === 'ar' ? 'الترجمة' : 'অনুবাদ';
      case 'names99':
        return language === 'en' ? '99 Names of Allah' : language === 'ar' ? 'أسماء الله الحسنى' : 'আল্লাহর ৯৯টি নাম';
      case 'wallpapers':
        return language === 'en' ? 'Islamic Wallpapers' : language === 'ar' ? 'خلفيات إسلامية' : 'ইসলামিক ওয়ালপেপার';
      case 'salat':
        return language === 'en' ? 'Salat Times' : language === 'ar' ? 'مواقيت الصلاة' : 'সালাত';
      case 'compass':
        return language === 'en' ? 'Qibla Compass' : language === 'ar' ? 'القبلة' : 'কিবলা';
      case 'weather':
        return language === 'en' ? 'Weather' : language === 'ar' ? 'الطقس' : 'আবহাওয়া';
      case 'notifications':
        return language === 'en'
          ? 'Adhan & Quran Alerts'
          : language === 'ar'
          ? 'تنبيهات الأذان والقرآن'
          : 'আযান ও কুরআন অ্যালার্ট';
      case 'contact':
        return language === 'en' ? 'Advice' : language === 'ar' ? 'نصائح' : 'পরামর্শ';
      default:
        return 'Noor';
    }
  };

  useEffect(() => {
    const onMapsQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onMapsQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onMapsQuotaExceeded);
  }, []);

  return (
    <div
      className="min-h-screen bg-[#FCFBF4] text-[#182420] flex flex-col font-arabic"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setMapsQuotaExceeded(false)}
            className="text-amber-800 hover:text-amber-950 font-bold px-1.5 cursor-pointer shrink-0"
            aria-label="Dismiss Google Maps quota notice"
          >
            ✕
          </button>
        </div>
      )}

      {/* Single Serene Clean Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#FCFBF4] border-b border-[#EAE0CA] transform-gpu">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowNavigationDrawer(true)}
              className="p-2 rounded-xl bg-[#FAF3E3] hover:bg-[#F2E7CE] border border-[#E6DAC0] text-[#0F3D34] transition-colors flex items-center justify-center cursor-pointer shrink-0"
              title={language === 'en' ? 'Open Feature Menu' : language === 'ar' ? 'فتح القائمة' : 'সকল ফিচার মেনু খুলুন'}
              aria-label={language === 'en' ? 'Open Feature Menu' : language === 'ar' ? 'فتح القائمة' : 'সকল ফিচার মেনু খুলুন'}
            >
              <Menu className="w-5 h-5" />
            </button>

            {activeAppMode !== 'home' ? (
              <button
                type="button"
                onClick={() => switchAppMode('home', { resetScroll: true })}
                className="flex items-center gap-1 px-2 py-1 rounded-xl hover:bg-[#FAF3E3] text-[#0F3D34] font-semibold text-sm sm:text-base transition-colors cursor-pointer truncate"
                title={language === 'en' ? 'Back to Home' : language === 'ar' ? 'العودة للرئيسية' : 'হোমে ফিরুন'}
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="truncate">{getModePageTitle(activeAppMode)}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <AppLogo language={language} size="xs" onClick={handleSplashOpen} />
                <span className="text-base sm:text-lg font-bold text-[#14241F] whitespace-nowrap">
                  {getModePageTitle('home')}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Language Switcher */}
            <div className="flex items-center bg-[#FAF3E3] p-0.5 rounded-xl border border-[#E6DAC0]">
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-[#0F3D34] text-white shadow-xs'
                    : 'text-[#5B6862] hover:text-[#182420]'
                }`}
                title="Explain in English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('bn')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer font-bengali whitespace-nowrap ${
                  language === 'bn'
                    ? 'bg-[#0F3D34] text-white shadow-xs'
                    : 'text-[#5B6862] hover:text-[#182420]'
                }`}
                title="বাংলায় ব্যাখ্যা"
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('ar')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer font-amiri whitespace-nowrap ${
                  language === 'ar'
                    ? 'bg-[#0F3D34] text-white shadow-xs'
                    : 'text-[#5B6862] hover:text-[#182420]'
                }`}
                title="باللغة العربية"
              >
                عربي
              </button>
            </div>

            {activeAppMode === 'grammar' && analysisResult && (
              <button
                type="button"
                onClick={handleCopyFullAnalysis}
                title={t.exportReport}
                className="p-2 rounded-xl bg-[#FAF3E3] hover:bg-[#F2E7CE] border border-[#E6DAC0] text-[#0F3D34] transition-colors cursor-pointer hidden sm:inline-flex"
              >
                {copiedAll ? <Check className="w-4 h-4 text-emerald-700" /> : <Download className="w-4 h-4" />}
              </button>
            )}

            {/* Account Button */}
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                authUser
                  ? 'bg-[#EAF3EF] hover:bg-[#DFECE6] border-[#C6DDD4] text-[#0F3D34]'
                  : 'bg-[#FAF3E3] hover:bg-[#F2E7CE] border-[#E6DAC0] text-[#182420]'
              }`}
              title={
                authUser
                  ? authProfile?.displayName || authUser.displayName || 'My Account'
                  : language === 'bn'
                  ? 'অ্যাকাউন্ট / লগইন'
                  : language === 'ar'
                  ? 'الحساب / تسجيل الدخول'
                  : 'Account / Sign In'
              }
            >
              {authUser?.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authProfile?.displayName || authUser.displayName || 'User'}
                  className="w-5 h-5 rounded-full object-cover border border-[#0F3D34]/40"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserCircle2 className="w-4 h-4 text-[#0F3D34]" />
              )}
              <span className="hidden md:inline max-w-[90px] truncate">
                {authUser
                  ? (authProfile?.displayName || authUser.displayName || 'Account').split(' ')[0]
                  : language === 'bn'
                  ? 'অ্যাকাউন্ট'
                  : language === 'ar'
                  ? 'الحساب'
                  : 'Account'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-3.5 sm:py-5 space-y-4 sm:space-y-5">
        {liveUpdateAvailable && (
          <div className="rounded-xl bg-[#F5E6BE] border border-[#DFC075] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs shadow-sm">
            <span className="text-[#182420] font-medium">
              {language === 'bn'
                ? 'সার্ভারে নতুন লাইভ আপডেট পাওয়া গেছে।'
                : language === 'ar'
                ? 'يتوفر تحديث مباشر جديد من الخادم.'
                : 'A new live app update is available from the server.'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={applyLiveReload}
                className="px-3 py-1 rounded-lg bg-[#0F3D34] hover:bg-[#175549] text-white font-bold cursor-pointer transition-colors"
              >
                {language === 'bn' ? 'রিফ্রেশ করুন' : language === 'ar' ? 'تحديث' : 'Refresh'}
              </button>
              <button
                type="button"
                onClick={() => setLiveUpdateAvailable(false)}
                className="text-[#5B6862] hover:text-[#182420] px-1.5 py-1 cursor-pointer"
                aria-label="Dismiss update banner"
              >
                ✕
              </button>
            </div>
          </div>
        )}
        {activeAppMode === 'home' ? (
          <HomeView
            language={language}
            isSplashActive={
              showSplashScreen ||
              showNavigationDrawer ||
              showAccountModal ||
              showRateModal ||
              showReviewsModal ||
              showWidgetModal
            }
            onNavigate={handleHomeNavigate}
          />
        ) : activeAppMode === 'quran' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <QuranExplorerView
              language={language}
              onAnalyzeAyah={(txt) => {
                setInputText(txt);
                switchAppMode('grammar', { resetScroll: true });
                void handleAnalyze(txt, language);
              }}
              onTranslateAyah={handleOpenTranslateWithText}
            />
          </Suspense>
        ) : activeAppMode === 'bukhari' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <HadithLibraryView
              key="bukhari"
              language={language}
              initialCollection="bukhari"
              onCollectionChange={(col) => switchAppMode(col)}
              onAnalyzeHadith={(txt) => {
                setInputText(txt);
                switchAppMode('grammar', { resetScroll: true });
                void handleAnalyze(txt, language);
              }}
              onTranslateHadith={handleOpenTranslateWithText}
            />
          </Suspense>
        ) : activeAppMode === 'muslim' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <HadithLibraryView
              key="muslim"
              language={language}
              initialCollection="muslim"
              onCollectionChange={(col) => switchAppMode(col)}
              onAnalyzeHadith={(txt) => {
                setInputText(txt);
                switchAppMode('grammar', { resetScroll: true });
                void handleAnalyze(txt, language);
              }}
              onTranslateHadith={handleOpenTranslateWithText}
            />
          </Suspense>
        ) : activeAppMode === 'translate' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <TranslatorView
              language={language}
              externalRequest={externalTranslateRequest}
              onAnalyzeGrammar={(txt) => {
                setInputText(txt);
                switchAppMode('grammar', { resetScroll: true });
                void handleAnalyze(txt, language);
              }}
            />
          </Suspense>
        ) : activeAppMode === 'salat' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <SalatView
              language={language}
              onNavigateToCompass={() => switchAppMode('compass', { resetScroll: true })}
              onNavigateToNotifications={() => switchAppMode('notifications', { resetScroll: true })}
            />
          </Suspense>
        ) : activeAppMode === 'compass' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <QiblaCompassView language={language} />
          </Suspense>
        ) : activeAppMode === 'weather' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <WeatherView language={language} />
          </Suspense>
        ) : activeAppMode === 'notifications' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <NotificationSettingsView
              language={language}
              onNavigateToSalat={() => switchAppMode('salat', { resetScroll: true })}
              onNavigateToQuran={() => switchAppMode('quran', { resetScroll: true })}
            />
          </Suspense>
        ) : activeAppMode === 'names99' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <AsmaUlHusnaView language={language} />
          </Suspense>
        ) : activeAppMode === 'wallpapers' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <IslamicWallpapersView language={language} />
          </Suspense>
        ) : activeAppMode === 'contact' ? (
          <Suspense fallback={<ViewLoadingFallback />}>
            <ContactAdviceView language={language} />
          </Suspense>
        ) : (
          <>
            {/* Analysis Input Section */}
        <section className="bg-[#FAF3E3] rounded-2xl border border-[#E6DAC0] p-4 sm:p-6 shadow-sm relative space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="arabic-input" className="text-xs sm:text-sm font-semibold text-[#182420] flex items-center gap-1.5">
              <DynamicIdeaIcon className="w-4 h-4 text-[#0F3D34]" />
              <span>{t.inputLabel}</span>
            </label>
            <button
              type="button"
              onClick={() => setShowTashkeelKeyboard(!showTashkeelKeyboard)}
              className="text-xs px-2.5 py-1 rounded-lg bg-[#FCFBF4] border border-[#E6DAC0] text-[#0F3D34] hover:border-[#0F3D34]/40 transition-colors cursor-pointer font-medium"
            >
              {showTashkeelKeyboard ? t.toggleTashkeelHide : t.toggleTashkeelShow}
            </button>
          </div>

          {/* Arabic Input Text Area */}
          <div className="relative">
            <textarea
              id="arabic-input"
              ref={inputRef}
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  handleAnalyze();
                }
              }}
              placeholder={t.inputPlaceholder}
              className="w-full bg-[#FCFBF4] text-[#14241F] placeholder:text-[#8B9690] font-amiri text-2xl sm:text-3xl p-4 sm:p-5 rounded-xl border border-[#DFD2B6] focus:border-[#0F3D34] focus:ring-2 focus:ring-[#0F3D34]/15 outline-none leading-relaxed resize-y transition-colors text-right min-h-[120px]"
              dir="rtl"
            />
          </div>

          {/* Tashkeel Quick Insert Toolbar */}
          {showTashkeelKeyboard && (
            <Suspense fallback={null}>
              <div>
                <TashkeelKeyboard
                  onInsertChar={handleInsertTashkeel}
                  onClear={handleClear}
                />
              </div>
            </Suspense>
          )}

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E6DAC0]">
            <div className="flex items-start gap-2 text-xs text-[#5B6862] leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F3D34] mt-1.5 shrink-0"></span>
              <span>
                {language === 'bn'
                  ? 'সিগাহ, বহস, বাব, মাসদার, তালীল ও ইব্দাল এবং পূর্ণাঙ্গ ই\'রাবসহ বাংলায় বিস্তারিত বিশ্লেষণ প্রদান করে।'
                  : language === 'ar'
                  ? 'يقدم تحليلاً شاملاً للصيغة والبحث والباب والمصدر والإعلال والإبدال والإعراب التفصيلي بالعربية.'
                  : 'Provides complete breakdown of Sighah, Bahath, Baab, Masdar, Morphophonemics, and Detailed I\'rab in English.'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 ml-auto shrink-0">
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2.5 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#DFD2B6] text-[#3B4A44] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                {t.clearBtn}
              </button>
              <button
                type="button"
                onClick={() => handleAnalyze()}
                disabled={loading || !inputText.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs sm:text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{t.analyzingBtn}</span>
                  </>
                ) : (
                  <>
                    <DynamicIdeaIcon className="w-4 h-4" />
                    <span>{t.analyzeBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Instant Exploration Presets Grid */}
        <section className="space-y-3 [contain:layout_style]">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F3D34]">
            <Compass className="w-4 h-4 text-[#0F3D34] shrink-0" />
            <span>{t.presetSectionTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {normalizedPresetsList.map(({ preset, normalized }) => {
              const isSelected = normalizedInputText === normalized;

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void handleSelectPreset(preset)}
                  className={`preset-card-contain group text-left p-3.5 rounded-2xl border transition-colors flex flex-col justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#F2DC9F]/55 border-[#C48B28] shadow-sm'
                      : 'bg-[#FAF3E3] hover:bg-[#F4EBD4] border-[#E6DAC0] hover:border-[#0F3D34]/35'
                  }`}
                >
                  <div className="space-y-2 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-semibold text-[#0F3D34] font-amiri"
                        dir="rtl"
                      >
                        {preset.category}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#0F3D34] shrink-0" />
                      )}
                    </div>

                    <div
                      className="font-amiri text-base sm:text-lg font-bold text-[#14241F] group-hover:text-[#0F3D34] leading-relaxed text-right"
                      dir="rtl"
                    >
                      {preset.title}
                    </div>
                  </div>

                  <p className="text-[11px] sm:text-xs text-[#5B6862] leading-relaxed line-clamp-2 w-full">
                    {preset.subtleHighlight}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-sm block">
                {language === 'bn' ? 'বিশ্লেষণ ব্যর্থ হয়েছে:' : 'Analysis Error:'}
              </span>
              <p className="text-xs leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Scholarly Skeleton with Rotating Cogs */}
        {loading && (
          <div className="rounded-2xl sm:rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-8 sm:p-12 text-center space-y-6 shadow-sm relative overflow-hidden">
            <div className="relative inline-flex items-center justify-center p-7 sm:p-8 rounded-full bg-[#F2DC9F]/50 border-2 border-[#D4A243]/50 shadow-sm">
              <Cog
                className="w-16 h-16 sm:w-20 sm:h-20 text-[#0F3D34] animate-spin"
                style={{ animationDuration: '6s' }}
              />
              <Cog
                className="w-9 h-9 sm:w-11 sm:h-11 text-[#B47D1E] absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 animate-spin"
                style={{ animationDirection: 'reverse', animationDuration: '3.8s' }}
              />
              <Cog
                className="w-6 h-6 sm:w-7 sm:h-7 text-[#0F3D34]/80 absolute -top-1 -left-1 sm:-top-2 sm:-left-2 animate-spin"
                style={{ animationDuration: '2.6s' }}
              />
            </div>

            <div className="space-y-2.5 relative z-10">
              <h3 className={`text-lg sm:text-2xl font-bold text-[#0F3D34] tracking-wide ${language === 'bn' ? 'font-bengali' : ''}`}>
                {language === 'bn'
                  ? 'গভীর ব্যাকরণিক ও রূপতাত্ত্বিক বিশ্লেষণ চলছে...'
                  : language === 'ar'
                  ? 'جاري التحقيق الصرفي والتركيب النحوي الدقيق...'
                  : 'Analyzing root letters, conjugation doors, and subtle morphophonemic layers...'}
              </h3>
              <p className={`text-xs sm:text-sm text-[#5B6862] max-w-lg mx-auto leading-relaxed ${language === 'bn' ? 'font-bengali' : ''}`}>
                {language === 'bn'
                  ? 'শব্দের মূলধাতু (মাদ্দা), সুলাছী মুজাররাদ ও মাযীদের বাব, তালীল ও ইব্দাল এবং পূর্ণাঙ্গ ই\'রাব ও তারকীব তৈরি করা হচ্ছে।'
                  : language === 'ar'
                  ? 'استخراج الجذور الثلاثية، وتبويب الأفعال ضمن الأبواب الصرفية، وبيان علل الإعلال والإبدال، وبناء شجرة التركيب النحوي.'
                  : 'Extracting triconsonantal roots, classifying under the 6 classical doors and Mazid forms, elucidating I\'lal & Ibdal rules, and constructing syntax trees.'}
              </p>
            </div>
          </div>
        )}

        {/* Analysis Results View */}
        {!loading && analysisResult && (
          <Suspense fallback={<ViewLoadingFallback />}>
            <div className="space-y-4">
              <div className="grammar-card-contain">
                <InteractiveSentenceBanner
                  diacritizedText={analysisResult.diacritizedText}
                  sentenceType={analysisResult.sentenceType}
                  summary={analysisResult.analysisSummary}
                  words={analysisResult.words}
                  selectedWordIndex={selectedWordIndex}
                  onSelectWord={handleSelectWord}
                  language={language}
                  onTranslate={handleTranslateActiveAnalysis}
                />
              </div>

              {/* Department Navigation Toolbar & Deeper Mode Toggle */}
              <div className="bg-[#FAF3E3] border border-[#E6DAC0] rounded-2xl p-2.5 sm:p-3 shadow-sm flex flex-col md:flex-row items-center justify-between gap-2.5 [contain:layout_style]">
                <div className="flex items-center gap-1.5 p-1 bg-[#FCFBF4] rounded-xl border border-[#E6DAC0] w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => setGrammarDepartment('tahqiq')}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      grammarDepartment === 'tahqiq'
                        ? 'bg-[#0F3D34] text-white shadow-sm font-bold'
                        : 'text-[#4F5D57] hover:text-[#182420] hover:bg-[#FAF3E3]'
                    }`}
                  >
                    <UploadedBookOpenIcon className="w-4 h-4" />
                    <span>{t.deptTahqiq}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGrammarDepartment('tarkib')}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      grammarDepartment === 'tarkib'
                        ? 'bg-[#0F3D34] text-white shadow-sm font-bold'
                        : 'text-[#4F5D57] hover:text-[#182420] hover:bg-[#FAF3E3]'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>{t.deptTarkib}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGrammarDepartment('both')}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      grammarDepartment === 'both'
                        ? 'bg-[#F2DC9F] text-[#14241F] border border-[#DFC075] shadow-xs font-bold'
                        : 'text-[#4F5D57] hover:text-[#182420] hover:bg-[#FAF3E3]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>{t.deptBoth}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
                  <span className="text-[11px] text-[#5B6862]">
                    {isDeeperMode
                      ? (language === 'bn' ? 'গভীর বিশ্লেষণ সক্রিয় (তালীল, ইব্দাল ও বৃক্ষ)' : 'Deeper Analysis Active')
                      : (language === 'bn' ? 'সহজ ও স্পষ্ট রূপ' : 'Clean & Focused')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsDeeperMode(!isDeeperMode)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      isDeeperMode
                        ? 'bg-[#0F3D34] border-[#0F3D34] text-white shadow-xs'
                        : 'bg-[#FCFBF4] border-[#E6DAC0] text-[#4F5D57] hover:text-[#182420]'
                    }`}
                  >
                    <DynamicIdeaIcon className="w-3.5 h-3.5" />
                    <span>{isDeeperMode ? t.modeDeeper : t.modeSimple}</span>
                  </button>
                </div>
              </div>

              {(analysisResult.isQuranic || analysisResult.shanENuzul || analysisResult.relatedHadiths || analysisResult.quranReference) && (
                <div className="grammar-card-contain">
                  <QuranShanENuzulCard
                    quranReference={analysisResult.quranReference}
                    shanENuzul={analysisResult.shanENuzul}
                    relatedHadiths={analysisResult.relatedHadiths}
                    language={language}
                  />
                </div>
              )}

              {grammarDepartment === 'tarkib' && analysisResult.words.length <= 1 ? (
                <div className="bg-[#FAF3E3] rounded-2xl border border-[#E6DAC0] p-6 sm:p-8 text-center space-y-4 shadow-sm">
                  <div className="w-14 h-14 rounded-2xl bg-[#0F3D34]/10 text-[#0F3D34] flex items-center justify-center mx-auto">
                    <Layers className="w-7 h-7" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-lg font-bold text-[#14241F]">
                      {language === 'bn'
                        ? 'তারকীব বিভাগ — বাক্য ও যৌগিক বাক্যাংশ'
                        : language === 'ar'
                        ? 'قسم التركيب والإعراب للجمل'
                        : 'Tarkib Department — Sentences & Clauses'}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4F5D57] leading-relaxed">
                      {t.singleWordTarkibNotice}
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setGrammarDepartment('tahqiq')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer active:scale-95"
                    >
                      <UploadedBookOpenIcon className="w-4 h-4" />
                      <span>{t.singleWordGoToTahqiq}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGrammarDepartment('both')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#DFD2B6] text-[#182420] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      <span>{t.deptBoth}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {(grammarDepartment === 'tarkib' || grammarDepartment === 'both') && analysisResult.words.length > 1 && (
                    <div className="space-y-6">
                      {analysisResult.tarkib && (
                        <div className="grammar-card-contain">
                          <SentenceTarkibCard
                            tarkib={analysisResult.tarkib}
                            words={analysisResult.words}
                            language={language}
                            onOpenExplainWhy={handleOpenTarkibExplainWhy}
                          />
                        </div>
                      )}

                      {analysisResult.clauses && analysisResult.clauses.length > 0 && (
                        <div className="grammar-card-contain">
                          <SentenceClausesView clauses={analysisResult.clauses} language={language} />
                        </div>
                      )}
                    </div>
                  )}

                  {(grammarDepartment === 'tahqiq' || grammarDepartment === 'both') && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-3">
                        <div className="flex items-center gap-2">
                          <UploadedBookOpenIcon className="w-5 h-5" />
                          <h3 className="font-bold text-base sm:text-lg text-[#14241F]">
                            {analysisResult.words.length <= 1
                              ? (language === 'bn' ? 'একক শব্দের বিশুদ্ধ তাহকীক (علم الصرف)' : language === 'ar' ? 'التحقيق الصرفي للمفردة' : 'Word Morphological Tahqiq')
                              : t.wordBreakdownTitle(analysisResult.words.length)}
                          </h3>
                        </div>
                        <span className="text-xs text-[#5B6862]">
                          {analysisResult.words.length <= 1
                            ? (language === 'bn' ? 'সিগাহ, বহস, বাব, মাসদার, মাদ্দা, ওযন ও জিনস' : 'Form, Aspect, Door, Verbal Noun, Root, and Mizan')
                            : t.wordBreakdownSubtitle}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5">
                        {analysisResult.words.map((word, idx) => (
                          <div
                            key={idx}
                            className="grammar-card-contain"
                            ref={(el) => {
                              wordCardsRef.current[idx] = el;
                            }}
                          >
                            <AnalysisCard
                              wordData={word}
                              index={idx}
                              isSelected={selectedWordIndex === idx}
                              onSelect={handleSelectWordCard}
                              language={language}
                              onOpenExplainWhy={handleOpenExplainWhyWord}
                              isDeeperMode={isDeeperMode}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </Suspense>
        )}
          </>
        )}
      </main>

      {/* Classical Abwab Encyclopedia & Glossary Modal */}
      {showAbwabModal && (
        <Suspense fallback={null}>
          <ClassicalAbwabModal
            isOpen={showAbwabModal}
            onClose={() => setShowAbwabModal(false)}
            language={language}
          />
        </Suspense>
      )}

      {/* Signature Explain Why (কেন?) Student Learning Modal */}
      {Boolean(explainWhyWord || explainWhyTarkibStep) && (
        <Suspense fallback={null}>
          <ExplainWhyModal
            isOpen={Boolean(explainWhyWord || explainWhyTarkibStep)}
            onClose={() => {
              setExplainWhyWord(null);
              setExplainWhyTarkibStep(null);
            }}
            word={explainWhyWord || undefined}
            tarkibStep={explainWhyTarkibStep || undefined}
            language={language}
          />
        </Suspense>
      )}

      {/* Navigation & Features Hamburger Drawer */}
      {showNavigationDrawer && (
        <Suspense fallback={null}>
          <NavigationDrawer
            isOpen={showNavigationDrawer}
            onClose={() => setShowNavigationDrawer(false)}
            activeMode={activeAppMode}
            onSelectFeature={(mode) => switchAppMode(mode)}
            language={language}
            onLanguageChange={handleLanguageChange}
            onOpenAbwabModal={() => setShowAbwabModal(true)}
            onOpenTasreefModal={() => setShowTasreefModal(true)}
            hasTasreef={Boolean(analysisResult?.sarfConjugationTable)}
            onSelectHistoryItem={handleSelectHistoryItem}
            onOpenIntroModal={handleSplashOpen}
            ratingsSummary={ratingsSummary}
            onOpenReviewsModal={() => setShowReviewsModal(true)}
            onOpenAccountModal={() => setShowAccountModal(true)}
            onOpenWidgetModal={() => setShowWidgetModal(true)}
          />
        </Suspense>
      )}

      {/* Tasreef Saghir Paradigm Modal */}
      {showTasreefModal && analysisResult?.sarfConjugationTable && (
        <Suspense fallback={null}>
          <TasreefModal
            isOpen={showTasreefModal}
            onClose={() => setShowTasreefModal(false)}
            rootWord={analysisResult.diacritizedText}
            conjugations={analysisResult.sarfConjugationTable}
          />
        </Suspense>
      )}

      {/* Telegram-style Automatic App Intro Splash Screen with Official Logo */}
      <AppSplashScreen
        isOpen={showSplashScreen}
        onFinish={handleSplashFinish}
        language={language}
      />

      {/* Interactive App Rating Dialog (Verified Account Single Rating Lock) */}
      {showRateModal && (
        <Suspense fallback={null}>
          <RateAppModal
            isOpen={showRateModal}
            onClose={() => setShowRateModal(false)}
            onRatingSubmitted={(updatedSummary) => setFallbackRatingsSummary(updatedSummary)}
            language={language}
          />
        </Suspense>
      )}

      {/* Community Reviews Modal ("see who is saying what and how much rating who gives") */}
      {showReviewsModal && (
        <Suspense fallback={null}>
          <AppReviewsModal
            isOpen={showReviewsModal}
            onClose={() => setShowReviewsModal(false)}
            onOpenRateModal={() => setShowRateModal(true)}
            summary={ratingsSummary}
            language={language}
          />
        </Suspense>
      )}

      {/* User Account, Cloud Sync & Study Notebook Modal */}
      {showAccountModal && (
        <Suspense fallback={null}>
          <AccountModal
            isOpen={showAccountModal}
            onClose={() => setShowAccountModal(false)}
            language={language}
            onOpenRateModal={() => setShowRateModal(true)}
            onOpenQuran={() => switchAppMode('quran', { resetScroll: true })}
            onSelectHistoryItem={handleSelectHistoryItem}
          />
        </Suspense>
      )}

      {/* Mobile Home Screen Widget Preview & Deploy Modal */}
      {showWidgetModal && (
        <Suspense fallback={null}>
          <WidgetPreviewModal
            isOpen={showWidgetModal}
            onClose={() => setShowWidgetModal(false)}
            language={language}
          />
        </Suspense>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-[#EAE0CA] bg-[#FAF3E3] py-6 mb-16 text-center text-xs text-[#5B6862]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AppLogoIcon size="sm" />
            <span>{t.footerTagline}</span>
          </div>
          <div className="flex flex-col items-center sm:items-end space-y-1.5 text-xs text-[#4F5D57]">
            <span className="font-semibold text-[#182420] w-full text-center sm:text-right">
              {language === 'bn' ? 'যোগাযোগ:' : language === 'ar' ? 'تواصل معنا:' : 'Contact us:'}
            </span>
            <div className="flex flex-col items-start gap-1 text-[11px] text-[#4F5D57] max-w-sm">
              <div className="flex items-start gap-1.5">
                <span className="text-[#0F3D34] font-bold select-none leading-none mt-0.5">•</span>
                <a
                  href="mailto:rafi786113@gmail.com"
                  className="hover:text-[#0F3D34] transition-colors text-[#0F3D34] font-mono font-medium"
                >
                  rafi786113@gmail.com
                </a>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="text-[#0F3D34] font-bold select-none leading-none mt-0.5">•</span>
                <span>
                  {language === 'bn'
                    ? 'অবস্থান: খুলনা, বাংলাদেশ।'
                    : language === 'ar'
                    ? 'الموقع: خولنا، بنغلاديش.'
                    : 'Location: Khulna, bangladesh.'}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-left">
                <span className="text-[#0F3D34] font-bold select-none leading-none mt-0.5">•</span>
                <span className="leading-snug">
                  {language === 'bn'
                    ? 'এই অ্যাপটি বাংলাদেশের সকল জ্ঞানপিপাসুদের জন্য। আশা করি সবার উপকারে আসবে।'
                    : language === 'ar'
                    ? 'هذا التطبيق لجميع طالبي العلم في بنغلاديش. نرجو أن تجدوا فيه النفع والفائدة.'
                    : "The app is for all knowledge seeker of Bangladesh. Hope y'all find this useful."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Serene Bottom Navigation Bar */}
      <BottomNavBar
        activeMode={activeAppMode}
        onSelectFeature={handleBottomNavSelect}
        language={language}
      />
    </div>
  );
}
