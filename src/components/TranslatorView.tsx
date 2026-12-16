/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeftRight,
  Volume2,
  Copy,
  Check,
  Keyboard,
  Layers,
} from 'lucide-react';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { TranslationResponse } from '../types/translation';
import { TashkeelKeyboard } from './TashkeelKeyboard';
import { speakArabic } from '../utils/speech';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { ExplanationLanguage } from '../types/grammar';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { copyTextToClipboard } from '../utils/clipboard';

interface TranslatorViewProps {
  language?: ExplanationLanguage;
  externalRequest?: { text: string; seq: number } | null;
  onAnalyzeGrammar?: (text: string) => void;
}

const SAMPLE_PHRASES_MAP = {
  en: [
    { title: 'Bismillah', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
    { title: 'Ease with Hardship', arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا' },
    { title: 'Seeking Knowledge', arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَىٰ كُلِّ مُسْلِمٍ' },
    { title: 'Reward of Labor', arabic: 'مَنْ جَدَّ وَجَدَ وَمَنْ زَرَعَ حَصَدَ' },
    { title: 'Praise to Allah', arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا' },
  ],
  bn: [
    { title: 'বিসমিল্লাহ', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
    { title: 'কষ্টের সাথে স্বস্তি', arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا' },
    { title: 'জ্ঞান অর্জন ফরজ', arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَىٰ كُلِّ مُسْلِمٍ' },
    { title: 'পরিশ্রমের ফল', arabic: 'مَنْ جَدَّ وَجَدَ وَمَنْ زَرَعَ حَصَدَ' },
    { title: 'আল্লাহর সন্তুষ্টি', arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا' },
  ],
  ar: [
    { title: 'البسملة الشريفة', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
    { title: 'اليسر مع العسر', arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا' },
    { title: 'فضل طلب العلم', arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَىٰ كُلِّ مُسْلِمٍ' },
    { title: 'ثمرة الجد والاجتهاد', arabic: 'مَنْ جَدَّ وَجَدَ وَمَنْ زَرَعَ حَصَدَ' },
    { title: 'الرضا بالله تعالى', arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا' },
  ],
};

/**
 * Ensures grammatical role labels are always rendered in authentic classical Arabic
 * (علم النحو والإعراب بالعربية الفصحى التراثية), matching the grammar engine.
 */
export function formatArabicGrammarRole(role?: string): string {
  if (!role || !role.trim()) return '';
  const trimmed = role.trim();

  // If already contains significant Arabic characters, preserve it directly
  const arabicLettersCount = (trimmed.match(/[\u0600-\u06FF]/g) || []).length;
  if (arabicLettersCount > 0 && arabicLettersCount >= trimmed.replace(/[^a-zA-Z\u0600-\u06FF]/g, '').length / 2) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();

  // Handle specific composite phrases
  if (lower.includes('particle of emphasis') || lower.includes('inna')) {
    if (lower.includes('pronoun')) {
      return 'حرف توكيد ونصب (إنّ) + ضمير متصل';
    }
    return 'حرف توكيد ونصب (إنّ)';
  }

  if (lower.includes('la-tawkid') || lower.includes('lam of emphasis')) {
    if (lower.includes('noun')) return 'لام التوكيد + اسم';
    return 'لام التوكيد';
  }

  const termMap: Record<string, string> = {
    noun: 'اسم',
    verb: 'فعل',
    'past verb': 'فعل ماض',
    'past tense': 'فعل ماض',
    past: 'فعل ماض',
    'present verb': 'فعل مضارع',
    'present tense': 'فعل مضارع',
    present: 'فعل مضارع',
    'imperative verb': 'فعل أمر',
    imperative: 'فعل أمر',
    preposition: 'حرف جر',
    prep: 'حرف جر',
    conjunction: 'حرف عطف',
    conj: 'حرف عطف',
    particle: 'حرف',
    pronoun: 'ضمير',
    'attached pronoun': 'ضمير متصل',
    'detached pronoun': 'ضمير منفصل',
    'relative pronoun': 'اسم موصول',
    'demonstrative pronoun': 'اسم إشارة',
    demonstrative: 'اسم إشارة',
    adjective: 'نعت / صفة',
    adj: 'نعت',
    adverb: 'ظرف',
    adv: 'ظرف',
    'active participle': 'اسم فاعل',
    'passive participle': 'اسم مفعول',
    'verbal noun': 'مصدر',
    gerund: 'مصدر',
    masdar: 'مصدر',
    subject: 'فاعل / مبتدأ',
    predicate: 'خبر',
    'direct object': 'مفعول به',
    object: 'مفعول به',
    genitive: 'مضاف إليه / مجرور',
    possessive: 'مضاف إليه',
    condition: 'أداة شرط',
    interjection: 'حرف نداء',
    vocative: 'منادى',
    negation: 'حرف نفي',
    exception: 'أداة استثناء',
    emphasis: 'حرف توكيد',
  };

  if (termMap[lower]) {
    return termMap[lower];
  }

  // Handle composite terms joined by "+"
  if (trimmed.includes('+')) {
    const parts = trimmed.split('+').map((p) => p.trim());
    const converted = parts.map((part) => {
      const pLower = part.toLowerCase();
      const cleanPart = pLower.replace(/\s*\([^)]*\)/g, '').trim();
      return termMap[cleanPart] || termMap[pLower] || part;
    });
    return converted.join(' + ');
  }

  // Handle single word with parenthesis e.g. "Preposition (bi)"
  const cleanBase = lower.replace(/\s*\([^)]*\)/g, '').trim();
  if (termMap[cleanBase]) {
    return termMap[cleanBase];
  }

  return trimmed;
}

const DEFAULT_BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

function buildDefaultBismillahResult(isEn: boolean): TranslationResponse {
  return {
    sourceText: DEFAULT_BISMILLAH,
    translatedText: isEn
      ? 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'
      : 'পরম করুণাময়, অসীম দয়ালু আল্লাহর নামে (শুরু করছি)।',
    literalTranslation: isEn
      ? 'In the Name of God, the All-Merciful, the Ever-Merciful.'
      : 'আল্লাহর নামে, যিনি পরম করুণাময়, অতি দয়ালু।',
    transliteration: 'Bismillahir Rahmanir Raheem',
    wordGlossary: [
      { arabic: 'بِـ', bengali: isEn ? 'With / In (Preposition)' : 'দ্বারা / মাধ্যমে (জার হরফ)', grammarRole: 'حرف جر' },
      { arabic: 'اسْمِ', bengali: isEn ? 'Name' : 'নামে', grammarRole: 'اسم مجرور' },
      { arabic: 'اللَّهِ', bengali: isEn ? 'Allah / God' : 'আল্লাহর', grammarRole: 'مضاف إليه مجرور' },
      { arabic: 'الرَّحْمَٰنِ', bengali: isEn ? 'The Entirely Merciful' : 'পরম করুণাময়', grammarRole: 'نعت أول مجرور' },
      { arabic: 'الرَّحِيمِ', bengali: isEn ? 'The Especially Merciful' : 'অসীম দয়ালু', grammarRole: 'نعت ثانٍ مجرور' },
    ],
    contextNotes: isEn
      ? 'Opening verse of every Surah in the Holy Quran (except Surah At-Tawbah), affirming Divine Unity and Boundless Mercy.'
      : 'এটি পবিত্র কুরআনের প্রতিটি সূরার প্রারম্ভিক আয়াত (সূরা তাওবা ব্যতীত)। এতে আল্লাহর একত্ববাদ ও অপার রহমতের ঘোষণা রয়েছে।',
  };
}

export const TranslatorView: React.FC<TranslatorViewProps> = ({
  language = 'bn',
  externalRequest = null,
  onAnalyzeGrammar,
}) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';
  const samplePhrases = SAMPLE_PHRASES_MAP[language] || SAMPLE_PHRASES_MAP.bn;

  const [sourceText, setSourceText] = useState(DEFAULT_BISMILLAH);
  const [loading, setLoading] = useState(false);
  const [translationResult, setTranslationResult] = useState<TranslationResponse | null>(() =>
    buildDefaultBismillahResult(isEn)
  );
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'bhavartho' | 'shobdartho' | 'ucharon'>('bhavartho');
  const [showTashkeel, setShowTashkeel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSpeakingSource, setIsSpeakingSource] = useState(false);
  const [isSpeakingTarget, setIsSpeakingTarget] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const translateSeqRef = useRef<number>(0);

  const handleTranslate = async (textToTranslate?: string) => {
    const text = (textToTranslate !== undefined ? textToTranslate : sourceText).trim();
    if (!text) {
      setError(
        isEn
          ? 'Please enter Arabic text to translate.'
          : isAr
          ? 'يرجى إدخال نص عربي للترجمة.'
          : 'অনুগ্রহ করে অনুবাদের জন্য আরবি টেক্সট লিখুন।'
      );
      return;
    }

    const requestSeq = ++translateSeqRef.current;
    setError(null);
    setLoading(true);

    try {
      const response = await fetchWithTimeout(
        '/api/translate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, sourceLang: 'ar', targetLang: isEn ? 'en' : 'bn' }),
        },
        15000
      );

      if (requestSeq !== translateSeqRef.current) return;
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error ||
            (isEn
              ? 'Translation failed.'
              : 'অনুবাদ সম্পন্ন করা যায়নি।')
        );
      }

      setTranslationResult(data);
    } catch (err: any) {
      if (requestSeq !== translateSeqRef.current) return;
      console.error('Translation error:', err);
      setError(
        err.message ||
          (isEn
            ? 'An error occurred during translation. Please try again.'
            : 'অনুবাদে ত্রুটি ঘটেছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।')
      );
    } finally {
      if (requestSeq === translateSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (externalRequest?.text?.trim()) {
      const incoming = externalRequest.text.trim();
      setSourceText(incoming);
      void handleTranslate(incoming);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalRequest?.seq]);

  useEffect(() => {
    if (translationResult?.sourceText === DEFAULT_BISMILLAH) {
      setTranslationResult(buildDefaultBismillahResult(isEn));
    }
  }, [isEn, translationResult?.sourceText]);

  const handleInsertTashkeel = (char: string) => {
    if (!inputRef.current) return;
    const start = inputRef.current.selectionStart;
    const end = inputRef.current.selectionEnd;
    const nextText = sourceText.substring(0, start) + char + sourceText.substring(end);
    setSourceText(nextText);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(start + char.length, start + char.length);
      }
    }, 0);
  };

  const handleCopy = (text: string) => {
    void copyTextToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeakSource = () => {
    if (!sourceText.trim()) return;
    setIsSpeakingSource(true);
    speakArabic(sourceText, () => setIsSpeakingSource(false));
  };

  const handleSpeakTarget = (text: string) => {
    if (!text.trim() || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeakingTarget(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isEn ? 'en-US' : 'bn-BD';
    utterance.onend = () => setIsSpeakingTarget(false);
    utterance.onerror = () => setIsSpeakingTarget(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Main Translator Card */}
      <div className="bg-[#FAF3E3] rounded-2xl border border-[#E6DAC0] shadow-sm overflow-hidden">
        {/* Language Tabs Row */}
        <div className="px-5 py-3 border-b border-[#E6DAC0] flex flex-wrap items-center justify-between gap-3 bg-[#F4EBD4]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/25 text-[#0F3D34] font-semibold text-xs sm:text-sm">
              <span className="w-2 h-2 rounded-full bg-[#0F3D34]"></span>
              <span>العربية (Arabic)</span>
            </div>

            <div className="p-1.5 text-[#5B6862]">
              <ArrowLeftRight className="w-4 h-4" />
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F3DC9F]/70 border border-[#DFC075] text-[#14241F] font-semibold text-xs sm:text-sm">
              <span className="w-2 h-2 rounded-full bg-[#B47D1E]"></span>
              <span>{isEn ? 'English (Scholarly)' : isAr ? 'البنغالية' : 'বাংলা (Bengali)'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTashkeel(!showTashkeel)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showTashkeel
                  ? 'bg-[#0F3D34] text-white border-[#0F3D34]'
                  : 'bg-[#FFFDF8] hover:bg-[#EFE6D2] text-[#14241F] border-[#E6DAC0]'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>{isEn ? 'Tashkeel Bar' : isAr ? 'لوحة التشكيل' : 'হরকত কিবোর্ড'}</span>
            </button>
          </div>
        </div>

        {/* Dual Pane Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x lg:divide-[#E6DAC0]">
          {/* Left Pane: Source (Arabic) */}
          <div className="p-5 sm:p-6 flex flex-col justify-between min-h-[260px] bg-[#FFFDF8]">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#5B6862] font-semibold">
                  {isEn ? 'Arabic Source Input:' : isAr ? 'النص العربي:' : 'আরবি ইনপুট:'}
                </span>
                {sourceText && (
                  <button
                    type="button"
                    onClick={() => setSourceText('')}
                    className="text-xs text-[#6B7872] hover:text-[#14241F] transition-colors cursor-pointer"
                  >
                    {isEn ? 'Clear' : isAr ? 'مسح' : 'মুছুন'}
                  </button>
                )}
              </div>

              <textarea
                ref={inputRef}
                rows={5}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    handleTranslate();
                  }
                }}
                placeholder={
                  isEn
                    ? 'Enter Arabic words, Quranic verses, Hadiths, or sentences...'
                    : isAr
                    ? 'أدخل الكلمات أو الآيات أو الأحاديث أو الجمل هنا...'
                    : 'এখানে আরবি শব্দ, আয়াত, হাদিস বা বাক্য লিখুন...'
                }
                className="w-full bg-transparent text-[#14241F] placeholder:text-[#9AA59F] font-amiri text-2xl sm:text-3xl leading-relaxed outline-none resize-none text-right"
                dir="rtl"
              />
            </div>

            {/* Source Tools & Footer */}
            <div className="pt-3 border-t border-[#E6DAC0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSpeakSource}
                  title={isEn ? 'Recite Arabic' : isAr ? 'استمع للنطق' : 'আরবি উচ্চারণ শুনুন'}
                  className="p-2 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE6D2] text-[#4F5D57] hover:text-[#0F3D34] border border-[#E6DAC0] transition-colors cursor-pointer"
                >
                  <Volume2 className={`w-4 h-4 ${isSpeakingSource ? 'animate-bounce text-[#0F3D34]' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(sourceText)}
                  title={isEn ? 'Copy Arabic' : isAr ? 'نسخ النص العربي' : 'আরবি কপি করুন'}
                  className="p-2 rounded-xl bg-[#FAF3E3] hover:bg-[#EFE6D2] text-[#4F5D57] hover:text-[#14241F] border border-[#E6DAC0] transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#6B7872] font-mono">
                  {sourceText.length} {isEn ? 'chars' : isAr ? 'حرف' : 'হরফ'}
                </span>
                <button
                  type="button"
                  onClick={() => handleTranslate()}
                  disabled={loading || !sourceText.trim()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold text-xs sm:text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{isEn ? 'Translating...' : isAr ? 'جاري الترجمة...' : 'অনুবাদ হচ্ছে...'}</span>
                    </>
                  ) : (
                    <>
                      <DynamicIdeaIcon className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Translate Now' : isAr ? 'ترجم الآن' : 'অনুবাদ করুন'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Pane: Target Translation */}
          <div className="p-5 sm:p-6 flex flex-col justify-between min-h-[260px] bg-[#FAF3E3]">
            <div>
              {/* Target Mode Switcher Tabs */}
              <div className="flex items-center justify-between mb-3 border-b border-[#E6DAC0] pb-2 flex-wrap gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bhavartho')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'bhavartho'
                        ? 'bg-[#0F3D34] text-white font-semibold shadow-xs'
                        : 'text-[#5B6862] hover:text-[#14241F]'
                    }`}
                  >
                    {isEn ? 'Contextual Meaning' : isAr ? 'المعنى السياقي' : 'ভাবার্থ (Contextual)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('shobdartho')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'shobdartho'
                        ? 'bg-[#0F3D34] text-white font-semibold shadow-xs'
                        : 'text-[#5B6862] hover:text-[#14241F]'
                    }`}
                  >
                    {isEn ? 'Word-by-Word' : isAr ? 'ترجمة حرفية' : 'শব্দার্থ (Word-by-Word)'}
                  </button>
                  {translationResult?.transliteration && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('ucharon')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activeTab === 'ucharon'
                          ? 'bg-[#0F3D34] text-white font-semibold shadow-xs'
                          : 'text-[#5B6862] hover:text-[#14241F]'
                      }`}
                    >
                      {isEn ? 'Transliteration' : isAr ? 'النطق اللاتيني' : 'উচ্চারণ'}
                    </button>
                  )}
                </div>

                {onAnalyzeGrammar && (
                  <button
                    type="button"
                    onClick={() => onAnalyzeGrammar(sourceText)}
                    className="flex items-center gap-1 text-[11px] text-[#0F3D34] hover:text-[#165347] transition-colors font-bold cursor-pointer"
                    title={isEn ? 'Inspect complete I\'rab and grammatical breakdown' : 'এই বাক্যের পূর্ণাঙ্গ ব্যাকরণ ও ইরাব বিশ্লেষণ দেখুন'}
                  >
                    <UploadedBookOpenIcon className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Inspect I\'rab' : isAr ? 'عرض الإعراب' : 'ই\'রাব দেখুন'}</span>
                  </button>
                )}
              </div>

              {/* Translation Output Body */}
              <div className="py-2 min-h-[120px]">
                {loading ? (
                  <div className="flex items-center gap-3 py-8 text-[#5B6862]">
                    <div className="w-5 h-5 border-2 border-[#0F3D34] border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm">
                      {isEn ? 'Translating with scholarly precision...' : isAr ? 'جاري تجهيز الترجمة...' : 'অনুবাদ প্রস্তুত করা হচ্ছে...'}
                    </span>
                  </div>
                ) : translationResult ? (
                  <>
                    {activeTab === 'bhavartho' && (
                      <p className="text-xl sm:text-2xl text-[#14241F] font-semibold leading-relaxed tracking-wide">
                        {translationResult.translatedText}
                      </p>
                    )}

                    {activeTab === 'shobdartho' && (
                      <div className="space-y-3">
                        {translationResult.literalTranslation && (
                          <p className="text-base text-[#14241F] font-medium leading-relaxed pb-2 border-b border-[#E6DAC0]">
                            {translationResult.literalTranslation}
                          </p>
                        )}

                        {translationResult.wordGlossary && translationResult.wordGlossary.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {translationResult.wordGlossary.map((w, idx) => (
                              <div
                                key={idx}
                                className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] flex items-center gap-1.5 text-xs shadow-xs"
                              >
                                <span className="font-amiri text-base font-bold text-[#0F3D34]" dir="rtl">
                                  {w.arabic}
                                </span>
                                <span className="text-[#9AA59F]">=</span>
                                <span className="text-[#14241F] font-medium">
                                  {w.bengali}
                                </span>
                                {w.grammarRole && (
                                  <span className="text-[10px] text-[#0F3D34] bg-[#F4EBD4] px-1.5 py-0.5 rounded font-arabic font-semibold" dir="rtl">
                                    {formatArabicGrammarRole(w.grammarRole)}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'ucharon' && translationResult.transliteration && (
                      <p className="text-lg text-[#0F3D34] font-medium italic leading-relaxed">
                        {translationResult.transliteration}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[#6B7872] text-sm">
                    {isEn
                      ? 'Type Arabic and click "Translate Now".'
                      : isAr
                      ? 'اكتب النص العربي واضغط "ترجم الآن".'
                      : 'আরবি লিখে "অনুবাদ করুন" বাটনে চাপুন।'}
                  </p>
                )}
              </div>
            </div>

            {/* Target Tools & Footer */}
            {translationResult && (
              <div className="pt-3 border-t border-[#E6DAC0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSpeakTarget(translationResult.translatedText)}
                    title={isEn ? 'Listen to translation' : 'অনুবাদ শুনুন'}
                    className="p-2 rounded-xl bg-[#FFFDF8] hover:bg-[#EFE6D2] text-[#4F5D57] hover:text-[#0F3D34] border border-[#E6DAC0] transition-colors cursor-pointer"
                  >
                    <Volume2 className={`w-4 h-4 ${isSpeakingTarget ? 'animate-bounce text-[#0F3D34]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(translationResult.translatedText)}
                    title={isEn ? 'Copy translation' : 'অনুবাদ কপি করুন'}
                    className="p-2 rounded-xl bg-[#FFFDF8] hover:bg-[#EFE6D2] text-[#4F5D57] hover:text-[#14241F] border border-[#E6DAC0] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#0F3D34]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {translationResult.contextNotes && (
                  <div className="text-[11px] text-[#5B6862] line-clamp-1 max-w-[280px]">
                    {isEn ? 'Note: ' : 'টিকা: '}{translationResult.contextNotes}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Collapsible Floating Tashkeel Toolbar */}
        {showTashkeel && (
          <div className="p-4 border-t border-[#E6DAC0] bg-[#F4EBD4]">
            <TashkeelKeyboard
              onInsertChar={handleInsertTashkeel}
              onClear={() => setSourceText('')}
            />
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {error}
        </div>
      )}

      {/* Detailed Word-by-Word Interlinear Section */}
      {translationResult?.wordGlossary && translationResult.wordGlossary.length > 0 && (
        <div className="bg-[#FAF3E3] rounded-2xl border border-[#E6DAC0] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3 border-b border-[#E6DAC0] pb-2">
            <h3 className="font-bold text-sm text-[#14241F] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F3D34]" />
              <span>
                {isEn
                  ? 'Interlinear Word-by-Word Analysis:'
                  : isAr
                  ? 'التفكيك المعجمي والإعرابي للمفردات:'
                  : 'শব্দে শব্দে অর্থ ও ব্যাকরণিক ভূমিকা (Interlinear Gloss):'}
              </span>
            </h3>
            <span className="text-xs text-[#5B6862]">
              {isEn
                ? `Total ${translationResult.wordGlossary.length} tokens`
                : isAr
                ? `${translationResult.wordGlossary.length} مفردات`
                : `মোট ${translationResult.wordGlossary.length}টি পদ`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {translationResult.wordGlossary.map((token, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] hover:border-[#0F3D34]/40 transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-amiri text-xl font-bold text-[#0F3D34]" dir="rtl">
                    {token.arabic}
                  </span>
                  {token.grammarRole && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF3E3] text-[#14241F] border border-[#E6DAC0] font-arabic font-semibold tracking-wide" dir="rtl">
                      {formatArabicGrammarRole(token.grammarRole)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#2C3A34] font-medium">
                  {token.bengali}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contextual & Rhetorical Notes Card */}
      {translationResult?.contextNotes && (
        <div className="p-4 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-xs sm:text-sm text-[#4F5D57] leading-relaxed flex items-start gap-2.5">
          <DynamicIdeaIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#14241F] mr-1.5">
              {isEn ? 'Linguistic & Contextual Nuance:' : isAr ? 'لطيفة لغوية وسياقية:' : 'ভাষাগত ও প্রাসঙ্গিক টিকা:'}
            </span>
            <span>{translationResult.contextNotes}</span>
          </div>
        </div>
      )}

      {/* Curated Sample Arabic Phrases for Quick Translation */}
      <div className="space-y-2">
        <span className="text-xs text-[#5B6862] flex items-center gap-1.5 font-semibold">
          <UploadedBookOpenIcon className="w-4 h-4" />
          <span>
            {isEn
              ? 'Curated Classical Arabic Phrases for Instant Exploration:'
              : isAr
              ? 'أمثلة ونماذج عربية فصيحة للتجربة الفورية:'
              : 'অনুশীলনের জন্য তাৎক্ষণিক ক্লাসিক্যাল আরবি নমুনা বাক্য:'}
          </span>
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {samplePhrases.map((phrase, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSourceText(phrase.arabic);
                handleTranslate(phrase.arabic);
              }}
              className="p-3 rounded-xl bg-[#FAF3E3] hover:bg-[#F4EBD4] border border-[#E6DAC0] hover:border-[#0F3D34]/40 text-left transition-all group flex flex-col justify-between cursor-pointer"
            >
              <span className="text-[11px] text-[#0F3D34] font-bold mb-1">
                {phrase.title}
              </span>
              <span className="font-amiri text-lg font-bold text-[#14241F] group-hover:text-[#0F3D34] block text-right" dir="rtl">
                {phrase.arabic}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
