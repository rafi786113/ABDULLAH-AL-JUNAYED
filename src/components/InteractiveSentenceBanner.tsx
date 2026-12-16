/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { speakArabic } from '../utils/speech';
import { MorphologicalBreakdown, ExplanationLanguage } from '../types/grammar';
import { TRANSLATIONS } from '../utils/translations';

interface InteractiveSentenceBannerProps {
  diacritizedText: string;
  sentenceType: string;
  summary: string;
  words: MorphologicalBreakdown[];
  selectedWordIndex: number | null;
  onSelectWord: (index: number) => void;
  language?: ExplanationLanguage;
  onTranslate?: () => void;
}

export const InteractiveSentenceBanner: React.FC<InteractiveSentenceBannerProps> = React.memo(({
  diacritizedText,
  sentenceType,
  summary,
  words,
  selectedWordIndex,
  onSelectWord,
  language = 'en',
  onTranslate,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandSummary, setExpandSummary] = useState(false);
  const t = TRANSLATIONS[language];

  const handlePlay = () => {
    setIsPlaying(true);
    speakArabic(diacritizedText, () => setIsPlaying(false));
  };

  return (
    <div
      className="rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] p-4 sm:p-5 shadow-sm"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 pb-2.5 border-b border-[#E6DAC0]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#0F3D34] shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-[#14241F] truncate">
            {t.vocalizedTextTitle}
          </span>
          {sentenceType && (
            <span
              className="px-2.5 py-0.5 rounded-full bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F] text-xs font-amiri font-bold"
              dir="rtl"
            >
              {sentenceType}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onTranslate && (
            <button
              type="button"
              onClick={onTranslate}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0F3D34]/10 hover:bg-[#0F3D34]/15 text-[#0F3D34] border border-[#0F3D34]/25 text-xs font-semibold transition-colors cursor-pointer ${
                language === 'bn' ? 'font-bengali' : ''
              }`}
            >
              <DynamicIdeaIcon className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span>
                {language === 'bn'
                  ? 'বাংলা অনুবাদ'
                  : language === 'ar'
                  ? 'ترجمة النص'
                  : 'Translate'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePlay}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FDF3DC] hover:bg-[#F7E5B4] text-[#8C5D0F] border border-[#DFC075] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'animate-pulse text-[#0F3D34]' : ''}`} />
            <span>{t.listenAll}</span>
          </button>
        </div>
      </div>

      {/* Interactive Clickable Words */}
      <div className="py-1.5 flex flex-wrap gap-2 sm:gap-2.5 items-center justify-center sm:justify-start" dir="rtl">
        {(words || []).map((w, idx) => {
          const isSelected = selectedWordIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectWord(idx)}
              className={`font-amiri text-xl sm:text-2xl px-3.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold shadow-md scale-105'
                  : 'bg-[#FFFDF8] hover:bg-[#F4EBD4] text-[#14241F] hover:text-[#0F3D34] border-[#E6DAC0] hover:border-[#0F3D34]/40'
              }`}
              title={`Click to inspect (${w.cleanWord})`}
            >
              {w.word}
            </button>
          );
        })}
      </div>

      {/* Summary Bar */}
      {summary && (
        <div
          onClick={() => summary.length > 110 && setExpandSummary(!expandSummary)}
          className={`mt-3.5 px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-xs text-[#2C3A34] leading-relaxed flex items-start gap-2 ${
            summary.length > 110 ? 'cursor-pointer hover:border-[#C99B3B] transition-colors' : ''
          }`}
        >
          <DynamicIdeaIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B47D1E]" />
          <div className="min-w-0 flex-1">
            <span className="font-bold text-[#8C5D0F] mr-1.5">{t.overallSummary}</span>
            <span className={expandSummary ? '' : 'line-clamp-2'}>{summary}</span>
          </div>
        </div>
      )}
    </div>
  );
});
