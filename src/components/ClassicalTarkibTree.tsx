/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Info, Maximize2, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MorphologicalBreakdown,
  ClassicalTarkibTier,
  ClassicalTarkibItem,
  TarkibTreeNode,
  ExplanationLanguage,
} from '../types/grammar';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';

interface ClassicalTarkibTreeProps {
  words: MorphologicalBreakdown[];
  tiers?: ClassicalTarkibTier[];
  tarkibTree?: TarkibTreeNode;
  finalSentenceType?: string;
  language?: ExplanationLanguage;
  onExplainWhy?: (word: MorphologicalBreakdown | null, item?: ClassicalTarkibItem) => void;
}

// ============================================================================
// Pure Arabic Concise Role Normalizer (never shows English prose inside tree)
// ============================================================================
function extractConciseArabicRole(word: MorphologicalBreakdown): string {
  const role = (word.irabRole || '').trim();
  const sub = (word.subType || '').trim();

  // Check if role already contains concise Arabic grammatical terms
  const knownTerms: Array<[RegExp, string]> = [
    [/واو الحال|حالية/, 'واو الحال'],
    [/حرف عطف|عاطف/, 'حرف العطف'],
    [/حرف جر/, 'حرف الجر'],
    [/حرف توكيد ونصب|حرف ناسخ|إنَّ|مشبه بالفعل/, 'الحرف المشبه بالفعل'],
    [/فعل ناقص|كان/, 'الفعل الناقص'],
    [/حرف نفي/, 'حرف النفي'],
    [/حرف شرط|أداة شرط/, 'أداة الشرط'],
    [/حرف مصدر/, 'حرف المصدر'],
    [/حرف نداء/, 'حرف النداء'],
    [/اسم موصول/, 'الاسم الموصول'],
    [/اسم إشارة/, 'اسم الإشارة'],
    [/اسم إن/, 'اسم إنَّ'],
    [/خبر إن/, 'خبر إنَّ'],
    [/اسم كان/, 'اسم كان'],
    [/خبر كان/, 'خبر كان'],
    [/مبتدأ/, 'مبتدأ'],
    [/خبر/, 'خبر'],
    [/نائب\s*ال?فاعل/, 'نائب الفاعل'],
    [/فاعل/, 'فاعل'],
    [/مفعول مطلق/, 'مفعول مطلق'],
    [/مفعول فيه|ظرف/, 'ظرف'],
    [/مفعول له|لأجله/, 'مفعول له'],
    [/مفعول به/, 'مفعول به'],
    [/مضاف إليه/, 'مضاف إليه'],
    [/مضاف/, 'مضاف'],
    [/مجرور/, 'مجرور'],
    [/متعلق/, 'متعلق'],
    [/صفة|نعت/, 'صفة'],
    [/بدل/, 'بدل'],
    [/تمييز/, 'تمييز'],
    [/مستثنى/, 'مستثنى'],
    [/حال/, 'حال'],
    [/معطوف/, 'معطوف'],
    [/منادى/, 'منادى'],
  ];

  // If role has pure Arabic without Latin/Bengali, use a compact version if short
  const hasOnlyArabicAndPunct =
    role.length > 0 &&
    !/[A-Za-z\u0980-\u09FF]/.test(role) &&
    role.length <= 24;

  if (hasOnlyArabicAndPunct) {
    return role;
  }

  for (const [pattern, concise] of knownTerms) {
    if (pattern.test(role) || pattern.test(sub)) {
      return concise;
    }
  }

  if (word.wordType === 'فعل') return 'فعل';
  if (word.wordType === 'حرف') return 'حرف';
  return 'اسم';
}

