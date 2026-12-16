/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef, useCallback, lazy, Suspense } from 'react';
import {
  Search,
  ArrowLeft,
  Volume2,
  Copy,
  Check,
  Languages,
  Bookmark,
  Play,
  RotateCcw,
  Palette,
  Layers,
  ChevronRight,
  BookMarked,
  BookOpen,
  HelpCircle,
  Clock,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { QURAN_SURAHS } from '../data/quranSurahList';
import { speakArabic } from '../utils/speech';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { DynamicThoughtRocketIcon } from './DynamicThoughtRocketIcon';
import { ExplanationLanguage } from '../types/grammar';
import { TajweedAyahRenderer, TajweedRule } from '../utils/tajweed';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  getQuranBookmarks,
  addQuranBookmark,
  removeQuranBookmark,
  isAyahBookmarked,
  getLastReadPosition,
  saveLastReadPosition,
  QuranBookmark,
  LastReadPosition,
} from '../utils/quranBookmarks';
import { QuranAudioPlayer } from './QuranAudioPlayer';
import { QuranWordByWordModal, QuranWordEntry } from './QuranWordByWordModal';
import { QuranTajweedLegendModal } from './QuranTajweedLegendModal';
import { QuranBookmarksModal } from './QuranBookmarksModal';

const HafeziQuranReader = lazy(() =>
  import('./HafeziQuranReader').then((m) => ({ default: m.HafeziQuranReader }))
);

interface QuranExplorerViewProps {
  language?: ExplanationLanguage;
  onAnalyzeAyah?: (text: string) => void;
  onTranslateAyah?: (text: string) => void;
}

export interface AyahData {
  numberInSurah: number;
  numberInQuran: number;
  textArabic: string;
  textTajweed?: string;
  textBengali: string;
  textEnglish: string;
  translations?: {
    bengaliMuhiuddin?: string;
    englishSahih?: string;
    englishYusufAli?: string;
    arabicTafsirMuyassar?: string;
  };
  words?: QuranWordEntry[];
  audio?: {
    alafasy: string;
    sudais: string;
    minshawi: string;
    ghamdi: string;
    husary: string;
    abdulbasit: string;
  };
  juz: number;
  page: number;
  manzil?: number;
  ruku?: number;
}

interface LoadedSurah {
  surahNumber: number;
  nameArabic: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
  ayahs: AyahData[];
}

interface QuranAyahCardProps {
  ayah: AyahData;
  isEn: boolean;
  isAr: boolean;
  isBn: boolean;
  arabicFontSizeClass: string;
  isTajweedActive: boolean;
  isInlineWordByWord: boolean;
  showBengaliMuhiuddin: boolean;
  showEnglishSahih: boolean;
  showEnglishYusufAli: boolean;
  showTafsirMuyassar: boolean;
  bookmarked: boolean;
  isCurrentlyPlaying: boolean;
  isCopied: boolean;
  hasAnalyze: boolean;
  hasTranslate: boolean;
  onPlayAudio: (ayahNum: number) => void;
  onToggleBookmark: (ayah: AyahData) => void;
  onOpenWordByWord: (ayah: AyahData) => void;
  onCopyAyah: (ayah: AyahData) => void;
  onAnalyzeAyah: (text: string) => void;
  onTranslateAyah: (text: string) => void;
  onTajweedRuleClick: (rule: TajweedRule) => void;
}

