/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useMemo } from 'react';
import { GitBranch, Info, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { MorphologicalBreakdown, SyntaxDependencyArc, ExplanationLanguage } from '../types/grammar';

interface SyntaxDependencyDiagramProps {
  words: MorphologicalBreakdown[];
  syntaxArcs?: SyntaxDependencyArc[];
  onOpenExplainWhy?: (word: MorphologicalBreakdown, arc?: SyntaxDependencyArc) => void;
  language?: ExplanationLanguage;
}

export const SyntaxDependencyDiagram: React.FC<SyntaxDependencyDiagramProps> = ({
  words,
  syntaxArcs = [],
  onOpenExplainWhy,
  language = 'en',
}) => {
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
  const [hoveredArcIndex, setHoveredArcIndex] = useState<number | null>(null);

  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  // Fallback heuristic dependency builder if backend arcs are empty
  const activeArcs: SyntaxDependencyArc[] = useMemo(() => {
    if (syntaxArcs && syntaxArcs.length > 0) return syntaxArcs;

    // Build intelligent default arcs based on POS & Roles
    const generated: SyntaxDependencyArc[] = [];
    const verbIndex = words.findIndex((w) => w.wordType === 'فعل');

    words.forEach((w, idx) => {
      // 1. If word is Fa'il or Maf'ul, attach to the verb
      if (verbIndex !== -1 && idx !== verbIndex) {
        if (w.irabRole?.includes('فاعل') || w.irabRole?.includes('مفعول') || w.irabRole?.includes('object') || w.irabRole?.includes('subject')) {
          const isSubject = w.irabRole?.includes('فاعل') || w.irabRole?.includes('subject');
          generated.push({
            sourceWordIndex: idx,
            targetWordIndex: verbIndex,
            sourceText: w.word,
            targetText: words[verbIndex].word,
            relationArabic: isSubject ? 'فاعل' : 'مفعول به',
            relationBangla: isSubject ? 'ফায়েল (কর্তা)' : 'মাফঊল (কর্ম)',
            explanation: isBn
              ? `ক্রিয়া (${words[verbIndex].word})-এর সাথে অন্বয়`
              : isAr
              ? `مرتبط بالفعل (${words[verbIndex].word})`
              : `Dependent constituent of verb (${words[verbIndex].word})`,
          });
          return;
        }
      }

      // 2. Prepositions attach to noun as جار ومجرور
      if (w.subType?.includes('حرف جر') || w.wordType === 'حرف') {
        const nextIdx = idx + 1 < words.length ? idx + 1 : idx - 1;
        if (nextIdx >= 0 && nextIdx < words.length) {
          generated.push({
            sourceWordIndex: idx,
            targetWordIndex: nextIdx,
            sourceText: w.word,
            targetText: words[nextIdx]?.word || '',
            relationArabic: 'جار ومجرور',
            relationBangla: 'যার ও মাজরুর',
            explanation: isBn
              ? 'হুরূফে যার পরবর্তী ইসমে মাজরুরকে যের প্রদান করেছে'
              : isAr
              ? 'حرف الجر يجر الاسم الواقع بعده'
              : 'Preposition governing following noun in genitive case',
          });
        }
        return;
      }

      // 3. Conjunctions attach to preceding word
      if (w.word.startsWith('وَ') || w.word.startsWith('فَـ') || w.cliticDecomposition?.some((c) => c.meaning?.includes('عاطف'))) {
        if (idx > 0) {
          generated.push({
            sourceWordIndex: idx,
            targetWordIndex: idx - 1,
            sourceText: w.word,
            targetText: words[idx - 1].word,
            relationArabic: 'معطوف',
            relationBangla: 'মা\'তূফ',
            explanation: isBn
              ? 'পূর্ববর্তী পদের সাথে হরফে আতফের মাধ্যমে সংযোজন'
              : isAr
              ? 'معطوف على ما قبله'
              : 'Conjoined to preceding constituent',
          });
        }
      }
    });

    return generated;
  }, [words, syntaxArcs, isBn, isAr]);

  // Color mapping for POS tags matching classical Quranic syntax charts
  const getPosMeta = (word: MorphologicalBreakdown) => {
    if (word.wordType === 'فعل') {
      return { tag: 'V', label: 'Verb', color: 'text-[#0F3D34] bg-[#E8F4EF] border-[#B6DEC9]' };
    }
    if (word.wordType === 'اسم') {
      if (word.subType?.includes('علم') || word.cleanWord === 'الله') {
        return { tag: 'PN', label: 'Proper Noun', color: 'text-[#1E4E79] bg-[#EBF3FA] border-[#BDD6EE]' };
      }
      if (word.subType?.includes('موصول') || word.word === 'مَا' || word.word === 'الَّذِي') {
        return { tag: 'REL', label: 'Relative', color: 'text-[#8C5D0F] bg-[#FDF3DC] border-[#DFC075]' };
      }
      return { tag: 'N', label: 'Noun', color: 'text-[#1E4E79] bg-[#EBF3FA] border-[#BDD6EE]' };
    }
    if (word.wordType === 'حرف') {
      if (word.subType?.includes('عطف') || word.word === 'وَ' || word.word === 'فَ') {
        return { tag: 'CONJ', label: 'Conjunction', color: 'text-[#9F2433] bg-[#FCECEE] border-[#EFC2C8]' };
      }
      return { tag: 'P', label: 'Preposition', color: 'text-[#5B358C] bg-[#F3EEFA] border-[#D5C3ED]' };
    }
    return { tag: 'PRON', label: 'Pronoun', color: 'text-[#35408C] bg-[#EEF0FA] border-[#C5CBF0]' };
  };

  const getCaseColor = (caseType?: string) => {
    switch (caseType) {
      case 'مرفوع':
        return 'text-[#1E4E79] border-[#BDD6EE] bg-[#EBF3FA]';
      case 'منصوب':
        return 'text-[#8C5D0F] border-[#DFC075] bg-[#FDF3DC]';
      case 'مجرور':
        return 'text-[#9F2433] border-[#EFC2C8] bg-[#FCECEE]';
      case 'مجزوم':
        return 'text-[#0F5E54] border-[#B6DEC9] bg-[#E8F4EF]';
      default:
        return 'text-[#35408C] border-[#C5CBF0] bg-[#EEF0FA]';
    }
  };

  // Dimensions for visual graph (tight and proportioned to word count)
  const wordWidth = 108;
  const wordGap = 24;
  const totalWidth = Math.max(460, words.length * (wordWidth + wordGap) + 48);
  const totalHeight = 300;
  const wordYPosition = 68;

  const getWordCenter = (idx: number) => {
    // In RTL, index 0 is at the far right
    const rtlIndex = words.length - 1 - idx;
    return 24 + rtlIndex * (wordWidth + wordGap) + wordWidth / 2;
  };

  return (
    <div className="rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] p-3 sm:p-4 shadow-sm relative overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#E6DAC0]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0F3D34]/10 border border-[#0F3D34]/20 flex items-center justify-center text-[#0F3D34] shrink-0">
            <GitBranch className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[#14241F] flex items-center gap-1.5 font-bengali">
              <span>{isBn ? 'ভিজ্যুয়াল বাক্য তারকীব ও অন্বয়' : isAr ? 'شجرة الإعراب والعلاقات النحوية' : 'Syntax Dependency Arcs'}</span>
              <span className="font-amiri text-[#8C5D0F] text-xs hidden sm:inline">شجرة النحو</span>
            </h4>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-1 text-[10px]">
          <span className="px-1.5 py-0.5 rounded bg-[#E8F4EF] text-[#0F3D34] border border-[#B6DEC9] font-mono">V</span>
          <span className="px-1.5 py-0.5 rounded bg-[#EBF3FA] text-[#1E4E79] border border-[#BDD6EE] font-mono">N</span>
          <span className="px-1.5 py-0.5 rounded bg-[#FCECEE] text-[#9F2433] border border-[#EFC2C8] font-mono">CONJ</span>
          <span className="px-1.5 py-0.5 rounded bg-[#FDF3DC] text-[#8C5D0F] border border-[#DFC075] font-mono">REL</span>
        </div>
      </div>

      {/* SVG Canvas with Horizontal Scroll */}
      <div className="overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-[#DFC075]">
        <div style={{ width: totalWidth, height: totalHeight }} className="relative mx-auto select-none">
          {/* Word Node Cards */}
          {words.map((w, idx) => {
            const pos = getPosMeta(w);
            const cx = getWordCenter(idx);
            const isSelected = selectedWordIndex === idx;

            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: cx - wordWidth / 2,
                  top: wordYPosition,
                  width: wordWidth,
                }}
                className={`flex flex-col items-center p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FDF3DC] border-[#B47D1E] ring-2 ring-[#DFC075] shadow-md scale-105 z-20'
                    : 'bg-[#FAF3E3] hover:bg-[#F4EBD4] border-[#E6DAC0] hover:border-[#DFC075] z-10'
                }`}
                onClick={() => setSelectedWordIndex(selectedWordIndex === idx ? null : idx)}
              >
                {/* POS Tag Pill */}
                <div className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border mb-1 ${pos.color}`}>
                  {pos.tag}
                </div>

                {/* Arabic Text */}
                <span className="font-amiri text-2xl font-bold text-[#14241F] text-center tracking-wide" dir="rtl">
                  {w.word}
                </span>

                {/* Subtext / Meaning */}
                <span className="text-[10px] text-[#5B6862] truncate max-w-[105px] mt-0.5 font-bengali text-center">
                  {w.meaning || w.cleanWord}
                </span>

                {/* Case Badge */}
                <span className={`mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getCaseColor(w.irabCase)}`}>
                  {w.irabCase}
                </span>

                {/* Quick Explain Why Trigger */}
                {onOpenExplainWhy && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenExplainWhy(w);
                    }}
                    className="mt-1.5 w-full py-0.5 rounded bg-[#FFFDF8] hover:bg-[#F7E5B4] text-[#8C5D0F] border border-[#DFC075] text-[9px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <DynamicIdeaIcon className="w-2.5 h-2.5" />
                    <span>{isBn ? 'কেন? (Why)' : 'Explain'}</span>
                  </button>
                )}
              </div>
            );
          })}

          {/* SVG Dependency Arcs Connecting Words */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
            <defs>
              <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B47D1E" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#0F3D34" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#1E4E79" stopOpacity="0.8" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#B47D1E" floodOpacity="0.3" />
              </filter>
              <marker id="arrowHeadGreen" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <polygon points="0 0, 7 3.5, 0 7" fill="#0F3D34" />
              </marker>
              <marker id="arrowHeadGold" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <polygon points="0 0, 7 3.5, 0 7" fill="#B47D1E" />
              </marker>
            </defs>

            {activeArcs.map((arc, aIdx) => {
              if (
                arc.sourceWordIndex < 0 ||
                arc.sourceWordIndex >= words.length ||
                arc.targetWordIndex < 0 ||
                arc.targetWordIndex >= words.length
              ) {
                return null;
              }

              const sx = getWordCenter(arc.sourceWordIndex);
              const tx = getWordCenter(arc.targetWordIndex);
              const sy = wordYPosition + 128;
              const ty = wordYPosition + 128;

              const distance = Math.abs(tx - sx);
              // Stagger arc depth using index so overlapping arcs have distinct vertical curves
              const arcDepth = Math.min(130, Math.max(50, distance * 0.35 + (aIdx % 3) * 20));
              const midX = (sx + tx) / 2;
              const midY = sy + arcDepth;

              const isHighlighted =
                hoveredArcIndex === aIdx ||
                selectedWordIndex === arc.sourceWordIndex ||
                selectedWordIndex === arc.targetWordIndex;

              const pathD = `M ${sx} ${sy} Q ${midX} ${midY + 16} ${tx} ${ty}`;

              return (
                <g key={aIdx} className="transition-all duration-200">
                  {/* The curved arc line with directional arrow */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? '#B47D1E' : '#0F3D34'}
                    strokeWidth={isHighlighted ? 2.5 : 1.75}
                    strokeDasharray={arc.relationArabic === 'متعلق' ? '4 3' : 'none'}
                    filter={isHighlighted ? 'url(#glow)' : undefined}
                    markerEnd={isHighlighted ? 'url(#arrowHeadGold)' : 'url(#arrowHeadGreen)'}
                    className="transition-colors"
                  />

                  {/* Start point dot */}
                  <circle cx={sx} cy={sy} r="3.5" fill="#0F3D34" />

                  {/* Relationship Label Card */}
                  <g
                    transform={`translate(${midX}, ${midY})`}
                    className="pointer-events-auto cursor-pointer"
                    onMouseEnter={() => setHoveredArcIndex(aIdx)}
                    onMouseLeave={() => setHoveredArcIndex(null)}
                    onClick={() => {
                      if (onOpenExplainWhy) {
                        onOpenExplainWhy(words[arc.sourceWordIndex], arc);
                      }
                    }}
                  >
                    <rect
                      x="-48"
                      y="-13"
                      width="96"
                      height="26"
                      rx="13"
                      fill={isHighlighted ? '#0F3D34' : '#FAF3E3'}
                      stroke={isHighlighted ? '#0F3D34' : '#DFC075'}
                      strokeWidth={isHighlighted ? '1.5' : '1.2'}
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fill={isHighlighted ? '#FFFFFF' : '#0F3D34'}
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="'Amiri', serif"
                    >
                      {arc.relationArabic}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive Helper Banner */}
      <div className="mt-2 p-2.5 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] text-xs text-[#2C3A34] flex items-center justify-between font-bengali">
        <span className="flex items-center gap-1.5 text-[#5B6862]">
          <Info className="w-3.5 h-3.5 text-[#B47D1E]" />
          <span>
            {isBn
              ? 'যেকোনো শব্দ বা সম্পর্ক-চিহ্নে ক্লিক করে বিস্তারিত তারকীব ও "Explain Why" ব্যাখ্যা জানুন।'
              : 'Click any word card or arc label to inspect grammatical relationship & rationale.'}
          </span>
        </span>
        <span className="text-[11px] text-[#0F3D34] font-mono font-bold">
          {activeArcs.length} {isBn ? 'টি ব্যাকরণিক সংযোগ' : 'Syntactic Arcs'}
        </span>
      </div>
    </div>
  );
};
