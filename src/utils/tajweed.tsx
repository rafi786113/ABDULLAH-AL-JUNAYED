/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Tajweed } from 'tajweed-ts';

export interface TajweedRule {
  id: string;
  code: string;
  nameArabic: string;
  nameBangla: string;
  nameEnglish: string;
  colorHex: string;
  tailwindClass: string;
  duration?: string;
  descriptionEn: string;
  descriptionBn: string;
  descriptionAr: string;
  exampleArabic?: string;
}

export const TAJWEED_RULES: Record<string, TajweedRule> = {
  g: {
    id: 'ghunnah',
    code: 'g',
    nameArabic: 'غُنَّة مَشْدُودَة',
    nameBangla: 'ওয়াজিব গুন্নাহ্',
    nameEnglish: 'Ghunnah (Obligatory Nasalization)',
    colorHex: '#059669',
    tailwindClass: 'text-emerald-700',
    duration: '2 Harakat (২ হরকত)',
    descriptionEn: 'Holding a rich nasal sound for 2 counts when Noon (نّ) or Meem (مّ) has a Shaddah.',
    descriptionBn: 'নূন (نّ) বা মীম (مّ) এ তাশদীদ থাকলে ২ হরকত পরিমাণ নাকের বাঁশিতে গুন্নাহ করা ওয়াজিব।',
    descriptionAr: 'صوت أغنّ يخرج من الخيشوم مقداره حركتان في النون والميم المشددتين.',
    exampleArabic: 'إِنَّ، عَمَّ',
  },
  q: {
    id: 'qalqalah',
    code: 'q',
    nameArabic: 'قَلْقَلَة',
    nameBangla: 'কলকলাহ্ (প্রতিধ্বনি)',
    nameEnglish: 'Qalqalah (Echoing / Bouncing)',
    colorHex: '#0284C7',
    tailwindClass: 'text-sky-700',
    descriptionEn: 'A resonant bouncing/echoing release on letters of قطب جد (ق, ط, ب, ج, د) when they carry Sukun or during Waqf.',
    descriptionBn: 'ক্বাফ, ত্বা, বা, জীম, দাল (قطب جد) সাকিন অবস্থায় বা থামার সময় ধাক্কা দিয়ে প্রতিধ্বনি তৈরি করা।',
    descriptionAr: 'اضطراب الصوت عند النطق بالحرف ساكناً حتى يُسمع له نبرة قوية في حروف (ق، ط، ب، ج، د).',
    exampleArabic: 'يَجْعَلْ، أَحَدْ، الْفَلَقْ',
  },
  m: {
    id: 'madd_obligatory',
    code: 'm',
    nameArabic: 'مَدّ وَاجِب / لَازِم',
    nameBangla: 'মাদ্দে ওয়াজিব ও লাযিম (দীর্ঘ টান)',
    nameEnglish: 'Madd (Long Prolongation 4-6)',
    colorHex: '#BE123C',
    tailwindClass: 'text-rose-700',
    duration: '4-6 Harakat (৪-৬ হরকত)',
    descriptionEn: 'Elongating the sound 4 to 6 counts due to Hamzah or an original Sukun/Shaddah following a Madd letter.',
    descriptionBn: 'মাদ্দের হরফের পর হামযা বা সাকিন/তাশদীদ আসলে ৪ থেকে ৬ হরকত পরিমাণ দীর্ঘ টেনে পড়া।',
    descriptionAr: 'المد الزائد بمقدار ٤ إلى ٦ حركات لوجود الهمز أو السكون الأصلي بعد حرف المد.',
    exampleArabic: 'جَآءَ، الضَّآلِّينَ',
  },
  p: {
    id: 'madd_arid',
    code: 'p',
    nameArabic: 'مَدّ عَارِض لِلسُّكُون / جَائِز',
    nameBangla: 'মাদ্দে আরিদ / জায়েয',
    nameEnglish: 'Madd \'Arid / Ja\'iz (Permissible 2-4-6)',
    colorHex: '#C2410C',
    tailwindClass: 'text-orange-700',
    duration: '2, 4 or 6 Harakat (২, ৪ বা ৬ হরকত)',
    descriptionEn: 'Permissible elongation (2, 4, or 6 counts) occurring before a temporary pause (Waqf).',
    descriptionBn: 'আয়াত বা শব্দের শেষে ওয়াক্‌ফ করার কারণে শেষ হরফের সাকিনে ২, ৪ বা ৬ হরকত টেনে পড়ার নিয়ম।',
    descriptionAr: 'هو أن يأتي بعد حرف المد سكون عارض لأجل الوقف، ويجوز مده حركتين أو أربعاً أو ستاً.',
    exampleArabic: 'الْعَالَمِينَ، الرَّحِيمِ',
  },
  c: {
    id: 'ikhfa',
    code: 'c',
    nameArabic: 'إِخْفَاء حَقِيقِيّ',
    nameBangla: 'ইখফাহ্ (লুকিয়ে গুন্নাহ)',
    nameEnglish: 'Ikhfa\' (Concealment with Ghunnah)',
    colorHex: '#7C3AED',
    tailwindClass: 'text-purple-700',
    duration: '2 Harakat (২ হরকত)',
    descriptionEn: 'Hiding the Noon Sakinah or Tanween sound with a light nasal sound before 15 Ikhfa letters.',
    descriptionBn: 'নূন সাকিন বা তানবীনের পর ইখফার ১৫টি হরফের কোনোটি আসলে নাক দিয়ে লুকিয়ে গুন্নাহ সহকারে পড়া।',
    descriptionAr: 'النطق بالنون الساكنة أو التنوين بصفة بين الإظهار والإدغام مع بقاء الغنة بمقدار حركتين.',
    exampleArabic: 'مِنْ قَبْلِ، كُنتُمْ',
  },
  i: {
    id: 'iqlab',
    code: 'i',
    nameArabic: 'إِقْلَاب',
    nameBangla: 'ইক্বলাব (মীমে রূপান্তর)',
    nameEnglish: 'Iqlab (Conversion to Meem)',
    colorHex: '#B45309',
    tailwindClass: 'text-amber-700',
    duration: '2 Harakat (২ হরকত)',
    descriptionEn: 'Changing the sound of Noon Sakinah or Tanween into a hidden Meem with Ghunnah when followed by Ba (ب).',
    descriptionBn: 'নূন সাকিন বা তানবীনের পরে বা (ب) আসলে তাকে মীমে (م) রূপান্তরিত করে গুন্নাহ সহকারে পড়া।',
    descriptionAr: 'قلب النون الساكنة أو التنوين ميماً مخفاة مع الغنة عند ملاقاتها لحرف الباء.',
    exampleArabic: 'مِنْۢ بَعْدِ، سَمِيعٌۢ بَصِيرٌ',
  },
  u: {
    id: 'idgham',
    code: 'u',
    nameArabic: 'إِدْغَام بـِ/بِغَيْرِ غُنَّة',
    nameBangla: 'ইদগাম (মিলিয়ে পড়া)',
    nameEnglish: 'Idgham (Merging of Letters)',
    colorHex: '#0D9488',
    tailwindClass: 'text-teal-700',
    duration: '2 Harakat / 0 Harakat',
    descriptionEn: 'Merging Noon Sakinah or Tanween into the letters of يرملون (Yarmalun).',
    descriptionBn: 'নূন সাকিন বা তানবীনকে পরবর্তী হরফের সাথে মিলিয়ে পড়া (ইয়া, র, মীম, লাম, ওয়াও, নূন)।',
    descriptionAr: 'إدخال حرف ساكن في حرف متحرك بحيث يصيران حرفاً واحداً مشدداً في حروف (يرملون).',
    exampleArabic: 'مَن يَّقُولُ، مِن رَّبِّهِمْ',
  },
  n: {
    id: 'madd_tabii',
    code: 'n',
    nameArabic: 'مَدّ طَبِيعِيّ',
    nameBangla: 'মাদ্দে ত্ববায়ীয়্যাহ্ (স্বাভাবিক টান)',
    nameEnglish: 'Madd Tabii (Natural 2 Counts)',
    colorHex: '#B47D1E',
    tailwindClass: 'text-amber-700',
    duration: '2 Harakat (২ হরকত)',
    descriptionEn: 'Natural elongation of Alif, Waw, or Ya for 2 counts without external causes.',
    descriptionBn: 'আলিফ, ওয়াও বা ইয়া এর স্বাভাবিক দুই হরকত পরিমাণ টান।',
    descriptionAr: 'هو المد الذي لا تقوم ذات الحرف إلا به ولا يتوقف على سبب، مقداره حركتان.',
    exampleArabic: 'قَالَ، يَقُولُ، قِيلَ',
  },
  h: {
    id: 'hamzat_wasl',
    code: 'h',
    nameArabic: 'هَمْزَةُ الْوَصْل',
    nameBangla: 'হামযাতুল ওয়াসল (সংযোগকারী হামযা)',
    nameEnglish: 'Hamzatul Wasl (Silent in Flow)',
    colorHex: '#6B7280',
    tailwindClass: 'text-[#5B6862]',
    descriptionEn: 'Connecting Hamzah that is pronounced when starting speech, but dropped when reciting continuously.',
    descriptionBn: 'যে হামযা দিয়ে তিলাওয়াত শুরু করলে পড়া হয় কিন্তু পূর্ববর্তী শব্দের সাথে মিলিয়ে পড়লে উচ্চারিত হয় না।',
    descriptionAr: 'همزة تثبت ابتداءً وتسقط وصلاً للتمكن من النطق بالحرف الساكن.',
    exampleArabic: 'ٱسْمُ، ٱلْحَمْدُ',
  },
  l: {
    id: 'lam_shamsiyyah',
    code: 'l',
    nameArabic: 'لَامٌ شَمْسِيَّة',
    nameBangla: 'লামে শামসিয়্যাহ্ (অননুচ্চারিত লাম)',
    nameEnglish: 'Lam Shamsiyyah (Assimilated Silent Lam)',
    colorHex: '#6B7280',
    tailwindClass: 'text-[#5B6862]',
    descriptionEn: 'The Lam of the definite article is assimilated and not pronounced before solar letters.',
    descriptionBn: 'আলিফ-লামের লাম হরফটি পরবর্তী হরফের সাথে মিশে যায় এবং নিজে উচ্চারিত হয় না।',
    descriptionAr: 'اللام التي تدغم فيما بعدها من الحروف الشمسية الأربعة عشر.',
    exampleArabic: 'ٱلرَّحْمَـٰنِ، ٱلشَّمْسُ',
  },
};

