/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MorphologicalBreakdown, ExplanationLanguage } from '../types/grammar';
import {
  Volume2,
  Copy,
  Check,
  Layers,
  GitBranch,
  ArrowLeftRight,
  Component,
} from 'lucide-react';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { speakArabic } from '../utils/speech';
import { TRANSLATIONS } from '../utils/translations';
import { copyTextToClipboard } from '../utils/clipboard';

interface AnalysisCardProps {
  wordData: MorphologicalBreakdown;
  index: number;
  isSelected?: boolean;
  onSelect?: (index: number) => void;
  language?: ExplanationLanguage;
  onOpenExplainWhy?: (word: MorphologicalBreakdown) => void;
  isDeeperMode?: boolean;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = React.memo(({
  wordData,
  index,
  isSelected = false,
  onSelect,
  language = 'en',
  onOpenExplainWhy,
  isDeeperMode = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [localDeeper, setLocalDeeper] = useState<boolean>(false);
  const showDeeper = isDeeperMode || localDeeper;
  const t = TRANSLATIONS[language];

  const handleCopy = () => {
    const textToCopy = `
【${wordData.word} - ${wordData.cleanWord}】
${t.tahqiqTitle}:
- ${t.fieldSighah}: ${wordData.sighah}
- ${t.fieldBahath}: ${wordData.bahath}
- ${t.fieldBaab}: ${wordData.baab}
- ${t.fieldMasdar}: ${wordData.masdar} ${wordData.masdarType ? `(${wordData.masdarType})` : ''}
- ${t.fieldMaddah}: ${wordData.maddah || wordData.root}
- ${t.fieldJins}: ${wordData.jins || wordData.rootClassification}
${wordData.meaning ? `- ${t.fieldMeaning}: ${wordData.meaning}\n` : ''}- ${t.fieldMizan}: ${wordData.mizanSarfi}
${wordData.morphophonemicChange ? `- ${t.fieldMorphophonemics} ${wordData.morphophonemicChange}\n` : ''}- ${t.fieldIrabRole}: ${wordData.irabRole}
- ${t.fieldDetailedIrab}: ${wordData.irabFull}
${wordData.subtleNote ? `- ${t.fieldSubtleNote} ${wordData.subtleNote}` : ''}
    `.trim();

    void copyTextToClipboard(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlayingAudio(true);
    speakArabic(wordData.word, () => setIsPlayingAudio(false));
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'فعل':
        return 'bg-[#E8F4EF] border-[#B6DEC9] text-[#0F3D34]';
      case 'اسم':
        return 'bg-[#EBF3FA] border-[#BDD6EE] text-[#1E4E79]';
      case 'حرف':
        return 'bg-[#F3EEFA] border-[#D5C3ED] text-[#5B358C]';
      default:
        return 'bg-[#FAF3E3] border-[#E6DAC0] text-[#4F5D57]';
    }
  };

  const getCaseBadge = (caseType: string) => {
    switch (caseType) {
      case 'مرفوع':
        return 'bg-[#EBF3FA] border-[#BDD6EE] text-[#1E4E79]';
      case 'منصوب':
        return 'bg-[#FDF3DC] border-[#DFC075] text-[#8C5D0F]';
      case 'مجرور':
        return 'bg-[#FCECEE] border-[#EFC2C8] text-[#9F2433]';
      case 'مجزوم':
        return 'bg-[#E8F4EF] border-[#B6DEC9] text-[#0F5E54]';
      case 'مبني':
        return 'bg-[#EEF0FA] border-[#C5CBF0] text-[#35408C]';
      default:
        return 'bg-[#FAF3E3] border-[#E6DAC0] text-[#4F5D57]';
    }
  };

  return (
    <div
      onClick={() => onSelect?.(index)}
      className={`relative rounded-2xl border transition-colors duration-200 overflow-hidden text-right ${
        isSelected
          ? 'bg-[#FFFDF8] border-[#B47D1E] shadow-lg ring-2 ring-[#DFC075]/50'
          : 'bg-[#FAF3E3] hover:bg-[#F7EEDB] border-[#E6DAC0] hover:border-[#DFC075] shadow-sm'
      }`}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Top Word Showcase Header */}
      <div className="px-4 py-3.5 border-b border-[#E6DAC0] bg-[#FFFDF8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-7 h-7 rounded-full bg-[#0F3D34] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-amiri text-2xl sm:text-3xl font-bold text-[#14241F] tracking-wide leading-none" dir="rtl">
                {wordData.word}
              </span>
              {wordData.cleanWord !== wordData.word && (
                <span className="text-[#6B7872] text-xs font-arabic" dir="rtl">
                  ({wordData.cleanWord})
                </span>
              )}
            </div>
            {wordData.subType && (
              <span className="text-[11px] text-[#5B6862] font-amiri block mt-0.5" dir="rtl">
                {wordData.subType}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {/* Explain Why Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenExplainWhy?.(wordData);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FDF3DC] hover:bg-[#F7E5B4] border border-[#DFC075] text-[#8C5D0F] transition-colors cursor-pointer active:scale-95"
            title={language === 'bn' ? 'কেন এই নিয়ম ও ই\'রাব? বিস্তারিত ব্যাকরণিক কারণ দেখুন' : 'Explain Why this grammatical rule applies'}
          >
            <DynamicIdeaIcon className="w-3.5 h-3.5 text-[#B47D1E]" />
            <span>
              {language === 'bn' ? 'কেন?' : language === 'ar' ? 'لماذا؟' : 'Why?'}
            </span>
          </button>

          <span className={`px-2.5 py-1 rounded-full border text-xs font-amiri font-bold ${getTypeBadge(wordData.wordType)}`} dir="rtl">
            {wordData.wordType}
          </span>

          {wordData.irabCase && (
            <span className={`px-2.5 py-1 rounded-full border text-xs font-amiri font-bold ${getCaseBadge(wordData.irabCase)}`} dir="rtl">
              {wordData.irabCase}
            </span>
          )}

          {/* Sound button */}
          <button
            type="button"
            onClick={handlePlayAudio}
            title={t.listenWord}
            aria-label={t.listenWord}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#FAF3E3] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#2C3A34] hover:text-[#0F3D34] transition-colors cursor-pointer"
          >
            <Volume2 className={`w-4 h-4 ${isPlayingAudio ? 'animate-pulse text-[#0F3D34]' : ''}`} />
          </button>

          {/* Copy button */}
          <button
            type="button"
            onClick={handleCopy}
            title={t.copyWord}
            aria-label={t.copyWord}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#FAF3E3] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#2C3A34] hover:text-[#14241F] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#0F3D34]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3.5">
        {/* تحقيقات الألفاظ Header + Inline Meaning */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6DAC0]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B47D1E]" />
            <h4 className={`font-bold text-xs sm:text-sm text-[#0F3D34] ${language === 'bn' ? 'font-bengali' : ''}`}>
              {t.tahqiqTitle}
            </h4>
          </div>
          {wordData.meaning && (
            <div className={`px-2.5 py-1 rounded-lg bg-[#FDF3DC] border border-[#DFC075] text-xs ${language === 'bn' ? 'font-bengali' : ''}`}>
              <span className="text-[#8C5D0F] font-semibold mr-1">{t.fieldMeaning}:</span>
              <span className="text-[#14241F] font-bold">{wordData.meaning}</span>
            </div>
          )}
        </div>

        {/* Concise Compound Component Strip (e.g., وَ + أَنْتُمْ / رَبَّـ + ـهُ) */}
        {Array.isArray(wordData.cliticDecomposition) && wordData.cliticDecomposition.length >= 2 && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-xs">
            <span className="text-[#5B6862] font-medium shrink-0">
              {language === 'bn' ? 'গঠন:' : language === 'ar' ? 'التركيب اللفظي:' : 'Parts:'}
            </span>
            {wordData.cliticDecomposition.map((c, cIdx) => (
              <span
                key={cIdx}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#FAF3E3] border border-[#E6DAC0]"
              >
                <span className="font-amiri font-bold text-[#0F3D34] text-base leading-none" dir="rtl">
                  {c.part}
                </span>
                <span className={`text-[#4F5D57] text-[11px] leading-tight ${language === 'bn' ? 'font-bengali' : ''}`}>
                  ({c.meaning})
                </span>
              </span>
            ))}
          </div>
        )}

        {/* 1. Primary Tahqiq Matrix: الصيغة، البحث، الباب، المصدر */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* 1. الصيغة (Sighah) */}
          <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#DFC075]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8C5D0F] font-semibold mb-1.5 leading-snug">
              <UploadedBookOpenIcon className="w-3.5 h-3.5 shrink-0" />
              <span className={language === 'bn' ? 'font-bengali' : ''}>{t.fieldSighah}</span>
            </div>
            <p className="text-[#14241F] font-bold text-sm sm:text-base leading-snug font-amiri text-right" dir="rtl">
              {wordData.sighah || (wordData.wordType === 'حرف' ? 'حرف مبني (لا صيغة له)' : '—')}
            </p>
          </div>

          {/* 2. البحث (Bahath) */}
          <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#BDD6EE]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#1E4E79] font-semibold mb-1.5 leading-snug">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span className={language === 'bn' ? 'font-bengali' : ''}>{t.fieldBahath}</span>
            </div>
            <p className="text-[#14241F] font-bold text-sm sm:text-base leading-snug font-amiri text-right" dir="rtl">
              {wordData.bahath || (wordData.wordType === 'حرف' ? 'بحث الحروف المبنية' : '—')}
            </p>
          </div>

          {/* 3. الباب (Baab) */}
          <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#B6DEC9]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#0F3D34] font-semibold mb-1.5 leading-snug">
              <GitBranch className="w-3.5 h-3.5 shrink-0" />
              <span className={language === 'bn' ? 'font-bengali' : ''}>{t.fieldBaab}</span>
            </div>
            <p className="text-[#14241F] font-bold text-sm sm:text-base leading-snug font-amiri text-right" dir="rtl">
              {wordData.baab || 'لا باب له'}
            </p>
            {wordData.baabMeaning && (
              <span className={`text-[11px] text-[#0F5E54] block mt-0.5 leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>
                {wordData.baabMeaning}
              </span>
            )}
          </div>

          {/* 4. المصدر (Masdar) */}
          <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D5C3ED]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#5B358C] font-semibold mb-1.5 leading-snug">
              <DynamicIdeaIcon className="w-3.5 h-3.5 shrink-0" />
              <span className={language === 'bn' ? 'font-bengali' : ''}>{t.fieldMasdar}</span>
            </div>
            <p className="text-[#14241F] font-amiri font-bold text-sm sm:text-base leading-snug text-right" dir="rtl">
              {wordData.masdar || 'لا مصدر له'}
            </p>
            {wordData.masdarType && wordData.masdarType !== '—' && (
              <span className="text-[11px] text-[#5B358C] block font-amiri text-right leading-snug mt-0.5" dir="rtl">
                {wordData.masdarType}
              </span>
            )}
          </div>
        </div>

        {/* 2. Secondary Tahqiq Matrix: Maddah, Jins, Mizan Sarfi, Meaning */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className={`text-[11px] text-[#6B7872] block mb-1 leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>{t.fieldMaddah}</span>
            <span className="font-amiri text-sm sm:text-base font-bold text-[#8C5D0F] tracking-wider block leading-snug text-right" dir="rtl">
              {wordData.maddah || wordData.root?.replace(/-/g, '+') || 'لا مادة له'}
            </span>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className={`text-[11px] text-[#6B7872] block mb-1 leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>{t.fieldJins}</span>
            <span className="font-amiri font-bold text-sm sm:text-base text-[#0F3D34] block leading-snug text-right" dir="rtl">
              {wordData.jins || wordData.rootClassification || 'صحيح سالم'}
            </span>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className={`text-[11px] text-[#6B7872] block mb-1 leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>{t.fieldMizan}</span>
            <span className="font-amiri text-sm sm:text-base font-bold text-[#0F3D34] block leading-snug text-right" dir="rtl">
              {wordData.mizanSarfi || '—'}
            </span>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0]">
            <span className={`text-[11px] text-[#6B7872] block mb-1 leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>{t.fieldMeaning}</span>
            <span className={`text-xs sm:text-sm font-bold text-[#14241F] block leading-snug ${language === 'bn' ? 'font-bengali' : ''}`}>
              {wordData.meaning || (language === 'bn' ? 'প্রসঙ্গানুযায়ী অর্থ' : language === 'ar' ? 'المعنى السياقي' : 'Contextual meaning')}
            </span>
          </div>
        </div>

        {/* Toggle Deeper Analysis Bar */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLocalDeeper(!localDeeper);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FDF3DC] border border-[#DFC075] text-xs font-bold text-[#0F3D34] transition-all cursor-pointer active:scale-95"
          >
            <DynamicIdeaIcon className="w-3.5 h-3.5 text-[#B47D1E]" />
            <span>
              {showDeeper
                ? (language === 'bn' ? 'সংক্ষিপ্ত তাহকীক দেখুন ▴' : language === 'ar' ? 'عرض التحقيق الموجز ▴' : 'Show Compact Tahqiq ▴')
                : (language === 'bn' ? 'গভীর বিশ্লেষণ দেখুন (তালীল, ইব্দাল ও রূপতাত্ত্বিক বৃক্ষ) ▾' : language === 'ar' ? 'عرض التحليل المعمق (الإعلال وشجرة الصرف) ▾' : 'View Deeper Analysis (Tree & Ibdal) ▾')}
            </span>
          </button>
          <span className="text-[11px] text-[#6B7872] hidden sm:inline">
            {showDeeper ? (language === 'bn' ? 'পূর্ণ বিবরণ সক্রিয়' : 'Full depth active') : (language === 'bn' ? 'সহজ ও স্পষ্ট রূপ' : 'Clean & concise')}
          </span>
        </div>

        {/* Deeper Scholarly Analysis Layers (Expanded when Deeper Mode is active) */}
        {showDeeper && (
          <div className="space-y-4 pt-3 border-t border-[#E6DAC0] animate-fadeIn">
            {/* Subtle Transformations: الإعلال والإبدال والنقل والحذف */}
            {wordData.morphophonemicChange && (
              <div className="p-4 rounded-xl bg-[#FDF3DC] border border-[#DFC075]">
                <div className="flex items-center gap-1.5 text-xs text-[#8C5D0F] font-bold mb-1.5">
                  <ArrowLeftRight className="w-4 h-4 text-[#B47D1E]" />
                  <span>{t.fieldMorphophonemics}</span>
                </div>
                <p className="text-sm text-[#14241F] leading-relaxed">
                  {wordData.morphophonemicChange}
                </p>
              </div>
            )}

            {/* Morphological Analyzer Tree (المحلل الصرفي) - Architectural SARF Tree */}
            {(wordData.segmentation || (wordData.cliticDecomposition && wordData.cliticDecomposition.length > 0)) && (
              <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-2.5">
                  <span className="text-xs font-bold text-[#0F3D34] flex items-center gap-1.5">
                    <Component className="w-3.5 h-3.5 text-[#B47D1E]" />
                    <span>{language === 'bn' ? 'রূপতাত্ত্বিক বিশ্লেষণ বৃক্ষ (المحلل الصرفي SARF)' : 'Morphological Analyzer (SARF Structure)'}</span>
                  </span>
                  <span className="text-[11px] text-[#6B7872]">
                    {language === 'bn' ? 'সাবেকাহ · জিয\' · লাহিকাহ' : 'Prefixes · Stem · Suffixes'}
                  </span>
                </div>

                <div className="pt-2 flex flex-col items-center">
                  {/* Top: Full Word Box */}
                  <div className="px-5 py-2.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-center shadow-sm">
                    <span className="font-amiri text-2xl font-bold text-[#14241F] tracking-wider block" dir="rtl">
                      {wordData.word}
                    </span>
                    <span className="text-[11px] text-[#8C5D0F] font-medium block mt-0.5">
                      {language === 'bn' ? 'সমগ্র পদ (Word)' : 'Arabic Word'}
                    </span>
                  </div>

                  {/* Connecting Tree Lines */}
                  <div className="w-full max-w-md h-5 flex items-center justify-center relative my-1">
                    <div className="w-3/4 h-[1px] bg-[#DFC075]"></div>
                    <div className="absolute top-0 w-[1px] h-full bg-[#DFC075]"></div>
                  </div>

                  {/* 3 Branches: Prefixes (Right), Stem (Center), Suffixes (Left) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full" dir="rtl">
                    {/* 1. Prefixes */}
                    <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#D5C3ED] text-center flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-[#5B358C] block mb-1.5">
                          {language === 'bn' ? 'সাবেকাহ (Prefixes)' : 'الزوائد / Prefixes'}
                        </span>
                        <div className="flex flex-wrap gap-1.5 justify-center my-1.5">
                          {wordData.segmentation?.prefixes && wordData.segmentation.prefixes.length > 0 ? (
                            wordData.segmentation.prefixes.map((p, pIdx) => (
                              <div key={pIdx} className="px-2.5 py-1 rounded-lg bg-[#F3EEFA] border border-[#D5C3ED] text-xs">
                                <span className="font-amiri font-bold text-[#5B358C] block text-base">{p.text || p.token}</span>
                                <span className="text-[10px] text-[#4F5D57] block">{p.type}</span>
                              </div>
                            ))
                          ) : wordData.cliticDecomposition?.filter(c => c.type === 'prefix').length ? (
                            wordData.cliticDecomposition.filter(c => c.type === 'prefix').map((p, pIdx) => (
                              <div key={pIdx} className="px-2.5 py-1 rounded-lg bg-[#F3EEFA] border border-[#D5C3ED] text-xs">
                                <span className="font-amiri font-bold text-[#5B358C] block text-base">{p.part}</span>
                                <span className="text-[10px] text-[#4F5D57] block">{p.meaning}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-[#8A948E] py-1">— (لا زوائد)</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] text-[#6B7872] mt-1 block">
                        {language === 'bn' ? 'হরফ বা পূর্বপ্রত্যয়' : 'Pre-stem particles'}
                      </span>
                    </div>

                    {/* 2. Stem */}
                    <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#B6DEC9] text-center flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-[#0F3D34] block mb-1.5">
                          {language === 'bn' ? 'মূলকাণ্ড (Stem / الأصل)' : 'الجذع / Stem'}
                        </span>
                        <div className="my-1.5 px-3 py-1.5 rounded-lg bg-[#E8F4EF] border border-[#B6DEC9]">
                          <span className="font-amiri text-xl font-bold text-[#0F3D34] block" dir="rtl">
                            {wordData.segmentation?.stem?.text || wordData.cleanWord}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 mt-2 text-[10px]">
                          <div className="p-1.5 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0]">
                            <span className="text-[#6B7872] block">{language === 'bn' ? 'মূলধাতু' : 'الجذر'}</span>
                            <span className="font-amiri text-xs font-bold text-[#8C5D0F] block">
                              {wordData.segmentation?.stem?.root || wordData.maddah || wordData.root || '—'}
                            </span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0]">
                            <span className="text-[#6B7872] block">{language === 'bn' ? 'ওজন' : 'الوزن'}</span>
                            <span className="font-amiri text-xs font-bold text-[#0F3D34] block">
                              {wordData.segmentation?.stem?.pattern || wordData.mizanSarfi || '—'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-[#E6DAC0] flex items-center justify-center text-[11px]">
                        <span className="font-amiri font-bold text-[#0F3D34]">
                          {wordData.wordType}
                        </span>
                      </div>
                    </div>

                    {/* 3. Suffixes */}
                    <div className="p-3 rounded-xl bg-[#FAF3E3] border border-[#BDD6EE] text-center flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-[#1E4E79] block mb-1.5">
                          {language === 'bn' ? 'লাহিকাহ (Suffixes)' : 'اللواحق / Suffixes'}
                        </span>
                        <div className="flex flex-wrap gap-1.5 justify-center my-1.5">
                          {wordData.segmentation?.suffixes && wordData.segmentation.suffixes.length > 0 ? (
                            wordData.segmentation.suffixes.map((s, sIdx) => (
                              <div key={sIdx} className="px-2.5 py-1 rounded-lg bg-[#EBF3FA] border border-[#BDD6EE] text-xs">
                                <span className="font-amiri font-bold text-[#1E4E79] block text-base">{s.text || s.token}</span>
                                <span className="text-[10px] text-[#4F5D57] block">{s.type}</span>
                              </div>
                            ))
                          ) : wordData.cliticDecomposition?.filter(c => c.type === 'suffix').length ? (
                            wordData.cliticDecomposition.filter(c => c.type === 'suffix').map((s, sIdx) => (
                              <div key={sIdx} className="px-2.5 py-1 rounded-lg bg-[#EBF3FA] border border-[#BDD6EE] text-xs">
                                <span className="font-amiri font-bold text-[#1E4E79] block text-base">{s.part}</span>
                                <span className="text-[10px] text-[#4F5D57] block">{s.meaning}</span>
                              </div>
                            ))
                          ) : (
                            <span className="text-xs text-[#8A948E] py-1">— (لا لواحق)</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] text-[#6B7872] mt-1 block">
                        {language === 'bn' ? 'সংযুক্ত সর্বনাম বা চিহ্ন' : 'Attached pronouns/signs'}
                      </span>
                    </div>
                  </div>

                  {/* Morpho-syntactic Pill Summary */}
                  <div className="mt-3 flex flex-wrap gap-2 items-center justify-center text-xs font-amiri" dir="rtl">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E3] border border-[#E6DAC0] text-[#14241F]">
                      {wordData.sighah || wordData.subType || wordData.wordType}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F]">
                      {wordData.irabCase}
                    </span>
                    {wordData.jins && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8F4EF] border border-[#B6DEC9] text-[#0F3D34]">
                        {wordData.jins}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Syntactic I'rab */}
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] pb-2.5">
                <span className="text-xs font-bold text-[#14241F]">
                  {t.fieldDetailedIrab}
                </span>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-[#5B6862] font-medium">
                    {t.fieldIrabRole}:{' '}
                    <span className="font-amiri text-sm text-[#0F3D34] font-bold" dir="rtl">
                      {wordData.irabRole}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenExplainWhy?.(wordData);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FDF3DC] hover:bg-[#F7E5B4] border border-[#DFC075] text-[#8C5D0F] text-xs font-semibold cursor-pointer transition-colors"
                    title={language === 'bn' ? 'কেন এই নিয়ম ও ই\'রাব প্রযোজ্য হলো?' : 'Explain why this grammatical rule applies'}
                  >
                    <DynamicIdeaIcon className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'কেন এই নিয়ম? (ব্যাখ্যা)' : language === 'ar' ? 'لماذا هذا الحكم؟' : 'Explain Why?'}</span>
                  </button>
                </div>
              </div>

              <div className="text-sm text-[#2C3A34] leading-relaxed whitespace-pre-line" dir="auto">
                {wordData.irabFull}
              </div>

              {wordData.syntacticDependencies && (
                <div className="pt-2 border-t border-[#E6DAC0] text-xs text-[#5B6862]">
                  <span className="text-[#14241F] font-medium">{t.fieldDependencies} </span>
                  {wordData.syntacticDependencies}
                </div>
              )}
            </div>

            {/* Subtle Note / Rhetorical Nuance */}
            {wordData.subtleNote && (
              <div className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-xs text-[#2C3A34] leading-relaxed">
                <span className="font-bold text-[#8C5D0F] mr-1.5">{t.fieldSubtleNote}</span>
                {wordData.subtleNote}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