const QuranAyahCard: React.FC<QuranAyahCardProps> = React.memo(({
  ayah,
  isEn,
  isAr,
  isBn,
  arabicFontSizeClass,
  isTajweedActive,
  isInlineWordByWord,
  showBengaliMuhiuddin,
  showEnglishSahih,
  showEnglishYusufAli,
  showTafsirMuyassar,
  bookmarked,
  isCurrentlyPlaying,
  isCopied,
  hasAnalyze,
  hasTranslate,
  onPlayAudio,
  onToggleBookmark,
  onOpenWordByWord,
  onCopyAyah,
  onAnalyzeAyah,
  onTranslateAyah,
  onTajweedRuleClick,
}) => {
  return (
    <div
      id={`ayah-${ayah.numberInSurah}`}
      className={`ayah-card-contain p-5 sm:p-6 rounded-2xl border transition-colors space-y-4 relative group shadow-sm ${
        isCurrentlyPlaying
          ? 'border-[#C99B3B] ring-2 ring-[#C99B3B]/35 bg-[#FFFDF8] shadow-lg'
          : 'bg-[#FAF3E3] border-[#E6DAC0] hover:border-[#C99B3B]/60'
      }`}
    >
      {/* Top Meta & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-3">
        <div className="flex items-center gap-2">
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs transition-colors ${
              isCurrentlyPlaying
                ? 'bg-[#B47D1E] text-white shadow'
                : 'bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34]'
            }`}
          >
            {ayah.numberInSurah}
          </span>
          <span className="text-xs text-[#6B7872] font-mono">
            {isEn
              ? `Juz ${ayah.juz} • Page ${ayah.page}`
              : isAr
              ? `الجزء ${ayah.juz} • الصفحة ${ayah.page}`
              : `পারা ${ayah.juz} • পৃষ্ঠা ${ayah.page}`}
          </span>

          {isCurrentlyPlaying && (
            <span className="px-2 py-0.5 rounded-full bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F] text-[10px] font-bold animate-pulse">
              {isBn ? 'প্লে হচ্ছে' : isAr ? 'قيد التلاوة' : 'Playing'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Audio recitation button */}
          <button
            type="button"
            onClick={() => onPlayAudio(ayah.numberInSurah)}
            title={isEn ? 'Recite Ayah' : isAr ? 'استمع للتلاوة' : 'তেলাওয়াত শুনুন'}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isCurrentlyPlaying
                ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                : 'bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#2C3A34]'
            }`}
          >
            <Volume2
              className={`w-4 h-4 ${
                isCurrentlyPlaying ? 'animate-bounce text-white' : ''
              }`}
            />
          </button>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={() => onToggleBookmark(ayah)}
            title={bookmarked ? 'বুকমার্ক সরান' : 'বুকমার্ক করুন'}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              bookmarked
                ? 'bg-[#FDF3DC] text-[#B47D1E] border border-[#DFC075]'
                : 'bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#5B6862] hover:text-[#14241F]'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${
                bookmarked ? 'fill-[#B47D1E] text-[#B47D1E]' : ''
              }`}
            />
          </button>

          {/* Word-by-Word Modal Button */}
          <button
            type="button"
            onClick={() => onOpenWordByWord(ayah)}
            title={isEn ? 'Word-by-word Breakdown' : isAr ? 'معاني الكلمات' : 'প্রতি শব্দের অর্থ'}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#14241F] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#B47D1E]" />
            <span className="hidden sm:inline">
              {isBn ? 'শব্দার্থ' : isAr ? 'مفردات' : 'Words'}
            </span>
          </button>

          {/* Copy button */}
          <button
            type="button"
            onClick={() => onCopyAyah(ayah)}
            title={isEn ? 'Copy Ayah' : isAr ? 'نسخ الآية' : 'আয়াত কপি করুন'}
            className="p-2 rounded-lg bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#2C3A34] transition-colors cursor-pointer"
          >
            {isCopied ? (
              <Check className="w-4 h-4 text-[#0F3D34]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          {/* 1-Click Grammar & Shan-e-Nuzul Analysis */}
          {hasAnalyze && (
            <button
              type="button"
              onClick={() => onAnalyzeAyah(ayah.textArabic)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#FDF3DC] hover:bg-[#F7E5B4] text-[#8C5D0F] border border-[#DFC075] text-xs font-semibold transition-colors cursor-pointer"
            >
              <DynamicIdeaIcon className="w-3.5 h-3.5" animated={false} glow={false} />
              <span className="hidden sm:inline">
                {isEn ? 'Analysis' : isAr ? 'تحليل وإعراب' : 'নাহু-সরফ ও তাহক্বীক'}
              </span>
            </button>
          )}

          {/* 1-Click Translation Studio */}
          {hasTranslate && (
            <button
              type="button"
              onClick={() => onTranslateAyah(ayah.textArabic)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0F3D34]/10 hover:bg-[#0F3D34]/15 text-[#0F3D34] border border-[#0F3D34]/25 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span className="hidden md:inline">
                {isEn ? 'Translate' : isAr ? 'ترجمة' : 'অনুবাদ'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Arabic Text (smoothly selectable without select-none boundary stalls) */}
      <div className="py-2.5 text-right">
        <p className={`font-quran text-[#14241F] select-text ${arabicFontSizeClass}`} dir="rtl">
          <TajweedAyahRenderer
            tajweedText={ayah.textTajweed || ayah.textArabic}
            plainText={ayah.textArabic}
            isTajweedActive={isTajweedActive}
            onRuleClick={onTajweedRuleClick}
          />
          <span className="mx-1.5 text-[#0F3D34]/80 font-quran font-normal">
            {` ﴿${ayah.numberInSurah}﴾`}
          </span>
        </p>
      </div>

      {/* Optional Inline Word-by-Word Cards */}
      {isInlineWordByWord && ayah.words && ayah.words.length > 0 && (
        <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#5B6862] font-mono">
            <span>{isBn ? 'প্রতিটি শব্দের বিশ্লেষণ' : 'Word-by-word Breakdown'}</span>
            <button
              type="button"
              onClick={() => onOpenWordByWord(ayah)}
              className="text-[#0F3D34] hover:text-[#165347] font-semibold underline cursor-pointer"
            >
              {isBn ? 'বড় ভিউতে দেখুন →' : 'Expanded View →'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 justify-end" dir="rtl">
            {ayah.words
              .filter((w) => !w.isEndChar && w.textArabic.trim().length > 0)
              .map((word, wIdx) => (
                <div
                  key={wIdx}
                  onClick={() => {
                    if (hasAnalyze) onAnalyzeAyah(word.textArabic);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#0F3D34]/40 transition-colors text-center cursor-pointer group/w min-w-[72px]"
                >
                  <span className="block font-quran text-lg text-[#14241F] group-hover/w:text-[#0F3D34]">
                    {word.textArabic}
                  </span>
                  <span
                    className="block text-[11px] text-[#5B6862] group-hover/w:text-[#14241F] mt-0.5 line-clamp-1"
                    dir="ltr"
                  >
                    {isBn
                      ? word.translationBn || word.translationEn
                      : word.translationEn || word.translationBn}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Translations Section */}
      <div className="space-y-2 pt-2 border-t border-[#E6DAC0]">
        {showBengaliMuhiuddin && (
          <div className="p-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] font-bengali">
            <span className="inline-block text-[10px] font-bold text-[#0F3D34] uppercase tracking-wider mb-1">
              বাংলা (মুহিউদ্দীন খান):
            </span>
            <p className="text-[#2C3A34] text-sm sm:text-base leading-relaxed select-text">
              {ayah.translations?.bengaliMuhiuddin || ayah.textBengali}
            </p>
          </div>
        )}

        {showEnglishSahih && (
          <div className="p-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className="inline-block text-[10px] font-bold text-[#0F3D34] uppercase tracking-wider mb-1">
              English (Sahih International):
            </span>
            <p className="text-[#2C3A34] text-sm sm:text-base leading-relaxed select-text">
              {ayah.translations?.englishSahih || ayah.textEnglish}
            </p>
          </div>
        )}

        {showEnglishYusufAli && ayah.translations?.englishYusufAli && (
          <div className="p-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className="inline-block text-[10px] font-bold text-[#8C5D0F] uppercase tracking-wider mb-1">
              English (Yusuf Ali):
            </span>
            <p className="text-[#2C3A34] text-sm sm:text-base leading-relaxed italic select-text">
              {ayah.translations.englishYusufAli}
            </p>
          </div>
        )}

        {showTafsirMuyassar && ayah.translations?.arabicTafsirMuyassar && (
          <div className="p-3 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-right" dir="rtl">
            <span className="inline-block text-xs font-bold text-[#8C5D0F] mb-1 font-quran">
              التفسير الميسر:
            </span>
            <p className="font-quran text-[#14241F] text-base sm:text-lg leading-relaxed select-text">
              {ayah.translations.arabicTafsirMuyassar}
            </p>
          </div>
        )}
      </div>
    </div>
  );
});

QuranAyahCard.displayName = 'QuranAyahCard';

export const QuranExplorerView: React.FC<QuranExplorerViewProps> = ({
  language = 'bn',
  onAnalyzeAyah,
  onTranslateAyah,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const [quranReadingStyle, setQuranReadingStyle] = useState<'standard' | 'hafezi'>('standard');
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(null);
  const [targetScrollAyah, setTargetScrollAyah] = useState<number | null>(null);
  const targetScrollAyahRef = useRef<number | null>(null);
  targetScrollAyahRef.current = targetScrollAyah;
  const [visibleAyahCount, setVisibleAyahCount] = useState<number>(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [surahData, setSurahData] = useState<LoadedSurah | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [errorSurah, setErrorSurah] = useState<string | null>(null);

  // Fullscreen Mode State
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Reader Display Settings
  const [showReadingOptions, setShowReadingOptions] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xl'>('large');
  const [isTajweedActive, setIsTajweedActive] = useState<boolean>(true);
  const [isInlineWordByWord, setIsInlineWordByWord] = useState<boolean>(false);

  // Multi-Translation Toggles
  const [showBengaliMuhiuddin, setShowBengaliMuhiuddin] = useState<boolean>(language === 'bn');
  const [showEnglishSahih, setShowEnglishSahih] = useState<boolean>(language === 'en' || language === 'ar');
  const [showEnglishYusufAli, setShowEnglishYusufAli] = useState<boolean>(false);
  const [showTafsirMuyassar, setShowTafsirMuyassar] = useState<boolean>(false);

  // Audio Playback State
  const [activeAudioAyahNumber, setActiveAudioAyahNumber] = useState<number | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [autoScrollAudio, setAutoScrollAudio] = useState<boolean>(true);
  const [showAudioPlayer, setShowAudioPlayer] = useState<boolean>(false);

  // Bookmark & Last Read State
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [lastRead, setLastRead] = useState<LastReadPosition | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals State
  const [showBookmarksModal, setShowBookmarksModal] = useState<boolean>(false);
  const [showTajweedModal, setShowTajweedModal] = useState<boolean>(false);
  const [selectedTajweedRule, setSelectedTajweedRule] = useState<TajweedRule | null>(null);
  const [wordByWordModalAyah, setWordByWordModalAyah] = useState<AyahData | null>(null);

  const [copiedAyahIndex, setCopiedAyahIndex] = useState<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const selectedSurahNumberRef = useRef<number | null>(selectedSurahNumber);
  selectedSurahNumberRef.current = selectedSurahNumber;
  const onAnalyzeAyahRef = useRef(onAnalyzeAyah);
  onAnalyzeAyahRef.current = onAnalyzeAyah;
  const onTranslateAyahRef = useRef(onTranslateAyah);
  onTranslateAyahRef.current = onTranslateAyah;

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load bookmarks & last read from local storage on mount and subscribe to cloud sync updates
  useEffect(() => {
    const syncLocal = () => {
      setBookmarks(getQuranBookmarks());
      setLastRead(getLastReadPosition());
    };
    syncLocal();
    window.addEventListener('noor_bookmarks_updated', syncLocal);
    return () => window.removeEventListener('noor_bookmarks_updated', syncLocal);
  }, []);

  // Sync translation defaults when UI language changes
  useEffect(() => {
    if (language === 'en') {
      setShowEnglishSahih(true);
      setShowBengaliMuhiuddin(false);
    } else if (language === 'bn') {
      setShowBengaliMuhiuddin(true);
      setShowEnglishSahih(false);
    } else if (language === 'ar') {
      setShowTafsirMuyassar(true);
      setShowEnglishSahih(false);
      setShowBengaliMuhiuddin(false);
    }
  }, [language]);

  // Handle Fullscreen Toggle
  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
      return next;
    });
  };

  // Keyboard and native fullscreen change listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isFullscreen]);

  // Show auto-dismissing toast feedback
  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  // Filtered Surahs for directory
  const filteredSurahs = useMemo(() => {
    return QURAN_SURAHS.filter((surah) => {
      const matchFilter =
        filterType === 'all' ||
        (filterType === 'Meccan' && (surah.revelationType === 'মাক্কী' || surah.revelationTypeEn === 'Meccan')) ||
        (filterType === 'Medinan' && (surah.revelationType === 'মাদানীয়' || surah.revelationTypeEn === 'Medinan'));

      if (!searchQuery.trim()) return matchFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchName =
        surah.nameBangla.toLowerCase().includes(q) ||
        surah.meaningBangla.toLowerCase().includes(q) ||
        surah.nameArabic.includes(q) ||
        surah.nameArabicFull.includes(q) ||
        surah.englishName.toLowerCase().includes(q) ||
        surah.englishNameTranslation.toLowerCase().includes(q) ||
        surah.number.toString() === q;

      return matchFilter && matchName;
    });
  }, [searchQuery, filterType]);

  const selectedMeta = useMemo(() => {
    if (!selectedSurahNumber) return null;
    return QURAN_SURAHS.find((s) => s.number === selectedSurahNumber) || null;
  }, [selectedSurahNumber]);

  // Fetch Surah details when selectedSurahNumber changes
  useEffect(() => {
    if (!selectedSurahNumber) {
      setSurahData(null);
      setActiveAudioAyahNumber(null);
      return;
    }

    const controller = new AbortController();
    let isCancelled = false;
    setLoadingSurah(true);
    setErrorSurah(null);
    setActiveAudioAyahNumber((prev) => {
      if (targetScrollAyahRef.current) return prev;
      return null;
    });
    const jumpTarget = targetScrollAyahRef.current;
    setVisibleAyahCount(jumpTarget ? Math.max(25, jumpTarget + 10) : 25);

    fetchWithTimeout(`/api/quran/surah/${selectedSurahNumber}`, { signal: controller.signal }, 20000)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Surah');
        return res.json();
      })
      .then((data: LoadedSurah) => {
        if (!isCancelled) {
          setSurahData(data);
          setLoadingSurah(false);

          // Update last read position to Ayah 1 of this Surah (or target scroll)
          const targetAyah = targetScrollAyahRef.current || 1;
          const meta = QURAN_SURAHS.find((s) => s.number === selectedSurahNumber);
          if (meta) {
            const newPos: LastReadPosition = {
              surahNumber: selectedSurahNumber,
              ayahNumber: targetAyah,
              surahNameArabic: meta.nameArabic,
              surahNameBangla: meta.nameBangla,
              surahNameEnglish: meta.englishName,
              timestamp: Date.now(),
            };
            saveLastReadPosition(newPos);
            setLastRead(newPos);
          }
        }
      })
      .catch((err) => {
        if (!isCancelled && err?.name !== 'AbortError') {
          console.error('Surah fetch error:', err);
          setErrorSurah(
            isEn
              ? 'Failed to load Surah. Please try again.'
              : isAr
              ? 'تعذر تحميل السورة الكريمة، يرجى إعادة المحاولة.'
              : 'সূরা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
          );
          setLoadingSurah(false);
        } else if (!isCancelled && err?.name === 'AbortError') {
          setErrorSurah(
            isEn
              ? 'Connection timed out while loading Surah. Please try again.'
              : isAr
              ? 'انتهت مهلة الاتصال أثناء تحميل السورة.'
              : 'সূরা লোড করতে বেশি সময় নিচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          );
          setLoadingSurah(false);
        }
      });

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [selectedSurahNumber, isEn, isAr]);

  // Ensure target ayah is rendered and scroll to it smoothly
  useEffect(() => {
    if (surahData && targetScrollAyah) {
      if (targetScrollAyah > visibleAyahCount) {
        setVisibleAyahCount(targetScrollAyah + 15);
      }
      const t = setTimeout(() => {
        const el = document.getElementById(`ayah-${targetScrollAyah}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setTargetScrollAyah(null);
      }, 280);
      return () => clearTimeout(t);
    }
  }, [surahData, targetScrollAyah, visibleAyahCount]);

  // Auto-scroll when active audio ayah changes
  useEffect(() => {
    if (autoScrollAudio && activeAudioAyahNumber && surahData) {
      const el = document.getElementById(`ayah-${activeAudioAyahNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeAudioAyahNumber, autoScrollAudio, surahData]);

  const selectedMetaRef = useRef(selectedMeta);
  selectedMetaRef.current = selectedMeta;

  // O(1) lookup set for bookmarked ayahs in the currently viewed Surah
  const bookmarkedAyahSet = useMemo(() => {
    const set = new Set<number>();
    if (!selectedSurahNumber) return set;
    for (const bm of bookmarks) {
      if (bm.surahNumber === selectedSurahNumber) {
        set.add(bm.ayahNumber);
      }
    }
    return set;
  }, [bookmarks, selectedSurahNumber]);

  // Bookmark Toggle Handler (stable reference for memoized Ayah cards)
  const handleToggleBookmark = useCallback(
    (ayah: AyahData) => {
      const surahNum = selectedSurahNumberRef.current;
      const meta = selectedMetaRef.current;
      if (!surahNum || !meta) return;

      const already = isAyahBookmarked(surahNum, ayah.numberInSurah);
      if (already) {
        const updated = removeQuranBookmark(surahNum, ayah.numberInSurah);
        setBookmarks(updated);
        triggerToast(
          isEn
            ? `Removed Ayah ${ayah.numberInSurah} from bookmarks`
            : isAr
            ? `تم حذف الآية ${ayah.numberInSurah} من العلامات المرجعية`
            : `আয়াত ${ayah.numberInSurah} বুকমার্ক থেকে মুছে ফেলা হয়েছে`
        );
      } else {
        const snippet = ayah.textArabic.slice(0, 50) + (ayah.textArabic.length > 50 ? '...' : '');
        const newBm: QuranBookmark = {
          surahNumber: surahNum,
          ayahNumber: ayah.numberInSurah,
          surahNameArabic: meta.nameArabic,
          surahNameBangla: meta.nameBangla,
          surahNameEnglish: meta.englishName,
          ayahSnippet: snippet,
          timestamp: Date.now(),
        };
        const updated = addQuranBookmark(newBm);
        setBookmarks(updated);
        triggerToast(
          isEn
            ? `Bookmarked Ayah ${ayah.numberInSurah}`
            : isAr
            ? `تمت إضافة الآية ${ayah.numberInSurah} إلى العلامات المرجعية`
            : `আয়াত ${ayah.numberInSurah} বুকমার্কে সংরক্ষণ করা হয়েছে`
        );
      }
    },
    [isEn, isAr, triggerToast]
  );

  // Copy Ayah (instant & non-blocking across APK and browsers)
  const handleCopyAyah = useCallback(
    async (ayah: AyahData) => {
      const meta = selectedMetaRef.current;
      const bengaliText = ayah.translations?.bengaliMuhiuddin || ayah.textBengali || '';
      const englishText = ayah.translations?.englishSahih || ayah.textEnglish || '';

      const text = isEn
        ? `﴿ ${meta?.englishName || ''} - Ayah ${ayah.numberInSurah} ﴾\n${ayah.textArabic}\n\nTranslation:\n${englishText || bengaliText}`.trim()
        : isAr
        ? `﴿ ${meta?.nameArabicFull || ''} : آية ${ayah.numberInSurah} ﴾\n${ayah.textArabic}\n\nالتفسير:\n${ayah.translations?.arabicTafsirMuyassar || englishText || bengaliText}`.trim()
        : `﴿ ${meta?.nameArabicFull || ''} : আয়াত ${ayah.numberInSurah} ﴾\n${ayah.textArabic}\n\nঅনুবাদ:\n${bengaliText || englishText}`.trim();

      const ok = await copyTextToClipboard(text);
      if (ok) {
        setCopiedAyahIndex(ayah.numberInSurah);
        if (copiedTimerRef.current !== null) {
          window.clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = window.setTimeout(() => {
          setCopiedAyahIndex(null);
          copiedTimerRef.current = null;
        }, 1800);
        triggerToast(
          isEn
            ? `Copied Ayah ${ayah.numberInSurah}`
            : isAr
            ? `تم نسخ الآية ${ayah.numberInSurah}`
            : `আয়াত ${ayah.numberInSurah} কপি করা হয়েছে`
        );
      } else {
        triggerToast(
          isEn
            ? 'Could not copy automatically. Long-press text to copy.'
            : isAr
            ? 'تعذر النسخ التلقائي.'
            : 'কপি করা যায়নি, অনুগ্রহ করে টেক্সট চেপে ধরে কপি করুন।'
        );
      }
    },
    [isEn, isAr, triggerToast]
  );

  // Play Single Ayah Audio
  const handlePlayAyahAudio = useCallback((ayahNum: number) => {
    setActiveAudioAyahNumber(ayahNum);
    setIsAudioPlaying(true);
    setShowAudioPlayer(true);

    const surahNum = selectedSurahNumberRef.current;
    const meta = selectedMetaRef.current;
    if (surahNum && meta) {
      const pos: LastReadPosition = {
        surahNumber: surahNum,
        ayahNumber: ayahNum,
        surahNameArabic: meta.nameArabic,
        surahNameBangla: meta.nameBangla,
        surahNameEnglish: meta.englishName,
        timestamp: Date.now(),
      };
      saveLastReadPosition(pos);
      setLastRead(pos);
    }
  }, []);

  const handleOpenWordByWord = useCallback((ayah: AyahData) => {
    setWordByWordModalAyah(ayah);
  }, []);

  const handleTajweedRuleClick = useCallback((rule: TajweedRule) => {
    setSelectedTajweedRule(rule);
    setShowTajweedModal(true);
  }, []);

  const handleAnalyzeAyahStable = useCallback((text: string) => {
    onAnalyzeAyahRef.current?.(text);
  }, []);

  const handleTranslateAyahStable = useCallback((text: string) => {
    onTranslateAyahRef.current?.(text);
  }, []);

  // Next / Previous Ayah Audio Controls
  const handleNextAudioAyah = () => {
    if (!surahData || activeAudioAyahNumber === null) return;
    if (activeAudioAyahNumber < surahData.numberOfAyahs) {
      setActiveAudioAyahNumber(activeAudioAyahNumber + 1);
    } else {
      setIsAudioPlaying(false);
    }
  };

  const handlePrevAudioAyah = () => {
    if (!surahData || activeAudioAyahNumber === null) return;
    if (activeAudioAyahNumber > 1) {
      setActiveAudioAyahNumber(activeAudioAyahNumber - 1);
    }
  };

  // Resume Last Read from Directory
  const handleResumeLastRead = () => {
    if (!lastRead) return;
    setSelectedSurahNumber(lastRead.surahNumber);
    setTargetScrollAyah(lastRead.ayahNumber);
  };

  // Jump from Bookmark Modal
  const handleSelectBookmark = (surahNum: number, ayahNum: number) => {
    setShowBookmarksModal(false);
    setSelectedSurahNumber(surahNum);
    setTargetScrollAyah(ayahNum);
  };

  const currentAyahAudioMap = useMemo(() => {
    if (!surahData || activeAudioAyahNumber === null) return {};
    const currAyah = surahData.ayahs.find((a) => a.numberInSurah === activeAudioAyahNumber);
    return currAyah?.audio || {};
  }, [surahData, activeAudioAyahNumber]);

  const arabicFontSizeClass =
    fontSize === 'normal'
      ? 'text-xl sm:text-2xl leading-[2.25]'
      : fontSize === 'large'
      ? 'text-2xl sm:text-3xl leading-[2.3]'
      : 'text-3xl sm:text-4xl leading-[2.35]';

  // Render Ayah Content List (memoized cards for instant scrolling, selection & copying)
  const renderAyahCards = (inFullscreen: boolean) => {
    if (!surahData) return null;

    const totalAyahsCount = surahData.ayahs.length;
    const minNeededForAudio =
      activeAudioAyahNumber && activeAudioAyahNumber > visibleAyahCount
        ? activeAudioAyahNumber + 10
        : visibleAyahCount;
    const effectiveLimit = Math.min(totalAyahsCount, Math.max(visibleAyahCount, minNeededForAudio));
    const visibleAyahs = surahData.ayahs.slice(0, effectiveLimit);
    const remainingAyahs = totalAyahsCount - effectiveLimit;

    return (
      <div className={`space-y-4 ${inFullscreen ? 'max-w-4xl mx-auto w-full' : ''}`}>
        {visibleAyahs.map((ayah) => (
          <QuranAyahCard
            key={ayah.numberInSurah}
            ayah={ayah}
            isEn={isEn}
            isAr={isAr}
            isBn={isBn}
            arabicFontSizeClass={arabicFontSizeClass}
            isTajweedActive={isTajweedActive}
            isInlineWordByWord={isInlineWordByWord}
            showBengaliMuhiuddin={showBengaliMuhiuddin}
            showEnglishSahih={showEnglishSahih}
            showEnglishYusufAli={showEnglishYusufAli}
            showTafsirMuyassar={showTafsirMuyassar}
            bookmarked={bookmarkedAyahSet.has(ayah.numberInSurah)}
            isCurrentlyPlaying={isAudioPlaying && activeAudioAyahNumber === ayah.numberInSurah}
            isCopied={copiedAyahIndex === ayah.numberInSurah}
            hasAnalyze={Boolean(onAnalyzeAyah)}
            hasTranslate={Boolean(onTranslateAyah)}
            onPlayAudio={handlePlayAyahAudio}
            onToggleBookmark={handleToggleBookmark}
            onOpenWordByWord={handleOpenWordByWord}
            onCopyAyah={handleCopyAyah}
            onAnalyzeAyah={handleAnalyzeAyahStable}
            onTranslateAyah={handleTranslateAyahStable}
            onTajweedRuleClick={handleTajweedRuleClick}
          />
        ))}

        {remainingAyahs > 0 && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setVisibleAyahCount((c) => Math.min(totalAyahsCount, c + 30))}
              className="px-5 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              {isEn
                ? `Load Next ${Math.min(30, remainingAyahs)} Ayahs (${remainingAyahs} remaining)`
                : isAr
                ? `عرض ${Math.min(30, remainingAyahs)} آية تالية (متبقي ${remainingAyahs})`
                : `পরবর্তী ${Math.min(30, remainingAyahs)}টি আয়াত দেখুন (বাকি ${remainingAyahs}টি)`}
            </button>
            <button
              type="button"
              onClick={() => setVisibleAyahCount(totalAyahsCount)}
              className="px-4 py-2.5 rounded-xl bg-[#FAF3E3] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[#14241F] text-xs font-medium transition-colors cursor-pointer"
            >
              {isEn ? 'Show All' : isAr ? 'عرض الكل' : 'সবগুলো একসাথে দেখুন'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0F3D34] border border-[#0F3D34] text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 animate-fadeIn">
          <DynamicThoughtRocketIcon className="w-4 h-4 text-[#F2D996]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quran Mode Switcher: Standard Quran & Translation vs. Hafezi Quran (Imdadia 15-Line Mushaf) */}
      {!isFullscreen && (
        <div
          className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] max-w-md mx-auto shadow-sm"
          role="tablist"
          aria-label="Quran reading mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={quranReadingStyle === 'standard'}
            onClick={() => setQuranReadingStyle('standard')}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              quranReadingStyle === 'standard'
                ? 'bg-[#0F3D34] text-white shadow-sm'
                : 'text-[#4F5D57] hover:text-[#14241F]'
            }`}
          >
            <BookMarked className="w-4 h-4 shrink-0" />
            <span>
              {isEn ? 'Quran & Translation' : isAr ? 'القرآن والترجمة' : 'কুরআন ও অনুবাদ'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={quranReadingStyle === 'hafezi'}
            onClick={() => {
              setIsAudioPlaying(false);
              setQuranReadingStyle('hafezi');
            }}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              quranReadingStyle === 'hafezi'
                ? 'bg-[#0F3D34] text-white shadow-sm'
                : 'text-[#4F5D57] hover:text-[#14241F]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Hafezi Quran</span>
          </button>
        </div>
      )}

      {/* Hafezi Quran (Imdadia 15-Line Mushaf) View */}
      {quranReadingStyle === 'hafezi' ? (
        <Suspense
          fallback={
            <div className="p-12 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
              <div className="w-8 h-8 border-2 border-[#0F3D34] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-[#0F3D34]">
                {isBn
                  ? 'হাফেজী কুরআন লোড হচ্ছে...'
                  : isAr
                  ? 'جاري تحميل المصحف الحافظي...'
                  : 'Loading Hafezi Quran...'}
              </p>
            </div>
          }
        >
          <HafeziQuranReader language={language} />
        </Suspense>
      ) : (
        <>
      {/* 1. Surah Reader View */}
      {selectedSurahNumber && selectedMeta ? (
        isFullscreen ? (
          /* FULLSCREEN IMMERSIVE READER MODE */
          <div className="fixed inset-0 z-50 bg-[#FCFBF4] flex flex-col overflow-hidden animate-fadeIn">
            {/* Fullscreen Sticky Minimalist Header */}
            <div className="sticky top-0 z-40 bg-[#FAF3E3]/98 border-b border-[#E6DAC0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              {/* Left: Exit Fullscreen Button & Surah Badge */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#0F3D34] text-xs font-bold transition-all cursor-pointer shadow-sm"
                  title="Exit Fullscreen (Esc)"
                >
                  <Minimize2 className="w-4 h-4 text-[#0F3D34]" />
                  <span>{isBn ? 'স্বাভাবিক ভিউ' : isAr ? 'إنهاء وضع الشاشة الكاملة' : 'Exit Fullscreen'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm sm:text-base text-[#14241F]">
                    {isBn ? `সূরা ${selectedMeta.nameBangla}` : isAr ? `سورة ${selectedMeta.nameArabic}` : selectedMeta.englishName}
                  </span>
                  <span className="font-quran text-[#0F3D34] text-base" dir="rtl">
                    {selectedMeta.nameArabicFull}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#FFFDF8] text-[#5B6862] border border-[#E6DAC0] font-mono">
                    {selectedMeta.numberOfAyahs} {isBn ? 'আয়াত' : 'Ayahs'}
                  </span>
                </div>
              </div>

              {/* Right: Quick Controls (Font Size, Tajweed, Word-by-Word, Audio) */}
              <div className="flex items-center gap-2 text-xs">
                {/* Font Size Pills */}
                <div className="flex items-center bg-[#FFFDF8] p-1 rounded-xl border border-[#E6DAC0]">
                  <button
                    type="button"
                    onClick={() => setFontSize('normal')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      fontSize === 'normal' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                    }`}
                  >
                    A
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize('large')}
                    className={`px-2 py-0.5 rounded text-xs font-semibold cursor-pointer ${
                      fontSize === 'large' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                    }`}
                  >
                    A+
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize('xl')}
                    className={`px-2 py-0.5 rounded text-sm font-semibold cursor-pointer ${
                      fontSize === 'xl' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                    }`}
                  >
                    A++
                  </button>
                </div>

                {/* Tajweed Toggle */}
                <button
                  type="button"
                  onClick={() => setIsTajweedActive(!isTajweedActive)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isTajweedActive
                      ? 'bg-[#0F3D34]/12 text-[#0F3D34] border-[#0F3D34]/30'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0]'
                  }`}
                  title="Tajweed Colors"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {isTajweedActive
                      ? isBn
                        ? 'তাজভীদ: অন'
                        : isAr
                        ? 'التجويد: مفعّل'
                        : 'Tajweed: On'
                      : isBn
                      ? 'তাজভীদ: অফ'
                      : isAr
                      ? 'التجويد: متوقف'
                      : 'Tajweed: Off'}
                  </span>
                </button>

                {/* Word-by-Word Inline Toggle */}
                <button
                  type="button"
                  onClick={() => setIsInlineWordByWord(!isInlineWordByWord)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isInlineWordByWord
                      ? 'bg-[#FDF3DC] text-[#8C5D0F] border-[#DFC075]'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0]'
                  }`}
                  title="Inline Word-by-Word"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isBn ? 'শব্দার্থ' : isAr ? 'كلمة بكلمة' : 'Words'}</span>
                </button>

                {/* Audio Recitation Play Button */}
                <button
                  type="button"
                  onClick={() => handlePlayAyahAudio(activeAudioAyahNumber || 1)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold transition-all cursor-pointer shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isBn ? 'তিলাওয়াত' : isAr ? 'تلاوة' : 'Audio'}</span>
                </button>
              </div>
            </div>

            {/* Fullscreen Reading Canvas */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 space-y-6 pb-36">
              {/* Surah Bismillah Banner in Fullscreen */}
              {selectedMeta.number !== 9 && (
                <div className="text-center py-4 border-b border-[#E6DAC0] max-w-2xl mx-auto">
                  <p className="font-quran text-2xl sm:text-3xl text-[#0F3D34]" dir="rtl">
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </p>
                </div>
              )}

              {/* Render Ayah List */}
              {renderAyahCards(true)}
            </div>

            {/* Bottom Docked Audio Player in Fullscreen */}
            {showAudioPlayer && activeAudioAyahNumber && surahData && (
              <QuranAudioPlayer
                surahNumber={surahData.surahNumber}
                currentAyahNumber={activeAudioAyahNumber}
                totalAyahs={surahData.numberOfAyahs}
                surahNameArabic={selectedMeta.nameArabic}
                surahNameBangla={selectedMeta.nameBangla}
                surahNameEnglish={selectedMeta.englishName}
                audioMap={currentAyahAudioMap}
                isPlaying={isAudioPlaying}
                onPlayToggle={() => setIsAudioPlaying(!isAudioPlaying)}
                onNextAyah={handleNextAudioAyah}
                onPrevAyah={handlePrevAudioAyah}
                onSelectAyah={(num) => setActiveAudioAyahNumber(num)}
                language={language}
                autoScroll={autoScrollAudio}
                onToggleAutoScroll={() => setAutoScrollAudio(!autoScrollAudio)}
                onClosePlayer={() => {
                  setShowAudioPlayer(false);
                  setIsAudioPlaying(false);
                }}
              />
            )}
          </div>
        ) : (
          /* STANDARD SURAH READER VIEW */
          <div className="space-y-6">
            {/* Top Navigation & Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0]">
              <button
                type="button"
                onClick={() => {
                  setSelectedSurahNumber(null);
                  setShowAudioPlayer(false);
                  setIsAudioPlaying(false);
                  setActiveAudioAyahNumber(null);
                }}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#14241F] text-xs sm:text-sm font-semibold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#0F3D34]" />
                <span>
                  {isEn
                    ? 'All Surahs'
                    : isAr
                    ? 'العودة للقائمة'
                    : 'সকল সূরা'}
                </span>
              </button>

              {/* Quick Action Badges */}
              <div className="flex items-center gap-2">
                {/* Fullscreen Button */}
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#14241F] text-xs font-semibold transition-all cursor-pointer shadow-sm"
                  title="Full Screen Reading Mode"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#0F3D34]" />
                  <span>{isBn ? 'পূর্ণ স্ক্রিন' : isAr ? 'ملء الشاشة' : 'Full Screen'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowBookmarksModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#8C5D0F] text-xs font-semibold transition-all cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-[#B47D1E]/20" />
                  <span>
                    {isBn ? `বুকমার্ক (${bookmarks.length})` : isAr ? `العلامات (${bookmarks.length})` : `Bookmarks (${bookmarks.length})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTajweedRule(null);
                    setShowTajweedModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F3D34]/10 hover:bg-[#0F3D34]/15 border border-[#0F3D34]/25 text-[#0F3D34] text-xs font-semibold transition-all cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>{isBn ? 'তাজভীদ গাইড' : isAr ? 'أحكام التجويد' : 'Tajweed Rules'}</span>
                </button>
              </div>
            </div>

            {/* Clean, Calm Surah Header */}
            <div className="rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 sm:p-6 text-center space-y-3">
              <h2 className="font-quran text-3xl sm:text-4xl font-bold text-[#14241F]" dir="rtl">
                {selectedMeta.nameArabicFull}
              </h2>
              <p className="text-base sm:text-lg font-bold text-[#14241F]">
                {isEn ? (
                  <>
                    {selectedMeta.englishName}
                    <span className="text-sm font-normal text-[#5B6862] ml-2">
                      ({selectedMeta.englishNameTranslation})
                    </span>
                  </>
                ) : isAr ? (
                  <span>سورة {selectedMeta.nameArabic}</span>
                ) : (
                  <>
                    সূরা {selectedMeta.nameBangla}
                    <span className="text-sm font-normal text-[#5B6862] ml-2">
                      ({selectedMeta.meaningBangla})
                    </span>
                  </>
                )}
              </p>

              {/* Quiet Unboxed Surah Metadata */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#5B6862] tabular-nums">
                <span>
                  {isEn
                    ? selectedMeta.revelationTypeEn
                    : isAr
                    ? selectedMeta.revelationTypeEn === 'Meccan'
                      ? 'مكية'
                      : 'مدنية'
                    : selectedMeta.revelationType}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedMeta.numberOfAyahs} {isEn ? 'Ayahs' : isAr ? 'آية' : 'টি আয়াত'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn
                    ? `Surah ${selectedMeta.number}`
                    : isAr
                    ? `سورة ${selectedMeta.number}`
                    : `সূরা ${selectedMeta.number}`}
                </span>
              </div>

              {/* Clean Primary Actions */}
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePlayAyahAudio(1)}
                  className="min-h-[42px] flex items-center gap-2 px-4 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isBn ? 'তিলাওয়াত শুনুন' : isAr ? 'استماع للتلاوة' : 'Play Audio'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowReadingOptions((v) => !v)}
                  className={`min-h-[42px] flex items-center gap-1.5 px-3.5 rounded-xl border font-semibold text-xs sm:text-sm transition-colors cursor-pointer ${
                    showReadingOptions
                      ? 'bg-[#0F3D34]/10 border-[#0F3D34]/30 text-[#0F3D34]'
                      : 'bg-[#FFFDF8] hover:bg-[#F2E8D0] border-[#E6DAC0] text-[#14241F]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#0F3D34]" />
                  <span>
                    {isBn ? 'পড়ার সেটিংস' : isAr ? 'خيارات القراءة' : 'Reading Options'}
                  </span>
                </button>
              </div>

              {/* Bismillah Banner for all Surahs except At-Tawbah (9) */}
              {selectedMeta.number !== 9 && (
                <div className="pt-3.5 mt-3 border-t border-[#E6DAC0]">
                  <p className="font-quran text-2xl sm:text-3xl text-[#0F3D34]" dir="rtl">
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </p>
                </div>
              )}
            </div>

            {/* Collapsible Reading Controls Bar (Font Size, Tajweed, Word-by-Word, Multi-Translations) */}
            {showReadingOptions && (
            <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3.5">
              {/* Top Row: Font Size, Tajweed Color Toggle, Inline Word-by-Word Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                {/* Font Size Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[#5B6862] font-medium">
                    {isEn ? 'Font Size:' : isAr ? 'حجم الخط:' : 'ফন্ট সাইজ:'}
                  </span>
                  <div className="flex items-center bg-[#FFFDF8] p-1 rounded-xl border border-[#E6DAC0]">
                    <button
                      type="button"
                      onClick={() => setFontSize('normal')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                        fontSize === 'normal' ? 'bg-[#0F3D34] text-white shadow-sm' : 'text-[#5B6862] hover:text-[#14241F]'
                      }`}
                    >
                      {isEn ? 'Normal' : isAr ? 'صغير' : 'স্বাভাবিক'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('large')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                        fontSize === 'large' ? 'bg-[#0F3D34] text-white shadow-sm' : 'text-[#5B6862] hover:text-[#14241F]'
                      }`}
                    >
                      {isEn ? 'Medium' : isAr ? 'متوسط' : 'মাঝারি'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize('xl')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                        fontSize === 'xl' ? 'bg-[#0F3D34] text-white shadow-sm' : 'text-[#5B6862] hover:text-[#14241F]'
                      }`}
                    >
                      {isEn ? 'Large' : isAr ? 'كبير' : 'বড়'}
                    </button>
                  </div>
                </div>

                {/* View Modes: Tajweed Color & Inline Word-by-Word */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTajweedActive(!isTajweedActive)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      isTajweedActive
                        ? 'bg-[#0F3D34] text-white border-[#0F3D34] shadow-sm'
                        : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>
                      {isTajweedActive
                        ? isBn ? 'তাজভীদ কালার: চালু' : isAr ? 'التجويد: مفعّل' : 'Tajweed: ON'
                        : isBn ? 'তাজভীদ কালার: বন্ধ' : isAr ? 'التجويد: معطّل' : 'Tajweed: OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsInlineWordByWord(!isInlineWordByWord)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      isInlineWordByWord
                        ? 'bg-[#FDF3DC] text-[#8C5D0F] border-[#DFC075] shadow-sm'
                        : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {isBn ? 'প্রতি শব্দের অর্থ ভিউ' : isAr ? 'عرض كلمة بكلمة' : 'Inline Word-by-Word'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Bottom Row: Multiple Translations Toggles */}
              <div className="pt-2.5 border-t border-[#E6DAC0] flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#5B6862] font-medium shrink-0">
                  {isEn ? 'Translations:' : isAr ? 'التراجم والتفاسير:' : 'অনুবাদ ও তাফসীর:'}
                </span>

                {/* Bengali Muhiuddin */}
                <button
                  type="button"
                  onClick={() => setShowBengaliMuhiuddin(!showBengaliMuhiuddin)}
                  className={`px-3 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    showBengaliMuhiuddin
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                  }`}
                >
                  <span>{showBengaliMuhiuddin ? '✓' : '+'}</span>
                  <span>বাংলা (মুহিউদ্দীন খান)</span>
                </button>

                {/* English Sahih */}
                <button
                  type="button"
                  onClick={() => setShowEnglishSahih(!showEnglishSahih)}
                  className={`px-3 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    showEnglishSahih
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                  }`}
                >
                  <span>{showEnglishSahih ? '✓' : '+'}</span>
                  <span>English (Sahih Int.)</span>
                </button>

                {/* English Yusuf Ali */}
                <button
                  type="button"
                  onClick={() => setShowEnglishYusufAli(!showEnglishYusufAli)}
                  className={`px-3 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    showEnglishYusufAli
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                  }`}
                >
                  <span>{showEnglishYusufAli ? '✓' : '+'}</span>
                  <span>English (Yusuf Ali)</span>
                </button>

                {/* Arabic Tafsir Muyassar */}
                <button
                  type="button"
                  onClick={() => setShowTafsirMuyassar(!showTafsirMuyassar)}
                  className={`px-3 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    showTafsirMuyassar
                      ? 'bg-[#FDF3DC] text-[#8C5D0F] border-[#DFC075] font-bold'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:text-[#14241F]'
                  }`}
                >
                  <span>{showTafsirMuyassar ? '✓' : '+'}</span>
                  <span>التفسير الميسر</span>
                </button>
              </div>
            </div>
            )}

            {/* Loading Skeleton */}
            {loadingSurah && (
              <div className="p-12 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
                <div className="w-8 h-8 border-2 border-[#0F3D34] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm font-semibold text-[#0F3D34]">
                  {isEn
                    ? 'Loading Holy Verses, Tajweed markup & Word-by-word data...'
                    : isAr
                    ? 'جاري تحميل الآيات الكريمة، أحكام التجويد والترجمة التحليلية...'
                    : 'পবিত্র সূরার আয়াত, সহীহ তাজভীদ ও শব্দার্থের ডাটা লোড হচ্ছে...'}
                </p>
              </div>
            )}

            {/* Error Message */}
            {errorSurah && (
              <div className="p-4 rounded-xl bg-[#FCECEE] border border-[#EFC2C8] text-[#9F2433] text-sm">
                {errorSurah}
              </div>
            )}

            {/* Render Standard Ayah List */}
            {!loadingSurah && surahData && renderAyahCards(false)}

            {/* Bottom Docked Audio Player */}
            {showAudioPlayer && activeAudioAyahNumber && surahData && (
              <QuranAudioPlayer
                surahNumber={surahData.surahNumber}
                currentAyahNumber={activeAudioAyahNumber}
                totalAyahs={surahData.numberOfAyahs}
                surahNameArabic={selectedMeta.nameArabic}
                surahNameBangla={selectedMeta.nameBangla}
                surahNameEnglish={selectedMeta.englishName}
                audioMap={currentAyahAudioMap}
                isPlaying={isAudioPlaying}
                onPlayToggle={() => setIsAudioPlaying(!isAudioPlaying)}
                onNextAyah={handleNextAudioAyah}
                onPrevAyah={handlePrevAudioAyah}
                onSelectAyah={(num) => setActiveAudioAyahNumber(num)}
                language={language}
                autoScroll={autoScrollAudio}
                onToggleAutoScroll={() => setAutoScrollAudio(!autoScrollAudio)}
                onClosePlayer={() => {
                  setShowAudioPlayer(false);
                  setIsAudioPlaying(false);
                }}
              />
            )}
          </div>
        )
      ) : (
        /* 2. Surah Catalog Directory View */
        <div className="space-y-5">
          {/* Calm, Compact Directory Header */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="space-y-0.5">
              <h2 className="text-lg sm:text-xl font-bold text-[#14241F]">
                {isEn
                  ? 'The Holy Quran'
                  : isAr
                  ? 'القرآن الكريم'
                  : 'পবিত্র কুরআনুল কারীম'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6862]">
                {isEn
                  ? '114 Surahs · Audio recitation · Tajweed · Translations'
                  : isAr
                  ? '١١٤ سورة · تلاوة صوتية · تجويد · ترجمة'
                  : '১১৪টি সূরা · তিলাওয়াত · তাজভীদ · অনুবাদ'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowBookmarksModal(true)}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F2E8D0] border border-[#E6DAC0] text-[#8C5D0F] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Bookmark className="w-4 h-4 fill-[#B47D1E]/20" />
                <span>
                  {isBn
                    ? `বুকমার্ক (${bookmarks.length})`
                    : isAr
                    ? `المحفوظات (${bookmarks.length})`
                    : `Bookmarks (${bookmarks.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedTajweedRule(null);
                  setShowTajweedModal(true);
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Palette className="w-4 h-4" />
                <span>{isBn ? 'তাজভীদ' : isAr ? 'التجويد' : 'Tajweed'}</span>
              </button>
            </div>
          </div>

          {/* Resume Reading Banner (if Last Read exists) */}
          {lastRead && (
            <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#DFC075] flex items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#B47D1E] shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#B47D1E] uppercase tracking-wider">
                      {isBn ? 'শেষ পঠিত আয়াত' : isAr ? 'آخر قراءة' : 'Last Read Position'}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-[#14241F]">
                    {isBn ? (
                      <>
                        সূরা {lastRead.surahNameBangla} (আয়াত {lastRead.ayahNumber})
                      </>
                    ) : (
                      <>
                        Surah {lastRead.surahNameEnglish} (Ayah {lastRead.ayahNumber})
                      </>
                    )}
                  </h4>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResumeLastRead}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-sm shrink-0"
              >
                <span>{isBn ? 'তিলাওয়াত এগিয়ে নিন' : isAr ? 'متابعة القراءة' : 'Resume Reading'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#6B7872] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search Surah by name (e.g. Fatiha, Baqarah, الفاتحة) or number (1-114)...'
                    : isAr
                    ? 'ابحث باسم السورة أو رقمها (١-١١٤)...'
                    : 'সূরার নাম (যেমন: বাক্বারাহ, ফাতিহা, Baqarah, الفاتحة) বা সূরা নম্বর (1-114)...'
                }
                className="w-full bg-[#FAF3E3] border border-[#E6DAC0] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#14241F] placeholder:text-[#8A948E] focus:outline-none focus:border-[#0F3D34] focus:ring-1 focus:ring-[#0F3D34] transition-all"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-[#FAF3E3] p-1 rounded-xl border border-[#E6DAC0] self-stretch sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
              >
                {isEn
                  ? `All Surahs (${QURAN_SURAHS.length})`
                  : isAr
                  ? `جميع السور (${QURAN_SURAHS.length})`
                  : `সকল সূরা (${QURAN_SURAHS.length})`}
              </button>
              <button
                type="button"
                onClick={() => setFilterType('Meccan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterType === 'Meccan'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
              >
                {isEn ? 'Meccan (Makki)' : isAr ? 'السور المكية' : 'মাক্কী সূরা'}
              </button>
              <button
                type="button"
                onClick={() => setFilterType('Medinan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterType === 'Medinan'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
              >
                {isEn ? 'Medinan (Madani)' : isAr ? 'السور المدنية' : 'মাদানীয় সূরা'}
              </button>
            </div>
          </div>

          {/* Surah Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSurahs.map((surah) => (
              <button
                key={surah.number}
                type="button"
                onClick={() => setSelectedSurahNumber(surah.number)}
                className="p-4 rounded-xl bg-[#FAF3E3] hover:bg-[#F4EBD4] border border-[#E6DAC0] hover:border-[#0F3D34]/40 transition-all text-left group flex items-center justify-between gap-3 cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFDF8] border border-[#DFC075] group-hover:border-[#0F3D34]/40 flex items-center justify-center font-bold text-xs text-[#0F3D34] font-mono shrink-0">
                    {surah.number}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="font-bold text-sm text-[#14241F] group-hover:text-[#0F3D34] truncate">
                      {isEn ? (
                        surah.englishName
                      ) : isAr ? (
                        <span>سورة {surah.nameArabic}</span>
                      ) : (
                        <span>সূরা {surah.nameBangla}</span>
                      )}
                    </h3>
                    <p className="text-xs text-[#5B6862] truncate">
                      {isEn
                        ? surah.englishNameTranslation
                        : isAr
                        ? `${surah.numberOfAyahs} آية`
                        : surah.meaningBangla}
                    </p>
                    <span className="inline-block text-[10px] text-[#6B7872] font-mono">
                      {isEn
                        ? `${surah.revelationTypeEn} • ${surah.numberOfAyahs} Ayahs`
                        : isAr
                        ? `${surah.revelationTypeEn === 'Meccan' ? 'مكية' : 'مدنية'}`
                        : `${surah.revelationType} • ${surah.numberOfAyahs} টি আয়াত`}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className="font-quran text-xl font-bold text-[#0F3D34] block"
                    dir="rtl"
                  >
                    {surah.nameArabic}
                  </span>
                  <span className="text-[11px] text-[#5B6862] block mt-0.5">
                    {surah.englishName}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {filteredSurahs.length === 0 && (
            <div className="p-10 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0]">
              <p className="text-sm text-[#5B6862]">
                {isEn
                  ? 'No Surahs matched your search. Try adjusting the query.'
                  : isAr
                  ? 'لم يتم العثور على أي سورة مطابقة.'
                  : 'কোনো সূরা খুঁজে পাওয়া যায়নি। অনুসন্ধান শব্দ পরিবর্তন করে আবার চেষ্টা করুন।'}
              </p>
            </div>
          )}
        </div>
      )}
        </>
      )}

      {/* Word-by-Word Modal */}
      {wordByWordModalAyah && selectedMeta && (
        <QuranWordByWordModal
          isOpen={!!wordByWordModalAyah}
          onClose={() => setWordByWordModalAyah(null)}
          surahNumber={selectedMeta.number}
          ayahNumber={wordByWordModalAyah.numberInSurah}
          surahNameArabic={selectedMeta.nameArabic}
          surahNameBangla={selectedMeta.nameBangla}
          surahNameEnglish={selectedMeta.englishName}
          fullArabicText={wordByWordModalAyah.textArabic}
          words={wordByWordModalAyah.words || []}
          language={language}
          onAnalyzeWord={(word) => {
            setWordByWordModalAyah(null);
            if (onAnalyzeAyah) onAnalyzeAyah(word);
          }}
          onAnalyzeWholeAyah={(fullAyah) => {
            setWordByWordModalAyah(null);
            if (onAnalyzeAyah) onAnalyzeAyah(fullAyah);
          }}
        />
      )}

      {/* Tajweed Legend Guide Modal */}
      <QuranTajweedLegendModal
        isOpen={showTajweedModal}
        onClose={() => setShowTajweedModal(false)}
        language={language}
        selectedRule={selectedTajweedRule}
      />

      {/* Bookmarks & Last Read Modal */}
      <QuranBookmarksModal
        isOpen={showBookmarksModal}
        onClose={() => setShowBookmarksModal(false)}
        bookmarks={bookmarks}
        lastRead={lastRead}
        language={language}
        onSelectBookmark={handleSelectBookmark}
        onBookmarksUpdated={(updated) => setBookmarks(updated)}
      />
    </div>
  );
};
