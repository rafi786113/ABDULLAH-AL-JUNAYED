/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExplanationLanguage = 'en' | 'bn' | 'ar';

export type GrammarDepartment = 'tahqiq' | 'tarkib' | 'both';

export interface AttachedTokenPart {
  part: string; // e.g. "فَـ", "أَسْقَيْ", "نَا", "كُمُ", "وهُ"
  type: 'prefix' | 'stem' | 'suffix'; // سابق / جذر أو جذع / لاحق
  meaning: string; // e.g. "الفاء عاطفة تفيد التعقيب", "ضمير متصل في محل رفع فاعل"
}

export interface MorphologicalBreakdown {
  word: string; // The token with full diacritics
  cleanWord: string; // Without diacritics
  wordType: 'فعل' | 'اسم' | 'حرف'; // Part of speech
  subType?: string; // e.g. فعل ماض، اسم مشتق (اسم فاعل)، اسم جامد، حرف جر

  // Core requested fields:
  sighah: string; // الصيغة: e.g. "مفرد مذكر غائب - فعل ماض مبني للمجهول"
  bahath: string; // البحث: e.g. "بحث ماضي معروف مثبت" or "بحث مضارع منفي بـ لم"
  baab: string; // الباب: e.g. "باب نَصَرَ يَنْصُرُ (فَعَلَ - يَفْعُلُ)" or "باب اسْتِفْعَال (ثلاثي مزيد بثلاثة أحرف)"
  baabMeaning?: string; // المعنى المستفاد من الباب كالطلب أو التعدية أو المطاوعة
  masdar: string; // المصدر: e.g. "إِكْرَام" or "عِلْم"
  masdarType?: string; // e.g. "مصدر أصلي صريح", "مصدر ميمي", "اسم مرة"

  // Subtle morphological fields:
  root: string; // الجذر: e.g. "ع - ل - م"
  maddah?: string; // المادة: e.g. "ر + ج + ع"
  jins?: string; // الجنس (هفت جنس): e.g. "صحيح" / "معتل أجوف" / "مهموز"
  rootClassification: string; // نوع الجذر: e.g. "صحيح سالم", "معتل أجوف واوي", "مهموز الفاء", "مضعف ثلاثي"
  meaning?: string; // المعنى السياقي والدقيق للكلمة
  mizanSarfi: string; // الوزن الصرفي: e.g. "فَعَلَ", "مُسْتَفْعِل", "فُعُول", "تَفَعَّلَ"
  morphophonemicChange?: string; // الإعلال والإبدال والنقل والحذف: e.g. "أصلها قَوَلَ: تحركت الواو وانفتح ما قبلها فقُلبت ألفاً"
  cliticDecomposition?: AttachedTokenPart[]; // تفكيك الزوائد والضمائر

  // Syntactic fields (الإعراب):
  irabRole: string; // الموقع الإعرابي: e.g. "فاعل مرفوع", "مفعول به ثانٍ منصوب", "خبر المبتدأ"
  irabCase: 'مرفوع' | 'منصوب' | 'مجرور' | 'مجزوم' | 'مبني'; // الحالة الإعرابية
  irabSign: string; // علامة الإعراب: e.g. "الضمة الظاهرة على آخره", "الياء لأنه جمع مذكر سالم", "حذف حرف العلة"
  irabFull: string; // الإعراب التفصيلي الكامل والشامل
  syntacticDependencies?: string; // متعلقات الكلمة (متعلق بـ الفعل كذا، أو متعلق بمحذوف خبر...)
  subtleNote?: string; // نكتة بلاغية أو لفتة نحوية صرفية دقيقة
  explainWhy?: GrammarExplainWhy;
  segmentation?: WordSegmentation;
}

export interface GrammarExplainWhy {
  ruleName: string; // e.g. "فاعل مرفوع"
  whyApplied: string; // কেন এই নিয়মটি প্রযোজ্য হলো
  caseExplanation: string; // মারফু / মানসুব / মাজরুর / মাজযুম হওয়ার কারণ
  signExplanation: string; // প্রকাশ্য/অনুমিত চিহ্ন হওয়ার কারণ
  grammaticalOperator?: string; // العامل النحوي (আমিল ও চালিকাশক্তি)
  relationshipToSentence?: string; // বাক্যের অন্বয় ও সম্পর্কের বিবরণ
  classicalRuleQuote?: string; // শাস্ত্রীয় সূত্র (الآجرومية / هداية النحو / شذا العرف)
}