function getColorPalette(scheme?: string, isHighlighted?: boolean) {
  const palettes: Record<
    string,
    { fill: string; stroke: string; text: string; line: string; pillBg: string }
  > = {
    amber: {
      fill: isHighlighted ? '#F2D996' : '#FDF3DC',
      stroke: isHighlighted ? '#B47D1E' : '#DFC075',
      text: isHighlighted ? '#5B3904' : '#8C5D0F',
      line: isHighlighted ? '#B47D1E' : '#8A948E',
      pillBg: 'bg-[#FDF3DC] border-[#DFC075] text-[#8C5D0F]',
    },
    emerald: {
      fill: isHighlighted ? '#CBE7DA' : '#E8F4EF',
      stroke: isHighlighted ? '#0F3D34' : '#89C4AA',
      text: '#0F3D34',
      line: isHighlighted ? '#0F3D34' : '#8A948E',
      pillBg: 'bg-[#E8F4EF] border-[#B6DEC9] text-[#0F3D34]',
    },
    sky: {
      fill: isHighlighted ? '#CBE1F4' : '#EBF3FA',
      stroke: isHighlighted ? '#1E4E79' : '#96C0E4',
      text: '#1E4E79',
      line: isHighlighted ? '#1E4E79' : '#8A948E',
      pillBg: 'bg-[#EBF3FA] border-[#BDD6EE] text-[#1E4E79]',
    },
    rose: {
      fill: isHighlighted ? '#F6D1D6' : '#FCECEE',
      stroke: isHighlighted ? '#9F2433' : '#E5A3AC',
      text: '#9F2433',
      line: isHighlighted ? '#9F2433' : '#8A948E',
      pillBg: 'bg-[#FCECEE] border-[#EFC2C8] text-[#9F2433]',
    },
    purple: {
      fill: isHighlighted ? '#E2D4F4' : '#F3EEFA',
      stroke: isHighlighted ? '#5B358C' : '#C2A8E4',
      text: '#5B358C',
      line: isHighlighted ? '#5B358C' : '#8A948E',
      pillBg: 'bg-[#F3EEFA] border-[#D5C3ED] text-[#5B358C]',
    },
    indigo: {
      fill: isHighlighted ? '#D4DAF6' : '#EEF0FA',
      stroke: isHighlighted ? '#35408C' : '#A8B3E6',
      text: '#35408C',
      line: isHighlighted ? '#35408C' : '#8A948E',
      pillBg: 'bg-[#EEF0FA] border-[#C5CBF0] text-[#35408C]',
    },
  };
  return palettes[scheme || 'amber'] || palettes.amber;
}

// ============================================================================
// Deterministic Fallback Tree Builder (pure Arabic labels, zero English!)
// ============================================================================
function buildFallbackArabicTree(
  words: MorphologicalBreakdown[],
  finalSentenceType?: string
): TarkibTreeNode {
  if (!words || words.length === 0) {
    return {
      id: 'empty_root',
      roleArabic: 'مفردة',
      colorScheme: 'amber',
      children: [],
    };
  }

  // Convert each word into a concise Arabic leaf node
  const leaves: TarkibTreeNode[] = words.map((w, idx) => ({
    id: `fb_w_${idx}`,
    token: w.word,
    wordIndex: idx,
    roleArabic: extractConciseArabicRole(w),
    colorScheme:
      w.wordType === 'فعل'
        ? 'emerald'
        : w.wordType === 'حرف'
        ? 'purple'
        : idx === 0
        ? 'sky'
        : 'amber',
    explanationEn: w.irabFull || w.meaning,
    explanationBn: w.irabFull || w.meaning,
    explanationAr: w.irabFull,
  }));

  // 1. Fold Preposition + Majrur pairs, Idafah, and Mawsoof+Sifah cleanly
  const afterIdafah: TarkibTreeNode[] = [];
  for (let i = 0; i < leaves.length; i++) {
    const cur = leaves[i];
    const next = leaves[i + 1];
    if (cur.roleArabic === 'مضاف' && next && next.roleArabic === 'مضاف إليه') {
      afterIdafah.push({
        id: `fb_idf_${i}`,
        roleArabic: afterIdafah.length === 0 ? 'مبتدأ' : 'خبر',
        colorScheme: 'amber',
        explanationEn: 'Mudaf and Mudaf Ilayh compound into Idafah.',
        explanationBn: 'মুদাফ ও মুদাফ ইলাইহি মিলে মুরাক্কাবে ইদাফী।',
        explanationAr: 'المضاف والمضاف إليه مركب إضافي.',
        children: [cur, next],
      });
      i++;
    } else {
      afterIdafah.push(cur);
    }
  }

  const afterWasf: TarkibTreeNode[] = [];
  for (let i = 0; i < afterIdafah.length; i++) {
    let cur = afterIdafah[i];
    while (i + 1 < afterIdafah.length && afterIdafah[i + 1].roleArabic === 'صفة') {
      const sifah = afterIdafah[i + 1];
      const outer = cur.roleArabic === 'موصوف' || cur.roleArabic === 'اسم'
        ? (afterWasf.length === 0 ? 'مبتدأ' : 'خبر')
        : cur.roleArabic;
      cur = {
        id: `fb_wsf_${i}`,
        roleArabic: outer,
        colorScheme: cur.colorScheme || 'emerald',
        explanationEn: 'Mawsoof (described noun) and Sifah (adjective) compound together.',
        explanationBn: 'মাওসূফ ও সিফাত মিলে মুরাক্কাবে তাওসীফী।',
        explanationAr: 'الموصوف والصفة مركب توصيفي.',
        children: [{ ...cur, roleArabic: 'موصوف' }, sifah],
      };
      i++;
    }
    afterWasf.push(cur);
  }

  const mergedLevel: TarkibTreeNode[] = [];
  for (let i = 0; i < afterWasf.length; i++) {
    const cur = afterWasf[i];
    const next = afterWasf[i + 1];
    if (
      cur.roleArabic === 'حرف الجر' &&
      next &&
      (next.roleArabic.includes('مجرور') || next.roleArabic === 'اسم' || next.roleArabic.includes('مضاف'))
    ) {
      mergedLevel.push({
        id: `fb_pp_${i}`,
        roleArabic: 'متعلق',
        colorScheme: 'purple',
        explanationEn: 'Prepositional phrase (Jarr wa Majrur) functioning as Muta‘alliq',
        explanationBn: 'যার ও মাজরুর মিলে মুতাআল্লিক',
        explanationAr: 'جار ومجرور متعلق',
        children: [cur, next],
      });
      i++;
    } else {
      mergedLevel.push(cur);
    }
  }

  const isVerbal = words[0]?.wordType === 'فعل';
  const rootLabel =
    finalSentenceType && !/[A-Za-z\u0980-\u09FF]/.test(finalSentenceType)
      ? finalSentenceType
      : isVerbal
      ? 'الجملة الفعلية'
      : 'الجملة الاسمية';

  return {
    id: 'fb_root',
    roleArabic: rootLabel,
    colorScheme: 'amber',
    children: mergedLevel,
  };
}