// Singleton tajweed parser instance
const parser = new Tajweed();

// Class name to rule mapping
const CLASS_TO_RULE_CODE: Record<string, string> = {
  ghn: 'g',
  qlq: 'q',
  madda_necessary: 'm',
  madda_obligatory: 'm',
  madda_permissible: 'p',
  madda_normal: 'n',
  ikhf: 'c',
  ikhf_shfw: 'c',
  iqlb: 'i',
  idgh_ghn: 'u',
  idgh_w_ghn: 'u',
  idghm_shfw: 'u',
  ham_wasl: 'h',
  slnt: 'l',
  idgh_mus: 'l',
};

export function findTajweedRuleByClass(className: string): TajweedRule | null {
  const classes = className.split(/\s+/);
  for (const c of classes) {
    const code = CLASS_TO_RULE_CODE[c];
    if (code && TAJWEED_RULES[code]) {
      return TAJWEED_RULES[code];
    }
  }
  return null;
}

interface TajweedAyahRendererProps {
  tajweedText: string;
  plainText: string;
  isTajweedActive: boolean;
  className?: string;
  onRuleClick?: (rule: TajweedRule) => void;
}

export const TajweedAyahRenderer: React.FC<TajweedAyahRendererProps> = React.memo(({
  tajweedText,
  plainText,
  isTajweedActive,
  className = '',
  onRuleClick,
}) => {
  // Parse markup with tajweed-ts unconditionally before any early return (React Rules of Hooks)
  const parsedHtml = useMemo(() => {
    if (!isTajweedActive || !tajweedText) {
      return plainText;
    }
    try {
      if (!tajweedText.includes('[')) {
        return plainText;
      }
      const raw = parser.parse(tajweedText, false);
      // Strip redundant data-* attributes to minimize DOM memory & selection traversal cost
      return raw.replace(/ data-(?:type|description|tajweed)="[^"]*"/g, '');
    } catch (e) {
      console.warn('Tajweed parsing fallback:', e);
      return plainText;
    }
  }, [isTajweedActive, tajweedText, plainText]);

  // If Tajweed mode is turned OFF or no tajweed markup is provided, render plain text
  if (!isTajweedActive || !tajweedText) {
    return <span className={className}>{plainText}</span>;
  }

  // Click handler to open Tajweed Rule guide on tap (ignore if user is selecting text to copy)
  const handleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (!onRuleClick) return;
    const selectionText = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (selectionText && selectionText.length > 0) return;
    const target = (e.target as HTMLElement).closest('tajweed');
    if (target) {
      const rule = findTajweedRuleByClass(target.className);
      if (rule) {
        e.stopPropagation();
        onRuleClick(rule);
      }
    }
  };

  return (
    <span
      className={className}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: parsedHtml }}
    />
  );
});

TajweedAyahRenderer.displayName = 'TajweedAyahRenderer';
