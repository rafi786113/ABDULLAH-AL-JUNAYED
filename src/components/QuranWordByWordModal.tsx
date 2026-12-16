/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Volume2, ArrowRight } from 'lucide-react';
import { speakArabic } from '../utils/speech';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { ExplanationLanguage } from '../types/grammar';

export interface QuranWordEntry {
  wordIndex: number;
  location?: string;
  textArabic: string;
  transliteration?: string;
  translationEn?: string;
  translationBn?: string;
  isEndChar?: boolean;
}

interface QuranWordByWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  surahNameBangla: string;
  surahNameEnglish: string;
  fullArabicText: string;
  words: QuranWordEntry[];
  language?: ExplanationLanguage;
  onAnalyzeWord?: (wordText: string) => void;
  onAnalyzeWholeAyah?: (ayahText: string) => void;
}

export const QuranWordByWordModal: React.FC<QuranWordByWordModalProps> = ({
  isOpen,
  onClose,
  surahNumber,
  ayahNumber,
  surahNameArabic,
  surahNameBangla,
  surahNameEnglish,
  fullArabicText,
  words = [],
  language = 'bn',
  onAnalyzeWord,
  onAnalyzeWholeAyah,
}) => {
  if (!isOpen) return null;

  const isBn = language === 'bn';
  const isAr = language === 'ar';

  // Filter out pure verse ending markers (like ۝) for the word breakdown cards
  const validWords = words.filter((w) => !w.isEndChar && w.textArabic.trim().length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14241F]/55 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3]">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-[#0F3D34] text-white font-mono text-xs font-bold">
              {surahNumber}:{ayahNumber}
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#14241F] flex items-center gap-2">
                <span className="font-amiri text-lg text-[#0F3D34]" dir="rtl">{surahNameArabic}</span>
                <span className="text-[#9AA59F] font-normal">|</span>
                <span>{isBn ? surahNameBangla : surahNameEnglish}</span>
              </h3>
              <p className="text-xs text-[#5B6862]">
                {isBn
                  ? 'শব্দে শব্দে অর্থ ও ব্যাকরণ বিশ্লেষণ (Word-by-Word Translation)'
                  : isAr
                  ? 'ترجمة كل كلمة على حدة مع التفصيل الصرفي'
                  : 'Word-by-word literal translation & morphological inspection'}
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

        {/* Full Ayah Banner */}
        <div className="p-4 sm:p-5 bg-[#FAF3E3]/70 border-b border-[#E6DAC0] text-center space-y-2">
          <p className="font-amiri text-2xl sm:text-3xl text-[#14241F] leading-loose" dir="rtl">
            {fullArabicText}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => speakArabic(fullArabicText)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[#14241F] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span>{isBn ? 'সম্পূর্ণ আয়াত শুনুন' : 'Listen Full Ayah'}</span>
            </button>
            {onAnalyzeWholeAyah && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAnalyzeWholeAyah(fullArabicText);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <DynamicIdeaIcon className="w-3.5 h-3.5" />
                <span>{isBn ? 'পূর্ণাঙ্গ তারকীব বিশ্লেষণ' : 'Full Ayah Tarkib Analysis'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Word-by-Word Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" dir="rtl">
            {validWords.map((word, idx) => {
              const meaning = isBn
                ? (word.translationBn || word.translationEn)
                : (word.translationEn || word.translationBn);

              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#0F3D34]/50 transition-all flex flex-col justify-between text-center group relative shadow-xs"
                  dir="ltr"
                >
                  <div className="space-y-1.5">
                    {/* Location index badge */}
                    <div className="flex items-center justify-between text-[10px] text-[#6B7872]">
                      <span className="font-mono">#{idx + 1}</span>
                      {word.location && <span className="font-mono text-[#8A948E]">{word.location}</span>}
                    </div>

                    {/* Word in Classical Arabic */}
                    <p className="font-amiri text-2xl sm:text-3xl font-bold text-[#0F3D34] group-hover:text-[#165347] transition-colors py-1" dir="rtl">
                      {word.textArabic}
                    </p>

                    {/* Transliteration */}
                    {word.transliteration && (
                      <p className="text-[11px] font-medium text-[#5B6862] italic">
                        {word.transliteration}
                      </p>
                    )}

                    {/* Literal Meaning */}
                    <p className={`text-xs sm:text-sm font-semibold text-[#14241F] pt-1 border-t border-[#E6DAC0] leading-snug ${isBn ? 'font-bengali' : ''}`}>
                      {meaning || '—'}
                    </p>
                  </div>

                  {/* Word Action Row */}
                  <div className="mt-3 pt-2 border-t border-[#E6DAC0] flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakArabic(word.textArabic)}
                      className="p-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#EFE6D2] border border-[#E6DAC0] text-[#5B6862] hover:text-[#0F3D34] transition-colors cursor-pointer"
                      title={isBn ? 'শব্দটির উচ্চারণ শুনুন' : 'Pronounce word'}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {onAnalyzeWord && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onAnalyzeWord(word.textArabic);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#0F3D34]/10 hover:bg-[#0F3D34] text-[#0F3D34] hover:text-white border border-[#0F3D34]/25 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                        title={isBn ? 'শব্দটির তাহকীক ও ছরফ বিশ্লেষণ করুন' : 'Analyze morphology of this word'}
                      >
                        <DynamicIdeaIcon className="w-3 h-3" />
                        <span>{isBn ? 'তাহকীক' : 'Tahqiq'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between text-xs text-[#5B6862]">
          <span>{validWords.length} {isBn ? 'টি শব্দ পাওয়া গেছে' : 'words in this verse'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold transition-all cursor-pointer"
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