// ============================================================================
// Pure Mathematical SVG Layout Engine (Bottom-Up, Zero Overlap Guaranteed)
// ============================================================================
interface PositionedNode {
  node: TarkibTreeNode;
  isRoot: boolean;
  isLeaf: boolean;
  x: number; // Center X in SVG space
  subtreeLeft: number;
  subtreeRight: number;
  tokenY?: number;
  roleY: number;
  chainedY?: number;
  barY?: number; // Horizontal combining bar Y for parent nodes
  bottomY: number; // Bottom anchor for parent connection
  boxWidth: number;
  chainedBoxWidth?: number;
  childEdges: Array<{
    childId: string;
    childX: number;
    childBottomY: number;
  }>;
}

// Estimate Arabic text pixel width accurately so labels never clip or collide
function estimateArabicTextWidth(text: string, fontSize: number): number {
  if (!text) return 40;
  // Strip diacritics (tashkeel) since harakat don't add horizontal advance width
  const baseChars = text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
  const charCount = Array.from(baseChars).length;
  // Average Arabic glyph advance at fontSize px is roughly 0.56 * fontSize (spaces ~0.35)
  const spaces = (baseChars.match(/\s/g) || []).length;
  const nonSpaces = charCount - spaces;
  return Math.ceil(nonSpaces * fontSize * 0.58 + spaces * fontSize * 0.34);
}

