/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Volume2,
  Copy,
  Check,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Compass,
  FileText,
  Lightbulb,
} from 'lucide-react';
import { MorphologicalBreakdown, GrammarExplainWhy, ExplanationLanguage } from '../types/grammar';
import { speakArabic } from '../utils/speech';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { copyTextToClipboard } from '../utils/clipboard';

export interface ExplainWhyModalProps {
  isOpen: boolean;
  onClose: () => void;
  wordData?: MorphologicalBreakdown | null;
  word?: MorphologicalBreakdown | null;
  tarkibContext?: {
    token: string;
    roleText: string;
    roleArabic?: string;
    whyRule?: string;
    ruleDetail?: string;
    explainWhy?: any;
    caseType?: any;
  } | null;
  tarkibStep?: {
    token: string;
    roleText: string;
    roleArabic?: string;
    whyRule?: string;
    ruleDetail?: string;
    explainWhy?: any;
    caseType?: any;
  } | null;
  language?: ExplanationLanguage;
}

export const ExplainWhyModal: React.FC<ExplainWhyModalProps> = ({
  isOpen,
  onClose,
  wordData,
  word,
  tarkibContext,
  tarkibStep,
  language = 'en',
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!isOpen) return null;

  const activeWord = wordData || word || null;
  const activeTarkib = tarkibContext || tarkibStep || null;

  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const tokenText = activeWord?.word || activeTarkib?.token || '—';
  const cleanToken = activeWord?.cleanWord || activeTarkib?.token || '';
  const ruleName =
    activeWord?.explainWhy?.ruleName ||
    activeTarkib?.explainWhy?.ruleName ||
    activeWord?.irabRole ||
    activeTarkib?.roleArabic ||
    activeTarkib?.roleText ||
    'الموقع الإعرابي';
  const caseType = activeWord?.irabCase || activeTarkib?.caseType || 'مرفوع';

  // Fallback pedagogical generator if explainWhy is not yet populated
  const defaultWhyApplied =
    activeWord?.explainWhy?.whyApplied ||
    activeTarkib?.explainWhy?.whyApplied ||
    activeTarkib?.explainWhy?.ruleDetail ||
    activeTarkib?.whyRule || (
    isBn
      ? `এই বাক্যে "${tokenText}" পদটি ব্যাকরণিক অন্বয়ে ${activeWord?.irabRole || activeTarkib?.roleText || 'নির্দিষ্ট ভূমিকা'} পালন করছে। আরবি ব্যাকরণের সুপ্রতিষ্ঠিত নিয়মানুযায়ী, বাক্যের অন্যান্য পদের সাথে এর সম্পর্ক ও ক্রিয়া/আমিলের প্রভাবের কারণে এটি এই নির্দিষ্ট অবস্থানে এসেছে।`
      : isAr
      ? `وقع هذا اللفظ (${tokenText}) في هذا الموقع الإعرابي (${activeWord?.irabRole || 'الموقع النحوي'}) بحسب مقتضى المعنى والتركيب النحوي التراثي وتأثير العامل عليه.`
      : `In this sentence, "${tokenText}" functions as ${activeWord?.irabRole || activeTarkib?.roleText || 'a grammatical component'} according to classical Arabic Nahw principles governing syntactic relationships and operative governors (Āmil).`
  );

  const defaultCaseExplanation =
    activeWord?.explainWhy?.caseExplanation ||
    activeTarkib?.explainWhy?.caseExplanation || (
    isBn
      ? `এটি ${caseType} (حالة ${caseType}) হয়েছে কারণ আরবি ব্যাকরণে ${activeWord?.irabRole || activeTarkib?.roleText || 'এই পদটি'} সর্বদাই এই অবস্থায় থাকে।`
      : isAr
      ? `حكمه ${caseType} وفق قواعد النحو المعتمدة في هذا الباب.`
      : `Its grammatical status is ${caseType} (Hālat ${caseType}) as dictated by standard syntactic rules for this grammatical category.`
  );

  const defaultSignExplanation =
    activeWord?.explainWhy?.signExplanation ||
    activeTarkib?.explainWhy?.signExplanation ||
    activeWord?.irabSign || (
    isBn
      ? `এর চিহ্ন হলো: ${activeWord?.irabSign || 'নির্ধারিত ব্যাকরণিক হরকত'}, যা শব্দের রূপতাত্ত্বিক গঠনের কারণে প্রকাশ্য বা অনুমিত হয়েছে।`
      : isAr
      ? `علامته الإعرابية: ${activeWord?.irabSign || 'العلامة المقررة'}.`
      : `Its inflection marker is: ${activeWord?.irabSign || 'the assigned vowel marker'}, manifest or implicit depending on word morphology.`
  );

  const defaultOperator =
    activeWord?.explainWhy?.grammaticalOperator ||
    activeTarkib?.explainWhy?.grammaticalOperator || (
    isBn
      ? `বাক্যের ক্রিয়া (فعل) বা চালিকাশক্তি (العامل النحوي) যা এই পদটিকে প্রভাবিত করেছে।`
      : isAr
      ? `العامل النحوي المؤثر في التركيب.`
      : `The governing operator (al-Āmil al-Nahwī) that determines the grammatical case of this word.`
  );

  const defaultClassicalQuote =
    activeWord?.explainWhy?.classicalRuleQuote ||
    activeTarkib?.explainWhy?.classicalRuleQuote || (
    isBn
      ? `আল-আজরূমিয়্যাহ / হেদায়াতুন নাহু: 'العوامل في النحو هي المؤثرة في إعراب الكلمات بحسب مقتضى المعنى والموقع'`
      : isAr
      ? `من قواعد النحو التراثية: 'الأصل في الأسماء الإعراب وتتغير أواخرها باختلاف العوامل الداخلة عليها'`
      : `Classical Treatise (Al-Ajrumiyyah / Hidayat un-Nahw): 'Syntactic governors (Awāmil) govern the terminal vocalic inflection of words in accordance with syntax and meaning.'`
  );

  const getCaseBadgeColor = (c: string) => {
    switch (c) {
      case 'مرفوع':
        return 'bg-[#EBF3FA] text-[#1E4E79] border-[#BDD6EE]';
      case 'منصوب':
        return 'bg-[#FDF3DC] text-[#8C5D0F] border-[#DFC075]';
      case 'مجرور':
        return 'bg-[#FCECEE] text-[#9F2433] border-[#EFC2C8]';
      case 'مجزوم':
        return 'bg-[#E8F4EF] text-[#0F5E54] border-[#B6DEC9]';
      case 'مبني':
        return 'bg-[#EEF0FA] text-[#35408C] border-[#C5CBF0]';
      default:
        return 'bg-[#FAF3E3] text-[#4F5D57] border-[#E6DAC0]';
    }
  };

  const handleCopyExplanation = () => {
    const text = isBn
      ? `【ব্যাখ্যা: কেন এই নিয়ম প্রযোজ্য? / Explain Why】
শব্দ/পদ: ${tokenText}
ব্যাকরণিক ভূমিকা: ${ruleName}
অবস্থা: ${caseType}
কারণ: ${defaultWhyApplied}
চিহ্ন ও কারণ: ${defaultSignExplanation}
আমিল (অপারেটর): ${defaultOperator}
রেফারেন্স: ${defaultClassicalQuote}`.trim()
      : isAr
      ? `【توجيه الإعراب والعلة النحوية / Explain Why】
الكلمة / اللفظ: ${tokenText}
الموقع الإعرابي: ${ruleName}
الحالة الإعرابية: ${caseType}
العلة والتوجيه: ${defaultWhyApplied}
العلامة والسبب: ${defaultSignExplanation}
العامل النحوي: ${defaultOperator}
الشاهد التراثي: ${defaultClassicalQuote}`.trim()
      : `【Grammar Rationale / Explain Why】
Word: ${tokenText}
Grammatical Role: ${ruleName}
Case: ${caseType}
Rationale: ${defaultWhyApplied}
Inflection Marker: ${defaultSignExplanation}
Governor (Āmil): ${defaultOperator}
Classical Reference: ${defaultClassicalQuote}`.trim();

    void copyTextToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlaySound = () => {
    setIsPlayingAudio(true);
    speakArabic(tokenText, () => setIsPlayingAudio(false));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14241F]/55 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-[#14241F] max-h-[90vh]">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#B47D1E] via-[#0F3D34] to-[#B47D1E]" />

        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#B47D1E]">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#14241F] font-bengali">
                  {isBn ? 'কেন এই নিয়ম প্রযোজ্য? (ছাত্রদের জন্য বিশেষ ব্যাখ্যা)' : isAr ? 'لماذا هذا الحكم النحوي؟ (توجيه تعليمي)' : 'Why this grammatical rule applies?'}
                </h3>
                <span className="font-amiri text-[#8C5D0F] text-sm font-bold">تَوْجِيهُ الْإِعْرَابِ</span>
              </div>
              <p className="text-[11px] text-[#5B6862]">
                {isBn
                  ? 'দারসে নিজামী ও শাস্ত্রীয় ব্যাকরণবিদদের নীতিমালায় বিস্তারিত কারণ'
                  : 'Pedagogical breakdown of syntactic cause, operator, and case marker'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyExplanation}
              className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
              title="Copy explanation"
            >
              {copied ? <Check className="w-4 h-4 text-[#0F3D34]" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Showcase Word Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#F7E5B4]/50 via-[#FAF3E3] to-[#F7E5B4]/50 border border-[#DFC075] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePlaySound}
                className="w-10 h-10 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#DFC075] flex items-center justify-center text-[#0F3D34] transition-all cursor-pointer"
                title="Listen pronunciation"
              >
                <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'animate-bounce text-[#B47D1E]' : ''}`} />
              </button>
              <div>
                <span className="font-amiri text-3xl sm:text-4xl font-bold text-[#14241F] tracking-wide" dir="rtl">
                  {tokenText}
                </span>
                {cleanToken !== tokenText && (
                  <span className="text-xs text-[#5B6862] ml-2 font-mono">({cleanToken})</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeWord?.wordType && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EBF3FA] text-[#1E4E79] border border-[#BDD6EE]">
                  {activeWord.wordType === 'اسم' ? 'Ism (বিশেষ্য)' : activeWord.wordType === 'فعل' ? 'Fi\'l (ক্রিয়া)' : 'Harf (অব্যয়)'}
                </span>
              )}
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getCaseBadgeColor(caseType)}`}>
                {caseType}
              </span>
            </div>
          </div>

          {/* 1. Core Rule Applied */}
          <div className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-1.5">
            <div className={`flex items-center gap-2 text-xs font-bold text-[#8C5D0F] uppercase tracking-wider ${isBn ? 'font-bengali' : ''}`}>
              <CheckCircle2 className="w-4 h-4 text-[#0F3D34]" />
              <span>{isBn ? 'ব্যাকরণিক পদ ও বিধান (Rule Name):' : isAr ? 'الموقع الإعرابي والوظيفة النحوية:' : 'Applied Grammatical Rule:'}</span>
            </div>
            <p className="font-amiri text-lg font-bold text-[#14241F]" dir="rtl">
              {ruleName}
            </p>
          </div>

          {/* 2. Why this rule applies (The Core Explanation) */}
          <div className="p-4 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9] space-y-2">
            <div className={`flex items-center gap-2 text-xs font-bold text-[#0F3D34] ${isBn ? 'font-bengali' : ''}`}>
              <DynamicIdeaIcon className="w-4 h-4" />
              <span>{isBn ? 'কেন এই নিয়মটি প্রযোজ্য হলো? (RATIONALE):' : isAr ? 'لماذا انطبق هذا الحكم النحوي؟ (التعليل):' : 'Why Does This Rule Apply Here?:'}</span>
            </div>
            <p className={`text-sm text-[#14241F] leading-relaxed ${isBn ? 'font-bengali' : ''} whitespace-pre-line`}>
              {defaultWhyApplied}
            </p>
          </div>

          {/* 3. Two Columns: Case Reason & Marker Reason */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Case Explanation (Marfu / Mansub / Majrur / Majzum) */}
            <div className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-1.5">
              <div className={`flex items-center gap-1.5 text-xs font-bold text-[#1E4E79] ${isBn ? 'font-bengali' : ''}`}>
                <Compass className="w-3.5 h-3.5 text-[#1E4E79]" />
                <span>{isBn ? 'কেস/অবস্থার কারণ (Case Reason):' : isAr ? 'علة الحالة الإعرابية:' : 'Case Justification:'}</span>
              </div>
              <p className={`text-xs text-[#2C3A34] leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
                {defaultCaseExplanation}
              </p>
            </div>

            {/* Sign Explanation (Harakat / Dammah / Fathah / Kasrah) */}
            <div className="p-4 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-1.5">
              <div className={`flex items-center gap-1.5 text-xs font-bold text-[#8C5D0F] ${isBn ? 'font-bengali' : ''}`}>
                <DynamicIdeaIcon className="w-3.5 h-3.5" />
                <span>{isBn ? 'চিহ্ন ও হরকতের কারণ (Marker Reason):' : isAr ? 'علة علامة الإعراب:' : 'I\'rab Sign Reason:'}</span>
              </div>
              <p className={`text-xs text-[#2C3A34] leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
                {defaultSignExplanation}
              </p>
            </div>
          </div>

          {/* 4. Grammatical Operator (العامل النحوي) */}
          <div className="p-3.5 rounded-xl bg-[#EEF0FA] border border-[#C5CBF0] flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#FFFDF8] border border-[#C5CBF0] flex items-center justify-center text-[#35408C] shrink-0 mt-0.5">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className={`text-[11px] font-bold text-[#35408C] block ${isBn ? 'font-bengali' : ''} uppercase tracking-wider`}>
                {isBn ? 'العامل النحوي (আমিল / চালিকাশক্তি):' : isAr ? 'العامل النحوي المؤثر:' : 'Grammatical Operator (Al-\'Amil):'}
              </span>
              <p className={`text-xs text-[#2C3A34] mt-0.5 ${isBn ? 'font-bengali' : ''}`}>
                {defaultOperator}
              </p>
            </div>
          </div>

          {/* 5. Classical Grammar Axiom / Reference */}
          <div className="p-3.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] flex items-start gap-2.5">
            <UploadedBookOpenIcon className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className={`text-[11px] font-bold text-[#8C5D0F] block ${isBn ? 'font-bengali' : ''}`}>
                {isBn ? 'শাস্ত্রীয় সূত্র ও পাঠ্যবই রেফারেন্স:' : isAr ? 'الشاهد والقاعدة من أمهات كتب النحو:' : 'Classical Scholarly Axiom:'}
              </span>
              <p className="text-xs text-[#14241F] mt-0.5 font-amiri leading-relaxed" dir="rtl">
                {defaultClassicalQuote}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between">
          <span className={`text-[11px] text-[#5B6862] ${isBn ? 'font-bengali' : ''}`}>
            {isBn ? 'নূর অ্যাপ ০৩ এর শিক্ষার্থীদের জন্য উদ্ভাবনী ব্যাকরণ গাইড' : isAr ? 'دليل نور التفاعلي لطلاب النحو والصرف' : 'Noor Scholarly Grammar & Tarkib Guide'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="py-1.5 px-4 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold transition-all cursor-pointer"
          >
            {isBn ? 'বুঝেছি / বন্ধ করুন' : isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
