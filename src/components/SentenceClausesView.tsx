/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SentenceClauseIrab, ExplanationLanguage } from '../types/grammar';
import { GitCommit } from 'lucide-react';
import { TRANSLATIONS } from '../utils/translations';

interface SentenceClausesViewProps {
  clauses?: SentenceClauseIrab[];
  language?: ExplanationLanguage;
}

export const SentenceClausesView: React.FC<SentenceClausesViewProps> = React.memo(({
  clauses,
  language = 'en',
}) => {
  if (!clauses || clauses.length === 0) return null;
  const t = TRANSLATIONS[language];

  return (
    <div className="rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] p-5 shadow-sm" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E6DAC0]">
        <GitCommit className="w-4 h-4 text-[#B47D1E]" />
        <h3 className={`font-semibold text-sm text-[#14241F] ${language === 'bn' ? 'font-bengali' : ''}`}>
          {t.clauseTitle}
        </h3>
      </div>

      <div className="space-y-3">
        {clauses.map((item, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-amiri text-lg font-bold text-[#0F3D34]" dir="rtl">
                  «{item.clause}»
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-[#FAF3E3] text-[#4F5D57] border border-[#E6DAC0]">
                  {item.clauseType}
                </span>
              </div>
              <p className={`text-xs text-[#5B6862] leading-relaxed ${language === 'bn' ? 'font-bengali' : ''}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
                {item.reason}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-xs px-3 py-1 rounded-full font-medium border ${
                  item.hasPosition
                    ? 'bg-[#E8F4EF] text-[#0F3D34] border-[#B6DEC9]'
                    : 'bg-[#FAF3E3] text-[#5B6862] border-[#E6DAC0]'
                }`}
              >
                {item.hasPosition ? t.hasPosition : t.noPosition}
              </span>
              <span className="text-xs text-[#8C5D0F] font-semibold bg-[#FDF3DC] px-2.5 py-1 rounded-lg border border-[#DFC075]">
                {item.irabPosition}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
