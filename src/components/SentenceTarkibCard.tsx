/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GitBranch,
  Layers,
  CheckCircle2,
  Network,
  Share2,
  Workflow,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  TarkibInfo,
  TarkibStep,
  MorphologicalBreakdown,
  SyntaxDependencyArc,
  ExplanationLanguage,
} from '../types/grammar';
import { TRANSLATIONS } from '../utils/translations';
import { SyntaxDependencyDiagram } from './SyntaxDependencyDiagram';
import { ClassicalTarkibTree } from './ClassicalTarkibTree';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';

interface SentenceTarkibCardProps {
  tarkib: TarkibInfo;
  words?: MorphologicalBreakdown[];
  language?: ExplanationLanguage;
  onOpenExplainWhy?: (
    word: MorphologicalBreakdown | null,
    arc?: SyntaxDependencyArc,
    tarkibContext?: {
      token: string;
      roleText: string;
      roleArabic?: string;
      whyRule?: string;
      ruleDetail?: string;
      explainWhy?: any;
      caseType?: any;
    }
  ) => void;
}

export const SentenceTarkibCard: React.FC<SentenceTarkibCardProps> = React.memo(({
  tarkib,
  words = [],
  language = 'en',
  onOpenExplainWhy,
}) => {
  const [activeTab, setActiveTab] = useState<'tree' | 'diagram' | 'steps' | 'hierarchy'>('tree');
  const t = TRANSLATIONS[language];

  if (!tarkib) return null;

  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const getCaseBadge = (caseType?: string) => {
    switch (caseType) {
      case 'مرفوع':
        return 'text-[#1E4E79] bg-[#EBF3FA] border-[#BDD6EE]';
      case 'منصوب':
        return 'text-[#8C5D0F] bg-[#FDF3DC] border-[#DFC075]';
      case 'مجرور':
        return 'text-[#9F2433] bg-[#FCECEE] border-[#EFC2C8]';
      case 'مجزوم':
        return 'text-[#0F5E54] bg-[#E8F4EF] border-[#B6DEC9]';
      case 'مبني':
        return 'text-[#35408C] bg-[#EEF0FA] border-[#C5CBF0]';
      default:
        return 'text-[#4F5D57] bg-[#FAF3E3] border-[#E6DAC0]';
    }
  };

  return (
    <section className="rounded-2xl bg-[#FAF3E3] border border-[#DFC075] p-3 sm:p-5 shadow-sm relative overflow-hidden space-y-3.5">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6DAC0]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0F3D34] flex items-center justify-center text-white font-bold shadow-sm shrink-0">
            <GitBranch className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-amiri text-lg sm:text-xl font-bold text-[#14241F] leading-none" dir="rtl">
                {tarkib.title || 'تَرْكِيبُ الْجُمْلَة'}
              </span>
              <span className={`text-[10.5px] px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#8C5D0F] border border-[#DFC075] ${isBn ? 'font-bengali' : ''} font-semibold`}>
                {isBn ? 'তারকীবুল জুমলাহ' : isAr ? 'التركيب النحوي' : 'Sentence Syntax'}
              </span>
            </div>
            <p className={`text-[11px] text-[#5B6862] mt-0.5 truncate hidden sm:block ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? '«মাহারাতুত তারকীব» প্রামাণ্য গ্রন্থের নীতিমালায় বাক্যের প্রতিটি পদের নিখুঁত অন্বয়'
                : isAr
                ? 'العلاقات النحوية وشجرة التركيب التراثية وفق كتاب (مهارات التركيب)'
                : 'Classical syntactic compounding & grammatical dependencies (Maharatut Tarkib)'}
            </p>
          </div>
        </div>

        {tarkib.finalSentenceType && (
          <span
            className="px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#DFC075] text-[#0F3D34] text-[11px] sm:text-xs font-bold font-amiri shadow-sm shrink-0"
            dir="rtl"
          >
            {tarkib.finalSentenceType}
          </span>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#FFFDF8] rounded-xl border border-[#E6DAC0] w-full sm:w-fit overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('tree')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'tree'
              ? 'bg-[#0F3D34] text-white shadow-sm'
              : 'text-[#5B6862] hover:text-[#14241F]'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>{isBn ? 'তারকীব বৃক্ষ (Tree)' : isAr ? 'شجرة التركيب' : 'Tarkib Tree'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('diagram')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'diagram'
              ? 'bg-[#0F3D34] text-white shadow-sm'
              : 'text-[#5B6862] hover:text-[#14241F]'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>{isBn ? 'অন্বয় তীর (Arcs)' : isAr ? 'الروابط النحوية' : 'Dependency Arcs'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('steps')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'steps'
              ? 'bg-[#0F3D34] text-white shadow-sm'
              : 'text-[#5B6862] hover:text-[#14241F]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{isBn ? 'খণ্ডভিত্তিক তারকীব' : isAr ? 'خطوات التركيب' : 'Step Breakdown'}</span>
        </button>

        {tarkib.hierarchicalStructure && (
          <button
            type="button"
            onClick={() => setActiveTab('hierarchy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'hierarchy'
                ? 'bg-[#0F3D34] text-white shadow-sm'
                : 'text-[#5B6862] hover:text-[#14241F]'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>{isBn ? 'বাক্য কাঠামো' : isAr ? 'البنية الهرمية' : 'Hierarchy'}</span>
          </button>
        )}
      </div>

      {/* VIEW 0: Classical Maharatut Tarkib Compounding Tree */}
      {activeTab === 'tree' && words.length > 0 && (
        <div className="space-y-2 animate-fadeIn">
          <ClassicalTarkibTree
            words={words}
            tiers={tarkib.classicalTarkibTiers}
            tarkibTree={tarkib.tarkibTree}
            finalSentenceType={tarkib.finalSentenceType}
            language={language}
            onExplainWhy={(w, item) => {
              if (onOpenExplainWhy) {
                onOpenExplainWhy(w, undefined, item ? {
                  token: item.arabicLabel,
                  roleText: item.banglaLabel || item.arabicLabel,
                  roleArabic: item.arabicLabel,
                  whyRule: item.detailBangla || item.detailArabic,
                  ruleDetail: item.detailArabic,
                } : undefined);
              }
            }}
          />
        </div>
      )}

      {/* VIEW 1: Visual Syntax Dependency Arc Tree */}
      {activeTab === 'diagram' && words.length > 0 && (
        <div className="space-y-2 animate-fadeIn">
          <SyntaxDependencyDiagram
            words={words}
            syntaxArcs={tarkib.syntaxArcs}
            onOpenExplainWhy={(w, arc) => {
              if (onOpenExplainWhy) {
                onOpenExplainWhy(w, arc, arc ? {
                  token: arc.sourceText || w.word,
                  roleText: arc.relationBangla || arc.relationArabic,
                  roleArabic: arc.relationArabic,
                  whyRule: arc.explanation,
                } : undefined);
              }
            }}
            language={language}
          />
        </div>
      )}

      {/* VIEW 2: Step-by-Step Component Breakdown with "Explain why?" buttons */}
      {(activeTab === 'steps' || words.length === 0) && tarkib.breakdownSteps && tarkib.breakdownSteps.length > 0 && (
        <div className="space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h4 className={`text-xs font-bold text-[#14241F] uppercase tracking-wider ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'খণ্ডভিত্তিক তারকীব ও ব্যাকরণিক অন্বয়:' : isAr ? 'تحليل مكونات التركيب النحوي:' : 'Component-Level Syntax Assignment:'}
            </h4>
            <span className={`text-[11px] text-[#8C5D0F] ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'প্রতিটি পদের পাশে "Explain Why" বোতামে চাপুন' : isAr ? 'اضغط "Explain Why" بجانب كل مكون' : 'Click "Explain Why" beside any step'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {tarkib.breakdownSteps.map((step, idx) => {
              const matchedWord = words.find((w) => w.word === step.token || w.cleanWord === step.token);
              const caseLabel = step.caseType || matchedWord?.irabCase;

              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors flex flex-col justify-between gap-2 shadow-sm group"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#0F3D34]/10 text-[#0F3D34] flex items-center justify-center text-[11px] font-mono font-bold shrink-0 border border-[#0F3D34]/20">
                        {idx + 1}
                      </span>
                      <div>
                        <span className={`text-xs sm:text-sm font-bold text-[#14241F] ${isBn ? 'font-bengali' : ''} block`}>
                          {step.roleText}
                        </span>
                        {step.roleArabic && (
                          <span className="text-xs text-[#0F3D34] font-amiri font-semibold block mt-0.5" dir="rtl">
                            {step.roleArabic}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className="font-amiri text-xl font-bold text-[#14241F] shrink-0 px-2 py-0.5 rounded-lg bg-[#FAF3E3] border border-[#E6DAC0]"
                      dir="rtl"
                    >
                      {step.token}
                    </span>
                  </div>

                  {/* Bottom Actions: Case badge + Explain Why Button */}
                  <div className="pt-1.5 border-t border-[#E6DAC0] flex items-center justify-between">
                    {caseLabel ? (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getCaseBadge(caseLabel)}`}>
                        {caseLabel}
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#6B7872]">موقع إعرابي</span>
                    )}

                    {onOpenExplainWhy && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenExplainWhy(matchedWord || null, undefined, {
                            token: step.token,
                            roleText: step.roleText,
                            roleArabic: step.roleArabic,
                            whyRule: step.explainWhy?.whyRule || step.explainWhy?.whyApplied,
                            ruleDetail: step.explainWhy?.ruleDetail || step.explainWhy?.whyApplied,
                            explainWhy: step.explainWhy,
                            caseType: step.caseType,
                          });
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FDF3DC] hover:bg-[#F7E5B4] text-[#8C5D0F] border border-[#DFC075] text-[11px] font-bold transition-colors cursor-pointer ${isBn ? 'font-bengali' : ''} active:scale-95`}
                        title={isBn ? 'কেন এই নিয়মটি প্রযোজ্য হলো?' : isAr ? 'لماذا هذا الحكم؟' : 'Explain why this rule applies'}
                      >
                        <DynamicIdeaIcon className="w-3 h-3" />
                        <span>{isBn ? 'কেন?' : 'Explain Why?'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: Syntactic Hierarchy Structure Tree */}
      {activeTab === 'hierarchy' && tarkib.hierarchicalStructure && (
        <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-2.5 animate-fadeIn">
          <div className={`flex items-center gap-2 text-xs font-bold text-[#0F3D34] ${isBn ? 'font-bengali' : ''}`}>
            <Workflow className="w-4 h-4 text-[#B47D1E]" />
            <span>{isBn ? 'বাক্য কাঠামোর স্তরবিন্যাস (Sentence Hierarchy):' : isAr ? 'شجرة التراكيب النحوية:' : 'Syntactic Clause Hierarchy:'}</span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#FAF3E3] border border-[#DFC075] flex items-center justify-between">
            <span className={`text-xs text-[#5B6862] ${isBn ? 'font-bengali' : ''}`}>
              {isBn ? 'মূল বাক্য গঠন (Root Clause):' : isAr ? 'الجملة الأصلية:' : 'Root Clause:'}
            </span>
            <span className="font-amiri text-base font-bold text-[#0F3D34] px-2.5 py-0.5 rounded bg-[#FFFDF8] border border-[#E6DAC0]" dir="rtl">
              {tarkib.hierarchicalStructure.rootType}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {tarkib.hierarchicalStructure.components.map((comp: any, cIdx: number) => (
              <div key={cIdx} className="p-2.5 rounded-lg bg-[#FAF3E3] border border-[#E6DAC0] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F3D34] font-amiri" dir="rtl">{comp.name}</span>
                  <span className="font-mono text-[10px] text-[#6B7872]">#{cIdx + 1}</span>
                </div>
                <p className="font-amiri text-base font-bold text-[#14241F]" dir="rtl">{comp.text}</p>
                {comp.subStructure && (
                  <span className={`text-[11px] text-[#5B6862] ${isBn ? 'font-bengali' : ''} block pt-1 border-t border-[#E6DAC0]`}>
                    {comp.subStructure}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Dars-e-Nizami Synthesis Compounding Box */}
      {tarkib.synthesisText && (
        <div className="p-3 sm:p-4 rounded-xl bg-[#FDF3DC] border border-[#DFC075] relative overflow-hidden">
          <div className={`flex items-center gap-1.5 text-[#8C5D0F] font-bold text-[11px] uppercase tracking-wider mb-1 ${isBn ? 'font-bengali' : ''}`}>
            <DynamicIdeaIcon className="w-3.5 h-3.5" />
            <span>{isBn ? 'দারসে নিজামী তারকীব সংশ্লেষণ:' : isAr ? 'التركيب النحوي الإجمالي النهائي:' : 'Classical Dars-e-Nizami Synthesis:'}</span>
          </div>
          <p
            className={`text-[#14241F] text-xs sm:text-sm leading-relaxed ${isBn ? 'font-bengali' : ''} font-medium`}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {tarkib.synthesisText}
          </p>
        </div>
      )}
    </section>
  );
});