function layoutTarkibTree(root: TarkibTreeNode) {
  const FONT_TOKEN = 19;
  const FONT_ROLE = 13.5;
  const FONT_ROOT = 14.5;

  const TOP_PAD = 12;
  const TOKEN_HEIGHT = 26;
  const LEAF_STEM_LEN = 26;
  const ROLE_PILL_H = 24;
  const CHAIN_GAP = 18;
  const MERGE_GAP = 16;
  const MERGE_STEM_LEN = 20;
  const SUBTREE_GAP = 14;
  const ATTACHED_GAP = 6;
  const ROOT_LABEL_GAP = 18;
  const BOTTOM_PAD = 14;
  const SIDE_PAD = 18;

  // Step 1: Collect leaves in RTL order (index 0 = rightmost) and compute minimum widths
  interface MeasureMeta {
    minWidth: number;
    roleBoxW: number;
    chainedBoxW?: number;
  }
  const metaMap = new Map<string, MeasureMeta>();

  function measureSubtree(node: TarkibTreeNode, isRoot: boolean): number {
    const roleFont = isRoot ? FONT_ROOT : FONT_ROLE;
    const roleW = Math.max(58, estimateArabicTextWidth(node.roleArabic, roleFont) + 22);
    const chainedW = node.chainedRoleArabic
      ? Math.max(58, estimateArabicTextWidth(node.chainedRoleArabic, FONT_ROLE) + 22)
      : undefined;
    const tokenW = node.token
      ? Math.max(48, estimateArabicTextWidth(node.token, FONT_TOKEN) + 18)
      : 0;

    const ownMinW = Math.max(roleW, chainedW || 0, tokenW);

    if (!node.children || node.children.length === 0) {
      metaMap.set(node.id, { minWidth: ownMinW, roleBoxW: roleW, chainedBoxW: chainedW });
      return ownMinW;
    }

    let childrenTotalW = 0;
    node.children.forEach((child, idx) => {
      const cw = measureSubtree(child, false);
      childrenTotalW += cw;
      if (idx > 0) {
        const gap = child.attachedToPrev ? ATTACHED_GAP : SUBTREE_GAP;
        childrenTotalW += gap;
      }
    });

    const totalW = Math.max(ownMinW, childrenTotalW);
    metaMap.set(node.id, { minWidth: totalW, roleBoxW: roleW, chainedBoxW: chainedW });
    return totalW;
  }

  const rootWidth = measureSubtree(root, true);
  const totalWidth = Math.max(320, rootWidth + SIDE_PAD * 2);

  // Step 2: Assign horizontal RTL positions (child 0 at rightmost edge, child N at leftmost)
  // Step 3: Compute Y coordinates bottom-up from leaves so bars NEVER collide!
  const positionedMap = new Map<string, PositionedNode>();
  const positionedList: PositionedNode[] = [];
  const kashidaLinks: Array<{ xRight: number; xLeft: number; y: number }> = [];

  // Precompute all leaf positions first from Right -> Left inside [SIDE_PAD, totalWidth - SIDE_PAD]
  // Wait: to keep extra width of internal nodes cleanly distributed, allocate slots recursively!
  function assignPositions(node: TarkibTreeNode, rightEdgeX: number, allocatedWidth: number, isRoot: boolean): PositionedNode {
    const meta = metaMap.get(node.id)!;
    const children = node.children || [];
    const isLeaf = children.length === 0;

    if (isLeaf) {
      const x = rightEdgeX - allocatedWidth / 2;
      const tokenY = TOP_PAD + TOKEN_HEIGHT / 2;
      const roleY = TOP_PAD + TOKEN_HEIGHT + LEAF_STEM_LEN + ROLE_PILL_H / 2;
      const hasChained = Boolean(node.chainedRoleArabic);
      const chainedY = hasChained ? roleY + ROLE_PILL_H / 2 + CHAIN_GAP + ROLE_PILL_H / 2 : undefined;
      const bottomY = (chainedY ?? roleY) + ROLE_PILL_H / 2;

      const pos: PositionedNode = {
        node,
        isRoot,
        isLeaf: true,
        x,
        subtreeLeft: rightEdgeX - allocatedWidth,
        subtreeRight: rightEdgeX,
        tokenY,
        roleY,
        chainedY,
        bottomY,
        boxWidth: meta.roleBoxW,
        chainedBoxWidth: meta.chainedBoxW,
        childEdges: [],
      };
      positionedMap.set(node.id, pos);
      positionedList.push(pos);
      return pos;
    }

    // Calculate raw children sum to distribute any slack evenly
    let rawChildrenSum = 0;
    children.forEach((child, idx) => {
      rawChildrenSum += metaMap.get(child.id)!.minWidth;
      if (idx > 0) {
        rawChildrenSum += child.attachedToPrev ? ATTACHED_GAP : SUBTREE_GAP;
      }
    });
    const extraSlack = Math.max(0, allocatedWidth - rawChildrenSum);
    const slackPerChild = extraSlack / children.length;

    let cursorRight = rightEdgeX;
    const childPositions: PositionedNode[] = [];

    children.forEach((child, idx) => {
      if (idx > 0) {
        const gap = child.attachedToPrev ? ATTACHED_GAP : SUBTREE_GAP;
        cursorRight -= gap;
      }
      const cMin = metaMap.get(child.id)!.minWidth;
      const cAlloc = cMin + slackPerChild;
      const childPos = assignPositions(child, cursorRight, cAlloc, false);
      childPositions.push(childPos);
      cursorRight -= cAlloc;
    });

    // Bar Y sits cleanly below the deepest child!
    const maxChildBottom = Math.max(...childPositions.map((c) => c.bottomY));
    const barY = maxChildBottom + MERGE_GAP;

    const rightmostChildX = childPositions[0].x;
    const leftmostChildX = childPositions[childPositions.length - 1].x;
    const x =
      childPositions.length === 1
        ? childPositions[0].x
        : (rightmostChildX + leftmostChildX) / 2;

    const roleY = isRoot
      ? barY + ROOT_LABEL_GAP
      : barY + MERGE_STEM_LEN + ROLE_PILL_H / 2;

    const hasChained = Boolean(node.chainedRoleArabic);
    const chainedY = hasChained ? roleY + ROLE_PILL_H / 2 + CHAIN_GAP + ROLE_PILL_H / 2 : undefined;
    const bottomY = (chainedY ?? roleY) + ROLE_PILL_H / 2;

    const pos: PositionedNode = {
      node,
      isRoot,
      isLeaf: false,
      x,
      subtreeLeft: rightEdgeX - allocatedWidth,
      subtreeRight: rightEdgeX,
      roleY,
      chainedY,
      barY,
      bottomY,
      boxWidth: meta.roleBoxW,
      chainedBoxWidth: meta.chainedBoxW,
      childEdges: childPositions.map((cp) => ({
        childId: cp.node.id,
        childX: cp.x,
        childBottomY: cp.bottomY,
      })),
    };
    positionedMap.set(node.id, pos);
    positionedList.push(pos);
    return pos;
  }

  const rootPos = assignPositions(root, totalWidth - SIDE_PAD, totalWidth - SIDE_PAD * 2, true);

  // Collect ordered leaves to detect attachedToPrev kashida connectors on top token row
  const orderedLeaves = positionedList
    .filter((p) => p.isLeaf)
    .sort((a, b) => b.x - a.x); // Rightmost first (RTL order)

  for (let i = 1; i < orderedLeaves.length; i++) {
    const prev = orderedLeaves[i - 1];
    const curr = orderedLeaves[i];
    if (curr.node.attachedToPrev && prev.tokenY !== undefined && curr.tokenY !== undefined) {
      kashidaLinks.push({
        xRight: prev.x - 14,
        xLeft: curr.x + 14,
        y: prev.tokenY + 3,
      });
    }
  }

  const totalHeight = rootPos.bottomY + BOTTOM_PAD;

  return {
    totalWidth,
    totalHeight,
    positionedList,
    positionedMap,
    kashidaLinks,
    rootPos,
  };
}