export interface WordAffix {
  token?: string;
  text?: string;
  type: string;
  meaning?: string;
}

export interface WordSegmentation {
  prefixes?: WordAffix[];
  stem: {
    text: string;
    pos?: 'اسم' | 'فعل' | 'حرف' | string;
    pattern?: string;
    root?: string;
    type?: string;
    meaning?: string;
  };
  suffixes?: WordAffix[];
}

export interface SentenceClauseIrab {
  clause: string; // الجملة أو شبه الجملة
  clauseType: string; // فعلية، اسمية، شبه جملة
  hasPosition: boolean; // لها محل أم لا محل لها من الإعراب
  irabPosition: string; // e.g. "في محل رفع خبر المبتدأ" or "ابتدائية لا محل لها من الإعراب"
  reason: string; // التعليل
}

export interface QuranReferenceInfo {
  isQuranic?: boolean;
  isCompleteAyah?: boolean;
  surahNameArabic: string; // e.g. "سورة البقرة"
  surahNameBangla: string; // e.g. "সূরা আল-বাক্বারাহ"
  surahNameEnglish: string; // e.g. "Surah Al-Baqarah"
  surahNumber: number; // e.g. 2
  ayahNumber: string | number; // e.g. "44"
  ayahSnippetArabic?: string; // النص القرآني المضبوط
}

export interface ShanENuzulInfo {
  hasShanENuzul: boolean;
  title: string; // e.g. "এ আয়াতের শানে নুযূল"
  narrations: Array<{
    point: number;
    text: string;
    source?: string; // e.g. "বায়যাবি", "হযরত আব্দুল্লাহ ইবনে আব্বাস (রাযি.) হতে বর্ণিত"
  }>;
  generalContext?: string;
}

export interface RelatedHadithItem {
  point: number;
  arabicText?: string;
  text: string;
  narrator?: string;
  source: string;
  hadithNumber?: string;
}

export interface RelatedHadithsInfo {
  hasRelatedHadiths: boolean;
  title: string; // e.g. "এ আয়াত সম্পর্কিত সহীহ হাদীস"
  hadiths: RelatedHadithItem[];
}

export interface TarkibStep {
  token: string; // e.g. "و", "انتم", "تتلون", "الكتاب"
  roleText: string; // e.g. "এখানে و হলো حالیة", "انتم হলো مبتدأ", "تتلون হলো فعل ও ফায়েল", "الكتاب হলো مفعول به"
  roleArabic?: string;
  caseType?: 'مرفوع' | 'منصوب' | 'مجرور' | 'مجزوم' | 'مبني';
  targetToken?: string;
  relationType?: string;
  explainWhy?: {
    whyRule?: string;
    ruleDetail?: string;
    ruleName?: string;
    whyApplied?: string;
    caseExplanation?: string;
    signExplanation?: string;
    grammaticalOperator?: string;
    relationshipToSentence?: string;
    classicalRuleQuote?: string;
  };
}

export interface SyntaxDependencyArc {
  sourceWordIndex: number;
  targetWordIndex: number;
  sourceText?: string;
  targetText?: string;
  sourceToken?: string;
  targetToken?: string;
  relationArabic: string; // فاعل, مفعول به, متعلق, مضاف إليه, معطوف, صلة, نعت, حال, خبر
  relationBangla?: string;
  relationType?: string;
  explanation?: string;
}

export interface HierarchicalComponent {
  name?: string; // e.g. مبتدأ / خبر / فعل / فاعل
  roleArabic?: string;
  roleBangla?: string;
  text: string;
  caseStatus?: string;
  subStructure?: string;
  subComponents?: HierarchicalComponent[];
}

export interface HierarchicalStructure {
  rootType?: string; // جملة اسمية / جملة فعلية / شبه جملة
  mainType?: string;
  arabicName?: string;
  banglaName?: string;
  components: HierarchicalComponent[];
}

