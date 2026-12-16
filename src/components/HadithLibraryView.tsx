/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  BookMarked,
  Search,
  Volume2,
  Copy,
  Check,
  Languages,
  ChevronDown,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { HADITH_COLLECTIONS } from '../data/hadithBookList';
import { speakArabic } from '../utils/speech';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { ExplanationLanguage } from '../types/grammar';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { copyTextToClipboard } from '../utils/clipboard';

interface HadithLibraryViewProps {
  language?: ExplanationLanguage;
  initialCollection?: 'bukhari' | 'muslim';
  onCollectionChange?: (col: 'bukhari' | 'muslim') => void;
  onAnalyzeHadith?: (text: string) => void;
  onTranslateHadith?: (text: string) => void;
}

interface HadithItem {
  hadithNumber: number;
  arabicNumber?: number;
  arabicText: string;
  bengaliText: string;
  reference?: string;
}

export const HadithLibraryView: React.FC<HadithLibraryViewProps> = ({
  language = 'bn',
  initialCollection = 'bukhari',
  onCollectionChange,
  onAnalyzeHadith,
  onTranslateHadith,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const [collectionId, setCollectionId] = useState<'bukhari' | 'muslim'>(initialCollection);
  const [selectedSectionNumber, setSelectedSectionNumber] = useState<number>(1);

  // Sync if initialCollection prop changes from navigation or hamburger menu
  useEffect(() => {
    if (initialCollection && initialCollection !== collectionId) {
      setCollectionId(initialCollection);
      setSelectedSectionNumber(1);
    }
  }, [initialCollection]);

  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [visibleHadithCount, setVisibleHadithCount] = useState<number>(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xl'>('large');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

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

  const currentCollection = HADITH_COLLECTIONS[collectionId];

  // Currently selected book/chapter metadata
  const currentBookMeta = useMemo(() => {
    return (
      currentCollection.books.find((b) => b.bookNumber === selectedSectionNumber) ||
      currentCollection.books[0]
    );
  }, [currentCollection, selectedSectionNumber]);

  // Fetch Hadiths when collectionId or selectedSectionNumber changes
  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;
    setLoading(true);
    setError(null);
    setVisibleHadithCount(30);

    fetchWithTimeout(`/api/hadith/${collectionId}/${selectedSectionNumber}`, { signal: controller.signal }, 20000)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Hadiths');
        return res.json();
      })
      .then((data) => {
        if (!isCancelled) {
          setHadiths(data.hadiths || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          console.error('Hadith fetch error:', err);
          setError(
            err?.name === 'AbortError'
              ? isEn
                ? 'Timed out while loading Hadith chapter. Please try again.'
                : isAr
                ? 'انتهت مهلة تحميل الأحاديث، يرجى المحاولة مرة أخرى.'
                : 'হাদিস লোড করতে বেশি সময় নিচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
              : isEn
              ? 'Failed to load Hadith section. Please try again.'
              : isAr
              ? 'تعذر تحميل نصوص الأحاديث الشريفة.'
              : 'হাদিস লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
          );
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [collectionId, selectedSectionNumber, isEn, isAr]);

  // Filter hadiths by search query
  const filteredHadiths = useMemo(() => {
    if (!searchQuery.trim()) return hadiths;
    const q = searchQuery.toLowerCase().trim();
    return hadiths.filter((h) => {
      return (
        h.hadithNumber.toString() === q ||
        h.arabicText.includes(q) ||
        h.bengaliText.toLowerCase().includes(q)
      );
    });
  }, [hadiths, searchQuery]);

  const handleCopy = (h: HadithItem) => {
    const text = isEn
      ? `
[${currentCollection.nameEnglish} - Hadith #${h.hadithNumber}]
Chapter: ${currentBookMeta?.nameEnglish || ''} (${currentBookMeta?.nameArabic || ''})

Arabic Matn:
${h.arabicText}

Bengali Translation:
${h.bengaliText}
      `.trim()
      : `
【${currentCollection.nameBengali} - হাদিস নং ${h.hadithNumber}】
অধ্যায়: ${currentBookMeta?.nameBengali || ''} (${currentBookMeta?.nameArabic || ''})

মূল আরবি হাদিস:
${h.arabicText}

বাংলা অনুবাদ:
${h.bengaliText}
      `.trim();

    void copyTextToClipboard(text);
    setCopiedIndex(h.hadithNumber);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSpeak = (h: HadithItem) => {
    setSpeakingIndex(h.hadithNumber);
    speakArabic(h.arabicText, () => setSpeakingIndex(null));
  };

  const arabicFontSizeClass =
    fontSize === 'normal'
      ? 'text-xl sm:text-2xl leading-[2.15]'
      : fontSize === 'large'
      ? 'text-2xl sm:text-3xl leading-[2.2]'
      : 'text-3xl sm:text-4xl leading-[2.25]';

  return (
    <div className="space-y-5 pb-28">
      {/* Compact, Calm Hadith Header & Collection Switcher */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="space-y-0.5">
          <h2 className="text-lg sm:text-xl font-bold text-[#14241F]">
            {isEn
              ? 'Hadith Library'
              : isAr
              ? 'مكتبة الحديث الشريف'
              : 'হাদিস লাইব্রেরি'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6862]">
            {isEn
              ? 'Sahih al-Bukhari & Sahih Muslim · Arabic Matn & Translation'
              : isAr
              ? 'صحيح البخاري وصحيح مسلم · النصوص العربية والإعراب'
              : 'সহীহুল বুখারী ও সহীহ মুসলিম · মূল আরবি ও বাংলা অনুবাদ'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] self-stretch md:self-auto">
          <button
            type="button"
            onClick={() => {
              setCollectionId('bukhari');
              setSelectedSectionNumber(1);
              onCollectionChange?.('bukhari');
            }}
            className={`min-h-[40px] flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              collectionId === 'bukhari'
                ? 'bg-[#0F3D34] text-white'
                : 'text-[#5B6862] hover:text-[#14241F]'
            }`}
          >
            <BookMarked className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Sahih al-Bukhari' : isAr ? 'صحيح البخاري' : 'সহীহুল বুখারী'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCollectionId('muslim');
              setSelectedSectionNumber(1);
              onCollectionChange?.('muslim');
            }}
            className={`min-h-[40px] flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              collectionId === 'muslim'
                ? 'bg-[#0F3D34] text-white'
                : 'text-[#5B6862] hover:text-[#14241F]'
            }`}
          >
            <UploadedBookOpenIcon className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Sahih Muslim' : isAr ? 'صحيح مسلم' : 'সহীহ মুসলিম'}</span>
          </button>
        </div>
      </div>

      {/* Chapter Selection & Search Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Chapter / Book Select Dropdown */}
        <div className="md:col-span-2 relative">
          <label className="block text-xs font-bold text-[#14241F] mb-1.5">
            {isEn
              ? `Select Book / Chapter (${currentCollection.books.length} Books):`
              : isAr
              ? `اختر الكتاب أو الباب (${currentCollection.books.length} باباً):`
              : `হাদিস গ্রন্থ ও অধ্যায় নির্বাচন করুন (${currentCollection.books.length}টি অধ্যায়):`}
          </label>
          <div className="relative">
            <select
              value={selectedSectionNumber}
              onChange={(e) => setSelectedSectionNumber(parseInt(e.target.value, 10))}
              className="w-full bg-[#FAF3E3] border border-[#E6DAC0] rounded-xl px-4 py-3 text-sm text-[#14241F] font-medium appearance-none focus:outline-none focus:border-[#0F3D34] transition-all cursor-pointer"
            >
              {currentCollection.books.map((b) => (
                <option key={b.bookNumber} value={b.bookNumber} className="bg-[#FCFBF4] text-[#14241F]">
                  {isEn
                    ? `${b.bookNumber}. ${b.nameEnglish} — ${b.nameArabic}`
                    : isAr
                    ? `${b.bookNumber}. ${b.nameArabic} (${b.nameEnglish})`
                    : `${b.bookNumber}. ${b.nameBengali} — ${b.nameArabic} (${b.nameEnglish})`}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#5B6862] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Search Input */}
        <div>
          <label className="block text-xs font-bold text-[#14241F] mb-1.5">
            {isEn ? 'Search Hadith # or Word:' : isAr ? 'بحث برقم الحديث أو الكلمة:' : 'হাদিস নম্বর বা শব্দ অনুসন্ধান:'}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7872] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Hadith # (e.g. 1) or word...' : isAr ? 'أدخل الرقم أو الكلمة...' : 'হাদিস নং বা শব্দ লিখুন...'}
              className="w-full bg-[#FAF3E3] border border-[#E6DAC0] rounded-xl pl-10 pr-4 py-3 text-sm text-[#14241F] placeholder:text-[#8A948E] focus:outline-none focus:border-[#0F3D34] transition-all"
            />
          </div>
        </div>
      </div>

      {/* Selected Book Heading Card */}
      {currentBookMeta && (
        <div className="p-4 sm:p-5 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D34] flex items-center justify-center font-bold text-white font-mono text-sm shrink-0">
              {currentBookMeta.bookNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-amiri text-lg font-bold text-[#0F3D34]" dir="rtl">
                  {currentBookMeta.nameArabic}
                </span>
                <span className="text-xs text-[#9AA59F]">•</span>
                <span className="font-bold text-sm text-[#14241F]">
                  {isEn ? currentBookMeta.nameEnglish : isAr ? currentBookMeta.nameArabic : currentBookMeta.nameBengali}
                </span>
              </div>
              <p className="text-xs text-[#5B6862] font-mono mt-0.5">
                {currentCollection.nameEnglish} • Book #{currentBookMeta.bookNumber}
              </p>
            </div>
          </div>

          {/* Font size toggle */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#5B6862] hidden sm:inline">
              {isEn ? 'Arabic Font Size:' : isAr ? 'حجم الخط:' : 'ফন্ট সাইজ:'}
            </span>
            <div className="flex items-center bg-[#F0E6CE] p-1 rounded-lg border border-[#E6DAC0]">
              <button
                type="button"
                onClick={() => setFontSize('normal')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  fontSize === 'normal' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                }`}
              >
                {isEn ? 'Small' : isAr ? 'صغير' : 'ছোট'}
              </button>
              <button
                type="button"
                onClick={() => setFontSize('large')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  fontSize === 'large' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                }`}
              >
                {isEn ? 'Medium' : isAr ? 'متوسط' : 'মাঝারি'}
              </button>
              <button
                type="button"
                onClick={() => setFontSize('xl')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  fontSize === 'xl' ? 'bg-[#0F3D34] text-white' : 'text-[#5B6862]'
                }`}
              >
                {isEn ? 'Large' : isAr ? 'كبير' : 'বড়'}
              </button>
            </div>

            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[#0F3D34] text-xs font-semibold transition-all cursor-pointer shadow-xs"
              title="Full Screen Reading Mode"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span>{isBn ? 'পূর্ণ স্ক্রিন' : isAr ? 'ملء الشاشة' : 'Full Screen'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="p-12 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
          <div className="w-8 h-8 border-2 border-[#0F3D34] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#0F3D34]">
            {isEn ? 'Loading Hadiths...' : isAr ? 'جاري تحميل الأحاديث...' : 'হাদিসসমূহ ও অনুবাদ লোড হচ্ছে...'}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}

      {/* Hadith Cards List (progressively batched to keep Android WebView responsive) */}
      {!loading && (
        <div className="space-y-4">
          {filteredHadiths.slice(0, visibleHadithCount).map((hadith) => (
            <div
              key={hadith.hadithNumber}
              className="hadith-card-contain p-5 sm:p-6 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-4"
            >
              {/* Quiet Meta & Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-3">
                <div className="flex items-center gap-2 text-xs text-[#5B6862] tabular-nums">
                  <span className="font-bold text-[#0F3D34]">
                    {isEn ? 'Hadith' : isAr ? 'حديث' : 'হাদিস'} #{hadith.hadithNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isEn
                      ? currentCollection.nameEnglish
                      : isAr
                      ? currentCollection.nameArabic
                      : currentCollection.nameBengali}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(hadith)}
                    title={isEn ? 'Listen to Hadith' : isAr ? 'استمع للحديث' : 'হাদিস শ্রবণ করুন'}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] border border-[#E6DAC0] text-[#4F5D57] transition-colors cursor-pointer"
                  >
                    <Volume2
                      className={`w-4 h-4 ${
                        speakingIndex === hadith.hadithNumber ? 'text-[#0F3D34] animate-pulse' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(hadith)}
                    title={isEn ? 'Copy Hadith' : isAr ? 'نسخ الحديث' : 'হাদিস কপি করুন'}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] border border-[#E6DAC0] text-[#4F5D57] transition-colors cursor-pointer"
                  >
                    {copiedIndex === hadith.hadithNumber ? (
                      <Check className="w-4 h-4 text-[#0F3D34]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  {onAnalyzeHadith && (
                    <button
                      type="button"
                      onClick={() => onAnalyzeHadith(hadith.arabicText)}
                      className="min-h-[36px] flex items-center gap-1.5 px-2.5 rounded-lg bg-[#0F3D34]/10 hover:bg-[#0F3D34]/15 text-[#0F3D34] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <DynamicIdeaIcon className="w-3.5 h-3.5" animated={false} glow={false} />
                      <span className="hidden sm:inline">
                        {isEn ? 'Grammar' : isAr ? 'إعراب' : 'বিশ্লেষণ'}
                      </span>
                    </button>
                  )}

                  {onTranslateHadith && (
                    <button
                      type="button"
                      onClick={() => onTranslateHadith(hadith.arabicText)}
                      className="min-h-[36px] flex items-center gap-1.5 px-2.5 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] text-[#2C3A34] border border-[#E6DAC0] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Languages className="w-3.5 h-3.5 text-[#0F3D34]" />
                      <span className="hidden sm:inline">
                        {isEn ? 'Translate' : isAr ? 'ترجمة' : 'অনুবাদ'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Authentic Arabic Matn */}
              <div className="py-1.5 text-right">
                <p className={`font-amiri text-[#14241F] ${arabicFontSizeClass}`} dir="rtl">
                  {hadith.arabicText}
                </p>
              </div>

              {/* Translation */}
              {hadith.bengaliText && (
                <div className="pt-3 border-t border-[#E6DAC0]/80">
                  <p className="text-[#26342E] text-[15px] sm:text-base leading-[1.85]">
                    {hadith.bengaliText}
                  </p>
                </div>
              )}
            </div>
          ))}

          {filteredHadiths.length > visibleHadithCount && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleHadithCount((c) => c + 30)}
                className="px-5 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs"
              >
                {isEn
                  ? `Load Next ${Math.min(30, filteredHadiths.length - visibleHadithCount)} Hadiths (${filteredHadiths.length - visibleHadithCount} remaining)`
                  : isAr
                  ? `عرض ${Math.min(30, filteredHadiths.length - visibleHadithCount)} حديثاً تالياً`
                  : `পরবর্তী ${Math.min(30, filteredHadiths.length - visibleHadithCount)}টি হাদিস দেখুন (বাকি ${filteredHadiths.length - visibleHadithCount}টি)`}
              </button>
              <button
                type="button"
                onClick={() => setVisibleHadithCount(filteredHadiths.length)}
                className="px-4 py-2.5 rounded-xl bg-[#FAF3E3] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[#14241F] text-xs font-medium transition-all cursor-pointer"
              >
                {isEn ? 'Show All' : isAr ? 'عرض الكل' : 'সবগুলো দেখুন'}
              </button>
            </div>
          )}
        </div>
      )}

      {!loading && filteredHadiths.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0]">
          <p className="text-sm text-[#5B6862]">
            {isEn
              ? 'No Hadiths found matching your query.'
              : isAr
              ? 'لم يتم العثور على أي حديث مطابق.'
              : 'কোনো হাদিস খুঁজে পাওয়া যায়নি। অনুসন্ধান পরিবর্তন করে পুনরায় চেষ্টা করুন।'}
          </p>
        </div>
      )}

      {/* FULLSCREEN IMMERSIVE HADITH OVERLAY */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-[#FCFBF4] flex flex-col overflow-hidden animate-fadeIn">
          {/* Fullscreen Sticky Minimalist Header */}
          <div className="sticky top-0 z-40 bg-[#FAF3E3]/98 border-b border-[#E6DAC0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                title="Exit Fullscreen (Esc)"
              >
                <Minimize2 className="w-4 h-4" />
                <span>{isBn ? 'স্বাভাবিক ভিউ' : isAr ? 'إنهاء وضع الشاشة الكاملة' : 'Exit Fullscreen'}</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-[#14241F]">
                  {isEn ? currentCollection.nameEnglish : isAr ? currentCollection.nameArabic : currentCollection.nameBengali}
                </span>
                {currentBookMeta && (
                  <span className="text-xs text-[#0F3D34] font-mono font-semibold">
                    • Book #{currentBookMeta.bookNumber} ({isEn ? currentBookMeta.nameEnglish : isAr ? currentBookMeta.nameArabic : currentBookMeta.nameBengali})
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {/* Font Size Pills */}
              <div className="flex items-center bg-[#F0E6CE] p-1 rounded-xl border border-[#E6DAC0]">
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
            </div>
          </div>

          {/* Fullscreen Scrollable Canvas */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 space-y-4 max-w-4xl mx-auto w-full pb-24">
            {filteredHadiths.slice(0, visibleHadithCount).map((hadith) => (
              <div
                key={hadith.hadithNumber}
                className="hadith-card-contain p-5 sm:p-6 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#0F3D34]/40 transition-all space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-3">
                  <span className="px-2.5 py-1 rounded-lg bg-[#0F3D34] text-white font-mono font-bold text-xs">
                    {isEn ? 'Hadith #' : isAr ? 'حديث رقم ' : 'হাদিস নং '}{hadith.hadithNumber}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(hadith)}
                      title="Listen"
                      className="p-2 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] border border-[#E6DAC0] text-[#4F5D57] transition-colors cursor-pointer"
                    >
                      <Volume2 className={`w-4 h-4 ${speakingIndex === hadith.hadithNumber ? 'text-[#0F3D34] animate-pulse' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(hadith)}
                      title="Copy"
                      className="p-2 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] border border-[#E6DAC0] text-[#4F5D57] transition-colors cursor-pointer"
                    >
                      {copiedIndex === hadith.hadithNumber ? <Check className="w-4 h-4 text-[#0F3D34]" /> : <Copy className="w-4 h-4" />}
                    </button>
                    {onAnalyzeHadith && (
                      <button
                        type="button"
                        onClick={() => onAnalyzeHadith(hadith.arabicText)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        <DynamicIdeaIcon className="w-3.5 h-3.5" animated={false} glow={false} />
                        <span>{isBn ? 'ব্যাকরণ ও সরফ' : isAr ? 'النحو والصرف' : 'Grammar & Sarf'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="py-2 text-right">
                  <p className={`font-amiri text-[#14241F] ${arabicFontSizeClass}`} dir="rtl">
                    {hadith.arabicText}
                  </p>
                </div>

                {hadith.bengaliText && (
                  <div className="pt-2 border-t border-[#E6DAC0] font-bengali">
                    <p className="text-[#2C3A34] text-sm sm:text-base leading-relaxed">
                      {hadith.bengaliText}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

