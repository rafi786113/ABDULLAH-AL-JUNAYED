/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, BookMarked, GraduationCap } from 'lucide-react';
import {
  THULATHI_MUJARRAD_ABWAB,
  MAZID_ABWAB,
  SARF_GLOSSARY,
  ClassicalBaabInfo,
} from '../data/classicalAbwab';
import { ExplanationLanguage } from '../types/grammar';

interface ClassicalAbwabModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: ExplanationLanguage;
}

export const ClassicalAbwabModal: React.FC<ClassicalAbwabModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
}) => {
  const [activeTab, setActiveTab] = useState<'thulathi' | 'mazid' | 'glossary'>('thulathi');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#14241F]/55 flex items-center justify-center p-3 sm:p-6">
      <div
        className="w-full max-w-4xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6DAC0] flex items-center justify-between bg-[#FAF3E3]">
          <div className="flex items-center gap-2.5 text-[#0F3D34] font-bold text-base sm:text-lg">
            <BookMarked className="w-5 h-5 text-[#B47D1E]" />
            <span>
              {language === 'bn'
                ? 'আব্বাবের বিশ্বকোষ ও সরফের পরিভাষাসমূহ (Classical Abwab Reference)'
                : language === 'ar'
                ? 'موسوعة أبواب الصرف ومصطلحات النحو'
                : 'Encyclopedia of Classical Abwab & Grammar Terminology'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-3 bg-[#FFFDF8] border-b border-[#E6DAC0] text-xs sm:text-sm overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('thulathi')}
            className={`px-4 py-2 rounded-xl font-medium transition-all shrink-0 cursor-pointer ${
              activeTab === 'thulathi'
                ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                : 'text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3]'
            }`}
          >
            {language === 'bn'
              ? 'সুলাছী মুজাররাদের ৬টি বাব'
              : language === 'ar'
              ? 'أبواب الثلاثي المجرد الستة'
              : '6 Thulathi Mujarrad Doors'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mazid')}
            className={`px-4 py-2 rounded-xl font-medium transition-all shrink-0 cursor-pointer ${
              activeTab === 'mazid'
                ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                : 'text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3]'
            }`}
          >
            {language === 'bn'
              ? 'সুলাছী মাযীদের বাবসমূহ'
              : language === 'ar'
              ? 'أبواب الثلاثي المزيد فيه'
              : 'Mazid Feeh Forms (II - X)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('glossary')}
            className={`px-4 py-2 rounded-xl font-medium transition-all shrink-0 cursor-pointer ${
              activeTab === 'glossary'
                ? 'bg-[#0F3D34] text-white font-bold shadow-sm'
                : 'text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3]'
            }`}
          >
            {language === 'bn'
              ? 'পরিভাষার পরিচয় (সিগাহ, বহস, বাব, মাসদার)'
              : language === 'ar'
              ? 'دليل المصطلحات (صيغة، بحث، باب، مصدر)'
              : 'Terms Glossary (Sighah, Bahath, Baab, Masdar)'}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {activeTab === 'thulathi' && (
            <div className="space-y-4">
              {/* Mnemonic Poetry Box */}
              <div className="p-4 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-center">
                <span className="text-xs text-[#8C5D0F] font-semibold block mb-1">
                  {language === 'bn'
                    ? 'সুলাছী মুজাররাদের হরকত মনে রাখার বিখ্যাত ছন্দযুক্ত কবিতা (ইবনে মালিক রহ.):'
                    : 'Classical mnemonic verse for Thulathi Mujarrad stem vowels (Ibn Malik):'}
                </span>
                <p className="font-amiri text-xl sm:text-2xl font-bold text-[#14241F] tracking-wide" dir="rtl">
                  «فَتْحُ ضَمٍّ، فَتْحُ كَسْرٍ، فَتْحَتَانْ ... كَسْرُ فَتْحٍ، ضَمُّ ضَمٍّ، كَسْرَتَانْ»
                </p>
                <span className="text-[11px] text-[#5B6862] block mt-1">
                  {language === 'bn'
                    ? '(১ম: ফাতহ-যাম [নাসারা], ২য়: ফাতহ-কাসর [যারাবা], ৩য়: দুই ফাতহ [ফাতাহা], ৪র্থ: কাসর-ফাতহ [আলিমা], ৫ম: দুই যাম [কারুমা], ৬ষ্ঠ: দুই কাসর [হাসিবা])'
                    : '(1: Fat-ha/Damm [Nasara], 2: Fat-ha/Kasr [Daraba], 3: Two Fat-has [Fataha], 4: Kasr/Fat-ha [Alima], 5: Two Damms [Karuma], 6: Two Kasrs [Hasiba])'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {THULATHI_MUJARRAD_ABWAB.map((baab: ClassicalBaabInfo) => (
                  <div
                    key={baab.id}
                    className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-[#E6DAC0] pb-2">
                      <div>
                        <span className="font-amiri text-lg font-bold text-[#0F3D34] block" dir="rtl">
                          {baab.name}
                        </span>
                        <span className="text-xs text-[#5B6862]">
                          {language === 'bn' ? baab.nameBn : baab.nameEn}
                        </span>
                      </div>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E8F4EF] text-[#0F3D34] border border-[#B6DEC9]">
                        {baab.mnemonic}
                      </span>
                    </div>

                    <div className="text-xs text-[#2C3A34] space-y-1.5">
                      <div>
                        <span className="text-[#5B6862]">Template: </span>
                        <span className="font-amiri text-base font-bold text-[#14241F]" dir="rtl">{baab.pattern}</span>
                      </div>
                      <div>
                        <span className="text-[#5B6862]">Stem Vowels: </span>
                        <span>Past: {baab.pastVowel} | Present: {baab.presentVowel}</span>
                      </div>
                      <div>
                        <span className="text-[#5B6862]">Examples: </span>
                        <span className="font-amiri text-sm text-[#14241F]" dir="rtl">{baab.examplePast} ← {baab.examplePresent}</span>
                      </div>
                      <div>
                        <span className="text-[#5B6862]">Masdar: </span>
                        <span className="font-amiri text-sm text-[#2C3A34]" dir="rtl">{baab.exampleMasdar}</span>
                      </div>
                      <div className="text-[#4F5D57] pt-1 text-[11px] border-t border-[#E6DAC0]">
                        <span className="text-[#8C5D0F] font-medium">Significance: </span>
                        {language === 'bn' ? baab.commonMeaningBn : baab.commonMeaningEn}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'mazid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {MAZID_ABWAB.map((baab: ClassicalBaabInfo) => (
                <div
                  key={baab.id}
                  className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between border-b border-[#E6DAC0] pb-2">
                    <div>
                      <span className="font-amiri text-lg font-bold text-[#0F3D34] block" dir="rtl">
                        {baab.name}
                      </span>
                      <span className="text-xs text-[#5B6862]">
                        {language === 'bn' ? baab.nameBn : baab.nameEn}
                      </span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#FFFDF8] text-[#4F5D57] border border-[#E6DAC0]">
                      {baab.category}
                    </span>
                  </div>

                  <div className="text-xs text-[#2C3A34] space-y-1.5">
                    <div>
                      <span className="text-[#5B6862]">Conjugation: </span>
                      <span className="font-amiri text-base font-bold text-[#14241F]" dir="rtl">{baab.pattern}</span>
                    </div>
                    <div>
                      <span className="text-[#5B6862]">Augmentation: </span>
                      <span>{baab.mnemonic}</span>
                    </div>
                    <div>
                      <span className="text-[#5B6862]">Examples: </span>
                      <span className="font-amiri text-sm text-[#14241F]" dir="rtl">{baab.examplePast} ← {baab.examplePresent}</span>
                    </div>
                    <div>
                      <span className="text-[#5B6862]">Masdar: </span>
                      <span className="font-amiri text-sm text-[#5B358C]" dir="rtl">{baab.exampleMasdar}</span>
                    </div>
                    <div className="text-[#4F5D57] pt-1 text-[11px] border-t border-[#E6DAC0]">
                      <span className="text-[#8C5D0F] font-medium">Meanings: </span>
                      {language === 'bn' ? baab.commonMeaningBn : baab.commonMeaningEn}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'glossary' && (
            <div className="space-y-3">
              {SARF_GLOSSARY.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-1.5"
                >
                  <h4 className="font-bold text-[#0F3D34] text-base flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#B47D1E]" />
                    {item.term}
                  </h4>
                  <p className="text-sm text-[#14241F] leading-relaxed font-arabic" dir="rtl">
                    {item.arabicDesc}
                  </p>
                  <p className="text-xs text-[#4F5D57] font-medium">
                    {language === 'bn' ? item.bengaliDesc : item.englishDesc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAF3E3] border-t border-[#E6DAC0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {language === 'bn' ? 'বন্ধ করুন' : language === 'ar' ? 'إغلاق' : 'Close Reference'}
          </button>
        </div>
      </div>
    </div>
  );
};