export interface ClassicalTarkibItem {
  id: string;
  span: [number, number]; // token index start & end inclusive
  arabicLabel: string;
  banglaLabel: string;
  englishLabel?: string;
  detailArabic?: string;
  detailBangla?: string;
  targetId?: string; // id of item it connects to (e.g. muta'alliq connects to head)
  relationType?: 'mutaalliq' | 'silah' | 'khabar' | 'idafah' | 'wasf' | 'jumla' | 'mubtada' | 'fail' | 'maful';
  colorScheme?: 'amber' | 'emerald' | 'sky' | 'rose' | 'indigo' | 'purple';
}

export interface ClassicalTarkibTier {
  tierLevel: number;
  tierNameArabic: string;
  tierNameBangla: string;
  tierNameEnglish: string;
  items: ClassicalTarkibItem[];
}

export interface TarkibTreeNode {
  id: string;
  /** Concise Arabic word, split morpheme, or elided word in parentheses e.g. "(هُوَ)", "(مَوْجُودٌ)" */
  token?: string;
  /** 0-based index into words[] if mapped to a top token card */
  wordIndex?: number;
  /** True for implied/hidden elements like (هو) or (موجودٌ) */
  isImplicit?: boolean;
  /** True when this morpheme is attached to the preceding leaf of the same word (draws top kashida bridge) */
  attachedToPrev?: boolean;
  /** Concise pure classical Arabic role label ONLY (e.g. مبتدأ، خبر، فعل، فاعل، مفعول به، الجملة الفعلية ثم، الجملة الاسمية) */
  roleArabic: string;
  /** Optional direct vertical promotion below roleArabic (e.g. "خبر" under "الجملة الفعلية ثم") */
  chainedRoleArabic?: string;
  colorScheme?: 'amber' | 'emerald' | 'sky' | 'rose' | 'purple' | 'indigo';
  /** Pedagogical rule explanation shown ONLY in bottom inspector on tap (never inside diagram nodes) */
  explanationEn?: string;
  explanationBn?: string;
  explanationAr?: string;
  /** Ordered children Right-to-Left (index 0 = rightmost constituent) */
  children?: TarkibTreeNode[];
}

export interface FlatTarkibNode {
  id: string;
  order: number;
  token?: string;
  wordIndex?: number;
  isImplicit?: boolean;
  attachedToPrev?: boolean;
  roleArabic: string;
  chainedRoleArabic?: string;
  childIds?: string[];
  colorScheme?: 'amber' | 'emerald' | 'sky' | 'rose' | 'purple' | 'indigo';
  explanation?: string;
}

export interface TarkibInfo {
  title: string; // "تركيب الجملة" / "তারকীব"
  breakdownSteps: TarkibStep[];
  syntaxArcs?: SyntaxDependencyArc[];
  classicalTarkibTiers?: ClassicalTarkibTier[];
  tarkibTree?: TarkibTreeNode;
  tarkibNodes?: FlatTarkibNode[];
  hierarchicalStructure?: HierarchicalStructure;
  synthesisText: string;
  finalSentenceType: string;
}

export interface FullAnalysisResponse {
  input: string; // Original text input
  diacritizedText: string; // Fully vowelled classical text
  analysisSummary: string; // High-level scholarly summary
  sentenceType: 'جملة فعلية' | 'جملة اسمية' | 'شبه جملة' | 'مفردة لغوية مستقلة';
  isQuranic?: boolean;
  quranReference?: QuranReferenceInfo;
  shanENuzul?: ShanENuzulInfo;
  relatedHadiths?: RelatedHadithsInfo;
  tarkib?: TarkibInfo;
  words: MorphologicalBreakdown[];
  clauses?: SentenceClauseIrab[];
  sarfConjugationTable?: {
    past: string; // الماضي (نَصَرَ)
    present: string; // المضارع (يَنْصُرُ)
    imperative: string; // الأمر (اُنْصُرْ)
    passivePast: string; // الماضي المجهول (نُصِرَ)
    passivePresent: string; // المضارع المجهول (يُنْصَرُ)
    activeParticiple: string; // اسم الفاعل (نَاصِر)
    passiveParticiple: string; // اسم المفعول (مَنْصُور)
    masdar: string; // المصدر (نَصْر)
  };
}