// ============================================================================
// Main Component
// ============================================================================
export const ClassicalTarkibTree: React.FC<ClassicalTarkibTreeProps> = React.memo(({
  words,
  tiers = [],
  tarkibTree,
  finalSentenceType,
  language = 'en',
  onExplainWhy,
}) => {
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'fit' | 'scroll'>('fit');
  const [zoomScale, setZoomScale] = useState<number>(1.1);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeTree: TarkibTreeNode = useMemo(() => {
    if (tarkibTree && tarkibTree.roleArabic) return tarkibTree;
    return buildFallbackArabicTree(words, finalSentenceType);
  }, [tarkibTree, words, finalSentenceType]);

  const layout = useMemo(() => layoutTarkibTree(activeTree), [activeTree]);

  // Reset selection cleanly when sentence changes
  useEffect(() => {
    setSelectedNodeId(null);
  }, [activeTree]);

  // Scroll horizontal container to the far right (Arabic start) when entering scroll mode
  useEffect(() => {
    if (viewMode === 'scroll' && scrollContainerRef.current) {
      const el = scrollContainerRef.current;
      el.scrollLeft = el.scrollWidth;
    }
  }, [viewMode, layout.totalWidth]);

  // Build set of highlighted node IDs (selected node + its direct descendants)
  const highlightedIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedNodeId) return set;
    const visit = (n: TarkibTreeNode, active: boolean) => {
      const isMatch = active || n.id === selectedNodeId;
      if (isMatch) set.add(n.id);
      (n.children || []).forEach((c) => visit(c, isMatch));
    };
    visit(activeTree, false);
    return set;
  }, [selectedNodeId, activeTree]);

  const selectedPosNode = selectedNodeId ? layout.positionedMap.get(selectedNodeId) || null : null;

  const getInspectorExplanation = (node: TarkibTreeNode): string => {
    if (isBn) return node.explanationBn || node.explanationAr || node.explanationEn || '';
    if (isAr) return node.explanationAr || node.explanationEn || node.explanationBn || '';
    return node.explanationEn || node.explanationAr || node.explanationBn || '';
  };

  const getCaseBadgeClass = (caseType?: string) => {
    switch (caseType) {
      case 'مرفوع':
        return 'text-[#1E4E79] bg-[#EBF3FA] border-[#BDD6EE]';
      case 'منصوب':
        return 'text-[#8C5D0F] bg-[#FDF3DC] border-[#DFC075]';
      case 'مجرور':
        return 'text-[#9F2433] bg-[#FCECEE] border-[#EFC2C8]';
      case 'مجزوم':
        return 'text-[#0F5E54] bg-[#E8F4EF] border-[#B6DEC9]';
      default:
        return 'text-[#35408C] bg-[#EEF0FA] border-[#C5CBF0]';
    }
  };

  return (
    <div className="rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] p-2.5 sm:p-4 shadow-sm space-y-2.5">
      {/* Compact Single-Row RTL Word Strip on Mobile */}
      {words.length > 0 && (
        <div
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center items-stretch gap-1.5 sm:gap-2 pb-1"
          dir="rtl"
        >
          {words.map((w, idx) => {
            const isRelatedSelected =
              selectedPosNode?.node.wordIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const leafMatch = layout.positionedList.find(
                    (p) => p.node.wordIndex === idx
                  );
                  if (leafMatch) {
                    setSelectedNodeId(
                      selectedNodeId === leafMatch.node.id ? null : leafMatch.node.id
                    );
                  }
                }}
                className={`min-w-[78px] sm:min-w-[104px] max-w-[140px] shrink-0 flex flex-col items-center justify-between px-2.5 py-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                  isRelatedSelected
                    ? 'bg-[#FDF3DC] border-[#B47D1E] ring-1 ring-[#DFC075] shadow-sm'
                    : 'bg-[#FFFDF8] hover:bg-[#F4EBD4] border-[#E6DAC0] hover:border-[#DFC075]'
                }`}
              >
                <span className="text-[9px] font-mono text-[#6B7872] tabular-nums leading-none" dir="ltr">
                  #{idx + 1}
                </span>
                <span className="font-amiri text-lg sm:text-xl font-bold text-[#14241F] leading-tight my-0.5">
                  {w.word}
                </span>
                <span
                  className={`text-[10px] text-[#5B6862] line-clamp-1 max-w-full ${
                    isBn ? 'font-bengali' : ''
                  }`}
                  dir={isAr ? 'rtl' : 'ltr'}
                >
                  {w.meaning || w.cleanWord}
                </span>
                {w.irabCase && (
                  <span
                    className={`mt-1 px-2 py-0 rounded-full text-[9.5px] font-bold border leading-4 ${getCaseBadgeClass(
                      w.irabCase
                    )}`}
                  >
                    {w.irabCase}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Authentic Maharatut Tarkib SVG Tree Diagram */}
      <div className="rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] p-2 sm:p-3 relative">
        {/* Compact Unified Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#5B6862] px-1 pb-2 border-b border-[#E6DAC0] mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-amiri text-[#8C5D0F] text-xs shrink-0 font-bold" dir="rtl">
              من اليمين إلى اليسار ⟵
            </span>
            <span className={`hidden sm:inline truncate ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? '• পদে ট্যাপ করে সূত্র দেখুন'
                : isAr
                ? '• اضغط على أي خانة لعرض القاعدة'
                : '• Tap any role to inspect rule'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] text-[#0F3D34] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded bg-[#FAF3E3] border border-[#E6DAC0]">
              {words.length} {isBn ? 'পদ' : isAr ? 'كلمات' : 'Words'}
            </span>

            <div className="flex items-center p-0.5 rounded-lg bg-[#FAF3E3] border border-[#E6DAC0] text-[10px]">
              <button
                type="button"
                onClick={() => setViewMode('fit')}
                className={`px-2 py-0.5 rounded font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'fit'
                    ? 'bg-[#0F3D34] text-white'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
                title={isBn ? 'স্ক্রিন অনুযায়ী ফিট করুন' : 'Fit diagram to screen'}
              >
                <Maximize2 className="w-2.5 h-2.5" />
                <span>{isBn ? 'ফিট' : isAr ? 'ملاءمة' : 'Fit'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('scroll')}
                className={`px-2 py-0.5 rounded font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'scroll'
                    ? 'bg-[#0F3D34] text-white'
                    : 'text-[#5B6862] hover:text-[#14241F]'
                }`}
                title={isBn ? 'বড় করে স্ক্রল করুন' : 'Full-scale pan & zoom'}
              >
                <MoveHorizontal className="w-2.5 h-2.5" />
                <span>{isBn ? 'জুম' : isAr ? 'تكبير' : 'Zoom'}</span>
              </button>
            </div>

            {viewMode === 'scroll' && (
              <div className="flex items-center gap-0.5 bg-[#FAF3E3] border border-[#E6DAC0] rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                  className="p-0.5 text-[#2C3A34] hover:text-[#0F3D34] cursor-pointer"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
                <span className="text-[10px] font-mono text-[#5B6862] px-1 tabular-nums">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomScale((z) => Math.min(1.75, +(z + 0.15).toFixed(2)))}
                  className="p-0.5 text-[#2C3A34] hover:text-[#0F3D34] cursor-pointer"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          dir="ltr"
          className={
            viewMode === 'scroll'
              ? 'overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-[#DFC075]'
              : 'w-full flex justify-center overflow-hidden'
          }
        >
          <svg
            viewBox={`0 0 ${layout.totalWidth} ${layout.totalHeight}`}
            preserveAspectRatio="xMidYMid meet"
            style={
              viewMode === 'scroll'
                ? {
                    width: Math.round(layout.totalWidth * zoomScale),
                    height: Math.round(layout.totalHeight * zoomScale),
                    minWidth: Math.round(layout.totalWidth * zoomScale),
                  }
                : {
                    width: '100%',
                    height: 'auto',
                    maxWidth: `${Math.min(Math.round(layout.totalWidth * 1.15), 620)}px`,
                    maxHeight: '46vh',
                  }
            }
            className="select-none block mx-auto"
            role="img"
            aria-label="Classical Arabic Tarkib Syntax Tree"
          >
            <defs>
              <marker
                id="tarkibArrowDefault"
                markerWidth="6.5"
                markerHeight="6.5"
                refX="5.5"
                refY="3.2"
                orient="auto"
              >
                <polygon points="0 0, 6.5 3.2, 0 6.4" fill="#6B7872" />
              </marker>
              <marker
                id="tarkibArrowGold"
                markerWidth="6.5"
                markerHeight="6.5"
                refX="5.5"
                refY="3.2"
                orient="auto"
              >
                <polygon points="0 0, 6.5 3.2, 0 6.4" fill="#B47D1E" />
              </marker>
            </defs>

            {/* 1. Top Kashida Connectors between split morphemes of same word */}
            {layout.kashidaLinks.map((k, kIdx) => (
              <line
                key={`k_${kIdx}`}
                x1={k.xRight}
                y1={k.y}
                x2={k.xLeft}
                y2={k.y}
                stroke="#8A948E"
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
            ))}

            {/* 2. Draw all edges (vertical stems from leaves, horizontal bars, vertical merge arrows) */}
            {layout.positionedList.map((pos) => {
              const isHigh = highlightedIds.has(pos.node.id);
              const strokeColor = isHigh ? '#B47D1E' : '#6B7872';
              const marker = isHigh ? 'url(#tarkibArrowGold)' : 'url(#tarkibArrowDefault)';

              return (
                <g key={`edges_${pos.node.id}`}>
                  {/* Leaf top token -> vertical arrow down to roleArabic */}
                  {pos.isLeaf && pos.tokenY !== undefined && (
                    <line
                      x1={pos.x}
                      y1={pos.tokenY + 12}
                      x2={pos.x}
                      y2={pos.roleY - 13}
                      stroke={strokeColor}
                      strokeWidth={isHigh ? 1.9 : 1.35}
                      markerEnd={marker}
                    />
                  )}

                  {/* Compound node: vertical drops from each child to barY + horizontal combining bar */}
                  {!pos.isLeaf && pos.barY !== undefined && pos.childEdges.length > 0 && (
                    <>
                      {/* Drop lines from children down to horizontal bar */}
                      {pos.childEdges.length > 1 &&
                        pos.childEdges.map((ce) => {
                          const childHigh = isHigh || highlightedIds.has(ce.childId);
                          return (
                            <line
                              key={`drop_${pos.node.id}_${ce.childId}`}
                              x1={ce.childX}
                              y1={ce.childBottomY + 1}
                              x2={ce.childX}
                              y2={pos.barY}
                              stroke={childHigh ? '#B47D1E' : '#6B7872'}
                              strokeWidth={childHigh ? 1.9 : 1.3}
                            />
                          );
                        })}

                      {/* Horizontal bridging line across children (or root constituents) */}
                      {pos.childEdges.length > 1 && (
                        <line
                          x1={pos.childEdges[0].childX}
                          y1={pos.barY}
                          x2={pos.childEdges[pos.childEdges.length - 1].childX}
                          y2={pos.barY}
                          stroke={strokeColor}
                          strokeWidth={isHigh ? 2 : 1.45}
                        />
                      )}

                      {/* Centered vertical arrow from horizontal bar down to compound Arabic label (non-root) */}
                      {!pos.isRoot && (
                        <line
                          x1={pos.x}
                          y1={pos.childEdges.length === 1 ? pos.childEdges[0].childBottomY + 1 : pos.barY}
                          x2={pos.x}
                          y2={pos.roleY - 13}
                          stroke={strokeColor}
                          strokeWidth={isHigh ? 1.9 : 1.35}
                          markerEnd={marker}
                        />
                      )}
                    </>
                  )}

                  {/* Optional Chained Role Arrow (e.g. الجملة الفعلية ثم ▼ خبر) */}
                  {pos.chainedY !== undefined && (
                    <line
                      x1={pos.x}
                      y1={pos.roleY + 12}
                      x2={pos.x}
                      y2={pos.chainedY - 13}
                      stroke={strokeColor}
                      strokeWidth={isHigh ? 1.9 : 1.35}
                      markerEnd={marker}
                    />
                  )}
                </g>
              );
            })}

            {/* 3. Draw Leaf Tokens & Interactive Arabic Role Nodes */}
            {layout.positionedList.map((pos) => {
              const isHigh = selectedNodeId === pos.node.id;
              const isInSubtree = highlightedIds.has(pos.node.id);
              const palette = getColorPalette(pos.node.colorScheme, isInSubtree);

              return (
                <g
                  key={`node_${pos.node.id}`}
                  className="cursor-pointer"
                  onClick={() =>
                    setSelectedNodeId(isHigh ? null : pos.node.id)
                  }
                >
                  {/* Top Row Arabic Token (Leaf only) */}
                  {pos.isLeaf && pos.tokenY !== undefined && pos.node.token && (
                    <text
                      x={pos.x}
                      y={pos.tokenY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily="'Amiri', serif"
                      fontSize="18.5"
                      fontWeight="bold"
                      fill={
                        pos.node.isImplicit
                          ? isInSubtree
                            ? '#8C5D0F'
                            : '#6B7872'
                          : isInSubtree
                          ? '#0F3D34'
                          : '#14241F'
                      }
                    >
                      {pos.node.token}
                    </text>
                  )}

                  {/* Concise Arabic Grammatical Role Label */}
                  <rect
                    x={pos.x - pos.boxWidth / 2}
                    y={pos.roleY - 12}
                    width={pos.boxWidth}
                    height={24}
                    rx={pos.isRoot ? 7 : 5}
                    fill={palette.fill}
                    stroke={pos.isRoot && !isInSubtree ? '#B47D1E' : palette.stroke}
                    strokeWidth={isHigh ? 1.8 : pos.isRoot ? 1.35 : 1}
                  />
                  <text
                    x={pos.x}
                    y={pos.roleY + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily="'Amiri', serif"
                    fontSize={pos.isRoot ? '14.5' : '13'}
                    fontWeight="bold"
                    fill={pos.isRoot && !isInSubtree ? '#0F3D34' : palette.text}
                  >
                    {pos.node.roleArabic}
                  </text>

                  {/* Optional Chained Arabic Label (e.g. خبر below الجملة الفعلية ثم) */}
                  {pos.chainedY !== undefined && pos.node.chainedRoleArabic && pos.chainedBoxWidth && (
                    <>
                      <rect
                        x={pos.x - pos.chainedBoxWidth / 2}
                        y={pos.chainedY - 12}
                        width={pos.chainedBoxWidth}
                        height={24}
                        rx={5}
                        fill={palette.fill}
                        stroke={palette.stroke}
                        strokeWidth={isHigh ? 1.8 : 1}
                      />
                      <text
                        x={pos.x}
                        y={pos.chainedY + 0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontFamily="'Amiri', serif"
                        fontSize="13"
                        fontWeight="bold"
                        fill={palette.text}
                      >
                        {pos.node.chainedRoleArabic}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive Node Rule Inspector (only appears when user taps a node) */}
      {selectedPosNode && (
        <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#DFC075] text-xs space-y-1.5 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap" dir="rtl">
              {selectedPosNode.node.token && (
                <span className="font-amiri text-base font-bold text-[#14241F] px-2 py-0.5 rounded bg-[#FAF3E3] border border-[#E6DAC0]">
                  {selectedPosNode.node.token}
                </span>
              )}
              <span className="font-amiri text-sm font-bold text-[#0F3D34]">
                {selectedPosNode.node.roleArabic}
                {selectedPosNode.node.chainedRoleArabic
                  ? ` ⟵ ${selectedPosNode.node.chainedRoleArabic}`
                  : ''}
              </span>
            </div>

            {onExplainWhy &&
              selectedPosNode.node.wordIndex !== undefined &&
              selectedPosNode.node.wordIndex >= 0 &&
              words[selectedPosNode.node.wordIndex] && (
                <button
                  type="button"
                  onClick={() => {
                    const targetWord = words[selectedPosNode.node.wordIndex!] || null;
                    onExplainWhy(targetWord, {
                      id: selectedPosNode.node.id,
                      span: [
                        selectedPosNode.node.wordIndex!,
                        selectedPosNode.node.wordIndex!,
                      ],
                      arabicLabel: selectedPosNode.node.roleArabic,
                      banglaLabel: getInspectorExplanation(selectedPosNode.node),
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF3DC] hover:bg-[#F7E5B4] text-[#8C5D0F] border border-[#DFC075] text-[11px] font-bold cursor-pointer transition-colors"
                >
                  <DynamicIdeaIcon className="w-3 h-3" />
                  <span>{isBn ? 'বিস্তারিত কারণ (Explain Why)' : isAr ? 'التعليل النحوي' : 'Explain Why?'}</span>
                </button>
              )}
          </div>

          {getInspectorExplanation(selectedPosNode.node) && (
            <p
              className={`text-[#2C3A34] leading-relaxed text-[11px] sm:text-xs ${isBn ? 'font-bengali' : ''} ${
                isAr ? 'font-amiri text-sm text-right' : ''
              }`}
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {getInspectorExplanation(selectedPosNode.node)}
            </p>
          )}
        </div>
      )}

      {/* Compact Bottom Hint */}
      {!selectedPosNode && (
        <div className="px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0] text-[10.5px] text-[#5B6862] flex items-center gap-1.5">
          <Info className="w-3 h-3 text-[#B47D1E] shrink-0" />
          <span className={`truncate ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'তারকীবের যেকোনো আরবি পদে ট্যাপ করলে সূত্র ও বিস্তারিত ব্যাখ্যা দেখা যাবে।'
              : isAr
              ? 'اضغط على أي دور نحوي في الشجرة لعرض القاعدة والشرح.'
              : 'Tap any Arabic role in the tree to inspect its grammatical rule.'}
          </span>
        </div>
      )}
    </div>
  );
});
