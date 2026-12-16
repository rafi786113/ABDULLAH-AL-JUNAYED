/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { TAJWEED_RULES, TajweedRule } from '../utils/tajweed';
import { ExplanationLanguage } from '../types/grammar';

interface QuranTajweedLegendModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: ExplanationLanguage;
  selectedRule?: TajweedRule | null;
}

export const QuranTajweedLegendModal: React.FC<QuranTajweedLegendModalProps> = ({
  isOpen,
  onClose,
  language = 'bn',
  selectedRule,
}) => {
  if (!isOpen) return null;

  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const rulesList = Object.values(TAJWEED_RULES);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14241F]/55 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 flex items-center justify-center text-[#0F3D34]">
              <UploadedBookOpenIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#14241F] font-serif">
                {isBn ? 'সহীহ তাজভীদ কালার রুলস গাইড' : isAr ? 'دليل أحكام التجويد الملونة' : 'Verified Tajweed Color Rules Guide'}
              </h3>
              <p className="text-xs text-[#5B6862]">
                {isBn
                  ? 'হাফ্স ‘আন ‘আসিম এর নির্ভরযোগ্য কেরাত অনুযায়ী হরকতের রঙ ও পরিমাপ'
                  : isAr
                  ? 'وفق رواية حفص عن عاصم المعتمدة في مصاحف التجويد'
                  : 'Based on verified Hafs \'an \'Asim recitation & Tajweed Mushaf standards'}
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

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3.5 divide-y divide-[#E6DAC0]">
          {rulesList.map((r) => {
            const isHighlighted = selectedRule?.code === r.code;

            return (
              <div
                key={r.id}
                className={`pt-3.5 first:pt-0 p-3 rounded-2xl transition-all ${
                  isHighlighted ? 'bg-[#F5E0A9]/60 border border-[#C99B3B]' : 'hover:bg-[#FAF3E3]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2.5">
                    {/* Color Swatch */}
                    <span
                      className="w-4 h-4 rounded-full shadow-xs shrink-0 border border-[#14241F]/15"
                      style={{ backgroundColor: r.colorHex }}
                    />
                    <h4 className="text-sm font-bold text-[#14241F] flex items-center gap-2">
                      <span className="font-amiri text-base text-[#0F3D34]" dir="rtl">{r.nameArabic}</span>
                      <span className="text-[#9AA59F] font-normal">|</span>
                      <span>{isBn ? r.nameBangla : r.nameEnglish}</span>
                    </h4>
                  </div>

                  {r.duration && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E3] border border-[#E6DAC0] text-xs font-semibold text-[#0F3D34]">
                      {r.duration}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#4F5D57] leading-relaxed mb-1.5 pl-6.5">
                  {isBn ? r.descriptionBn : isAr ? r.descriptionAr : r.descriptionEn}
                </p>

                {r.exampleArabic && (
                  <div className="pl-6.5 flex items-center gap-2 text-xs text-[#5B6862]">
                    <span className="text-[11px] text-[#6B7872]">
                      {isBn ? 'উদাহরণ:' : isAr ? 'مثال:' : 'Example:'}
                    </span>
                    <span className={`font-amiri text-base px-2.5 py-0.5 rounded bg-[#FFFDF8] border border-[#E6DAC0] ${r.tailwindClass}`} dir="rtl">
                      {r.exampleArabic}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between text-xs text-[#5B6862]">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0F3D34] shrink-0" />
            <span>{isBn ? 'তিলাওয়াতের সময় যে কোনো রঙিন হরফে ক্লিক করে তাৎক্ষণিক নিয়ম জানা যাবে।' : 'Click any colored letter in the Quran to inspect its exact Tajweed rule.'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold transition-all cursor-pointer shrink-0"
          >
            {isBn ? 'ঠিক আছে' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
