/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExplanationLanguage } from '../types/grammar';

export interface AsmaUlHusnaEntry {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: Record<ExplanationLanguage, string>;
}

export const ASMA_UL_HUSNA: AsmaUlHusnaEntry[] = [
  {
    number: 1,
    arabic: 'الرَّحْمٰنُ',
    transliteration: 'Ar-Rahman',
    meaning: {
      en: 'The Most Merciful',
      bn: 'পরম করুণাময়',
      ar: 'ذو الرحمة الواسعة التي وسعت كل شيء',
    },
  },
  {
    number: 2,
    arabic: 'الرَّحِيمُ',
    transliteration: 'Ar-Rahim',
    meaning: {
      en: 'The Bestower of Mercy',
      bn: 'অতিশয় দয়ালু',
      ar: 'المُنعِم بالرحمة الخاصة على عباده المؤمنين',
    },
  },
  {
    number: 3,
    arabic: 'الْمَلِكُ',
    transliteration: 'Al-Malik',
    meaning: {
      en: 'The Sovereign Lord',
      bn: 'সর্বময় ক্ষমতার অধিপতি',
      ar: 'المالك لجميع المخلوقات المتصرف في ملكه',
    },
  },
  {
    number: 4,
    arabic: 'الْقُدُّوسُ',
    transliteration: 'Al-Quddus',
    meaning: {
      en: 'The Pure & Holy',
      bn: 'অতি পবিত্র ও নিষ্কলুষ',
      ar: 'المنزّه عن كل عيب ونقص',
    },
  },
  {
    number: 5,
    arabic: 'السَّلَامُ',
    transliteration: 'As-Salam',
    meaning: {
      en: 'The Source of Peace',
      bn: 'শান্তি ও নিরাপত্তার উৎস',
      ar: 'السالم من كل نقص ومانح السلامة والأمان',
    },
  },
  {
    number: 6,
    arabic: 'الْمُؤْمِنُ',
    transliteration: "Al-Mu'min",
    meaning: {
      en: 'The Granter of Security',
      bn: 'নিরাপত্তা ও ঈমান দানকারী',
      ar: 'المصدّق لرسله وواهب الأمن لعباده',
    },
  },
  {
    number: 7,
    arabic: 'الْمُهَيْمِنُ',
    transliteration: 'Al-Muhaymin',
    meaning: {
      en: 'The Supreme Guardian',
      bn: 'সর্বজ্ঞ রক্ষণাবেক্ষণকারী',
      ar: 'الرقيب الحافظ المطلع على كل شيء',
    },
  },
  {
    number: 8,
    arabic: 'الْعَزِيزُ',
    transliteration: 'Al-Aziz',
    meaning: {
      en: 'The Almighty',
      bn: 'মহাপরাক্রমশালী',
      ar: 'الغالب الذي لا يُقهر ولا يُغلب',
    },
  },
  {
    number: 9,
    arabic: 'الْجَبَّارُ',
    transliteration: 'Al-Jabbar',
    meaning: {
      en: 'The Compeller & Restorer',
      bn: 'মহাশক্তিধর ও ভগ্নহৃদয় জোড়া দানকারী',
      ar: 'الذي تنفذ مشيئته ويجبر كسر المنكسرين',
    },
  },
  {
    number: 10,
    arabic: 'الْمُتَكَبِّرُ',
    transliteration: 'Al-Mutakabbir',
    meaning: {
      en: 'The Supreme in Greatness',
      bn: 'সর্বশ্রেষ্ঠ ও অতুলনীয় গৌরবের অধিকারী',
      ar: 'المتعالي عن صفات الخلق ذو الكبرياء والعظمة',
    },
  },
  {
    number: 11,
    arabic: 'الْخَالِقُ',
    transliteration: 'Al-Khaliq',
    meaning: {
      en: 'The Creator',
      bn: 'মহাস্রষ্টা',
      ar: 'المبدع الذي أوجد الأشياء من العدم',
    },
  },
  {
    number: 12,
    arabic: 'الْبَارِئُ',
    transliteration: 'Al-Bari',
    meaning: {
      en: 'The Maker of Order',
      bn: 'নিখুঁতভাবে সৃষ্টিকারী',
      ar: 'الذي خلق الخلق وأبرأهم من التفاوت',
    },
  },
  {
    number: 13,
    arabic: 'الْمُصَوِّرُ',
    transliteration: 'Al-Musawwir',
    meaning: {
      en: 'The Shaper of Beauty',
      bn: 'অবয়ব ও রূপ দানকারী',
      ar: 'الذي صوّر المخلوقات وأعطى كل شيء صورته',
    },
  },
  {
    number: 14,
    arabic: 'الْغَفَّارُ',
    transliteration: 'Al-Ghaffar',
    meaning: {
      en: 'The Repeatedly Forgiving',
      bn: 'মহা ক্ষমাশীল',
      ar: 'كثير المغفرة والستر لذنوب عباده',
    },
  },
  {
    number: 15,
    arabic: 'الْقَهَّارُ',
    transliteration: 'Al-Qahhar',
    meaning: {
      en: 'The All-Subduing',
      bn: 'সর্বজয়ী ও মহাপরাক্রান্ত',
      ar: 'الذي خضعت له الرقاب ودان له كل شيء',
    },
  },
  {
    number: 16,
    arabic: 'الْوَهَّابُ',
    transliteration: 'Al-Wahhab',
    meaning: {
      en: 'The Supreme Bestower',
      bn: 'অবিরাম দানকারী',
      ar: 'كثير العطاء والهبات بغير عوض',
    },
  },
  {
    number: 17,
    arabic: 'الرَّزَّاقُ',
    transliteration: 'Ar-Razzaq',
    meaning: {
      en: 'The Constant Provider',
      bn: 'সর্বজীবের রিযিকদাতা',
      ar: 'المتكفل بأرزاق جميع المخلوقات',
    },
  },
  {
    number: 18,
    arabic: 'الْفَتَّاحُ',
    transliteration: 'Al-Fattah',
    meaning: {
      en: 'The Opener & Granter of Victory',
      bn: 'কল্যাণের দ্বার উন্মুক্তকারী',
      ar: 'الذي يفتح أبواب الرحمة والرزق والنصر',
    },
  },
  {
    number: 19,
    arabic: 'الْعَلِيمُ',
    transliteration: 'Al-Alim',
    meaning: {
      en: 'The All-Knowing',
      bn: 'সর্বজ্ঞ',
      ar: 'الذي أحاط علمه بالظواهر والبواطن',
    },
  },
  {
    number: 20,
    arabic: 'الْقَابِضُ',
    transliteration: 'Al-Qabid',
    meaning: {
      en: 'The Withholder',
      bn: 'সংকোচনকারী',
      ar: 'الذي يقبض الأرواح والأرزاق بحكمته',
    },
  },
  {
    number: 21,
    arabic: 'الْبَاسِطُ',
    transliteration: 'Al-Basit',
    meaning: {
      en: 'The Expander',
      bn: 'প্রশস্তকারী',
      ar: 'الذي يبسط الرزق والرحمة لمن يشاء',
    },
  },
  {
    number: 22,
    arabic: 'الْخَافِضُ',
    transliteration: 'Al-Khafid',
    meaning: {
      en: 'The Abaser of the Arrogant',
      bn: 'অহংকারীদের অবনতকারী',
      ar: 'الذي يخفض الجبارين والمتكبرين بعدله',
    },
  },
  {
    number: 23,
    arabic: 'الرَّافِعُ',
    transliteration: "Ar-Rafi'",
    meaning: {
      en: 'The Exalter',
      bn: 'মর্যাদা উন্নীতকারী',
      ar: 'الذي يرفع أولياءه والمؤمنين قدراً ومكانة',
    },
  },
  {
    number: 24,
    arabic: 'الْمُعِزُّ',
    transliteration: "Al-Mu'izz",
    meaning: {
      en: 'The Bestower of Honor',
      bn: 'সম্মান দানকারী',
      ar: 'الذي يهب العزة والكرامة لمن يشاء',
    },
  },
  {
    number: 25,
    arabic: 'الْمُذِلُّ',
    transliteration: 'Al-Mudhill',
    meaning: {
      en: 'The Humiliator of Tyrants',
      bn: 'অপমানকারী (অবাধ্যদের)',
      ar: 'الذي يذل أعداءه وأهل الكبر بعدله',
    },
  },
  {
    number: 26,
    arabic: 'السَّمِيعُ',
    transliteration: "As-Sami'",
    meaning: {
      en: 'The All-Hearing',
      bn: 'সর্বশ্রোতা',
      ar: 'الذي يسمع جميع الأصوات سرها وجهرها',
    },
  },
  {
    number: 27,
    arabic: 'الْبَصِيرُ',
    transliteration: 'Al-Basir',
    meaning: {
      en: 'The All-Seeing',
      bn: 'সর্বদ্রষ্টা',
      ar: 'الذي يرى كل شيء ولا يخفى عليه خافية',
    },
  },
  {
    number: 28,
    arabic: 'الْحَكَمُ',
    transliteration: 'Al-Hakam',
    meaning: {
      en: 'The Supreme Judge',
      bn: 'অটল ন্যায়বিচারক',
      ar: 'الحاكم العدل الذي لا رادّ لحكمه',
    },
  },
  {
    number: 29,
    arabic: 'الْعَدْلُ',
    transliteration: 'Al-Adl',
    meaning: {
      en: 'The Utterly Just',
      bn: 'পরম ন্যায়পরায়ণ',
      ar: 'المنزّه عن الظلم والجور في أحكامه',
    },
  },
  {
    number: 30,
    arabic: 'اللَّطِيفُ',
    transliteration: 'Al-Latif',
    meaning: {
      en: 'The Subtle & Most Gentle',
      bn: 'সূক্ষ্মদর্শী ও পরম স্নেহশীল',
      ar: 'العالم بدقائق الأمور الرفيق بعباده',
    },
  },
  {
    number: 31,
    arabic: 'الْخَبِيرُ',
    transliteration: 'Al-Khabir',
    meaning: {
      en: 'The All-Aware',
      bn: 'সর্ববিষয়ে অবহিত',
      ar: 'المطلع على حقائق الأشياء وبواطنها',
    },
  },
  {
    number: 32,
    arabic: 'الْحَلِيمُ',
    transliteration: 'Al-Halim',
    meaning: {
      en: 'The Most Forbearing',
      bn: 'অত্যন্ত সহনশীল',
      ar: 'الذي لا يعاجل بالعقوبة مع قدرته',
    },
  },
  {
    number: 33,
    arabic: 'الْعَظِيمُ',
    transliteration: 'Al-Azim',
    meaning: {
      en: 'The Magnificent',
      bn: 'মহান ও সর্বশ্রেষ্ঠ',
      ar: 'البالغ غاية العظمة والجلال',
    },
  },
  {
    number: 34,
    arabic: 'الْغَفُورُ',
    transliteration: 'Al-Ghafur',
    meaning: {
      en: 'The All-Forgiving',
      bn: 'পরম ক্ষমাকারী',
      ar: 'الذي يغفر الذنوب ويصفح عن التائبين',
    },
  },
  {
    number: 35,
    arabic: 'الشَّكُورُ',
    transliteration: 'Ash-Shakur',
    meaning: {
      en: 'The Most Appreciative',
      bn: 'গুণগ্রাহী ও প্রতিদানদাতা',
      ar: 'الذي يضاعف أجر العمل الصالح القليل',
    },
  },
  {
    number: 36,
    arabic: 'الْعَلِيُّ',
    transliteration: 'Al-Aliyy',
    meaning: {
      en: 'The Most High',
      bn: 'সর্বোচ্চ মর্যাদাবান',
      ar: 'المتعالي في ذاته وصفاته وقدره',
    },
  },
  {
    number: 37,
    arabic: 'الْكَبِيرُ',
    transliteration: 'Al-Kabir',
    meaning: {
      en: 'The Most Great',
      bn: 'সুমহান',
      ar: 'الأعظم من كل شيء جلالاً وقدراً',
    },
  },
  {
    number: 38,
    arabic: 'الْحَفِيظُ',
    transliteration: 'Al-Hafiz',
    meaning: {
      en: 'The Preserver & Protector',
      bn: 'সর্বসংরক্ষক',
      ar: 'الحافظ لجميع المخلوقات والأعمال',
    },
  },
  {
    number: 39,
    arabic: 'الْمُقِيتُ',
    transliteration: 'Al-Muqit',
    meaning: {
      en: 'The Sustainer',
      bn: 'জীবনোপকরণ ও শক্তিদাতা',
      ar: 'المقتدر على كل شيء ورازق الأقوات',
    },
  },
  {
    number: 40,
    arabic: 'الْحَسِيبُ',
    transliteration: 'Al-Hasib',
    meaning: {
      en: 'The Reckoner',
      bn: 'হিসাব গ্রহণকারী ও যথেষ্ট',
      ar: 'الكافي عباده والمحاسب على أعمالهم',
    },
  },
  {
    number: 41,
    arabic: 'الْجَلِيلُ',
    transliteration: 'Al-Jalil',
    meaning: {
      en: 'The Majestic',
      bn: 'মহাগৌরবময়',
      ar: 'الموصوف بصفات الجلال والكمال',
    },
  },
  {
    number: 42,
    arabic: 'الْكَرِيمُ',
    transliteration: 'Al-Karim',
    meaning: {
      en: 'The Most Generous',
      bn: 'মহাউদার ও দয়াময়',
      ar: 'الجواد المعطي الذي لا ينفد عطاؤه',
    },
  },
  {
    number: 43,
    arabic: 'الرَّقِيبُ',
    transliteration: 'Ar-Raqib',
    meaning: {
      en: 'The Ever-Watchful',
      bn: 'সদা পর্যবেক্ষক',
      ar: 'المطلع الحافظ الذي لا يغيب عنه شيء',
    },
  },
  {
    number: 44,
    arabic: 'الْمُجِيبُ',
    transliteration: 'Al-Mujib',
    meaning: {
      en: 'The Responder to Prayer',
      bn: 'দোয়া কবুলকারী',
      ar: 'الذي يجيب دعاء الداعين ويغيث المضطرين',
    },
  },
  {
    number: 45,
    arabic: 'الْوَاسِعُ',
    transliteration: "Al-Wasi'",
    meaning: {
      en: 'The All-Encompassing',
      bn: 'সর্বব্যাপী ও অসীম প্রাচুর্যময়',
      ar: 'الذي وسع علمه ورحمته وغناه كل شيء',
    },
  },
  {
    number: 46,
    arabic: 'الْحَكِيمُ',
    transliteration: 'Al-Hakim',
    meaning: {
      en: 'The All-Wise',
      bn: 'মহা প্রজ্ঞাময়',
      ar: 'الذي يضع كل شيء في موضعه بحكمة بالغة',
    },
  },
  {
    number: 47,
    arabic: 'الْوَدُودُ',
    transliteration: 'Al-Wadud',
    meaning: {
      en: 'The Most Loving',
      bn: 'পরম স্নেহময় ও ভালোবাসার আধার',
      ar: 'المحب لعباده الصالحين والمحبوب في قلوبهم',
    },
  },
  {
    number: 48,
    arabic: 'الْمَجِيدُ',
    transliteration: 'Al-Majid',
    meaning: {
      en: 'The Most Glorious',
      bn: 'অতুলনীয় মর্যাদা ও গৌরবময়',
      ar: 'العظيم الشرف والمجد والكرم',
    },
  },
  {
    number: 49,
    arabic: 'الْبَاعِثُ',
    transliteration: "Al-Ba'ith",
    meaning: {
      en: 'The Resurrector',
      bn: 'পুনরুত্থানকারী',
      ar: 'الذي يبعث الخلق يوم القيامة ويرسل الرسل',
    },
  },
  {
    number: 50,
    arabic: 'الشَّهِيدُ',
    transliteration: 'Ash-Shahid',
    meaning: {
      en: 'The Universal Witness',
      bn: 'সর্বসাক্ষী',
      ar: 'الحاضر الشاهد على كل شيء',
    },
  },
  {
    number: 51,
    arabic: 'الْحَقُّ',
    transliteration: 'Al-Haqq',
    meaning: {
      en: 'The Absolute Truth',
      bn: 'পরম সত্য',
      ar: 'الثابت الموجود حقاً الذي لا يزول',
    },
  },
  {
    number: 52,
    arabic: 'الْوَكِيلُ',
    transliteration: 'Al-Wakil',
    meaning: {
      en: 'The Disposer of Affairs',
      bn: 'সর্বোত্তম কর্মবিধায়ক',
      ar: 'الكفيل بأرزاق العباد والقائم بمصالحهم',
    },
  },
  {
    number: 53,
    arabic: 'الْقَوِيُّ',
    transliteration: 'Al-Qawiyy',
    meaning: {
      en: 'The All-Strong',
      bn: 'সর্বশক্তিমান',
      ar: 'ذو القوة التامة الذي لا يعجزه شيء',
    },
  },
  {
    number: 54,
    arabic: 'الْمَتِينُ',
    transliteration: 'Al-Matin',
    meaning: {
      en: 'The Firm & Steadfast',
      bn: 'অটল ও মহাদৃঢ়',
      ar: 'شديد القوة الذي لا يلحقه ضعف ولا مشقة',
    },
  },
  {
    number: 55,
    arabic: 'الْوَلِيُّ',
    transliteration: 'Al-Waliyy',
    meaning: {
      en: 'The Protecting Friend',
      bn: 'অভিভাবক ও সাহায্যকারী বন্ধু',
      ar: 'الناصر والمحب المتولي لشؤون عباده',
    },
  },
  {
    number: 56,
    arabic: 'الْحَمِيدُ',
    transliteration: 'Al-Hamid',
    meaning: {
      en: 'The Praiseworthy',
      bn: 'সর্বপ্রশংসিত',
      ar: 'المحمود على كل حال المستحق للثناء',
    },
  },
  {
    number: 57,
    arabic: 'الْمُحْصِي',
    transliteration: 'Al-Muhsi',
    meaning: {
      en: 'The Counter of All Things',
      bn: 'সর্বহিসাব সংরক্ষণকারী',
      ar: 'الذي أحصى كل شيء عدداً وعلماً',
    },
  },
  {
    number: 58,
    arabic: 'الْمُبْدِئُ',
    transliteration: "Al-Mubdi'",
    meaning: {
      en: 'The Originator',
      bn: 'আদিস্রষ্টা ও সূচনাকারী',
      ar: 'الذي بدأ الخلق وأنشأه على غير مثال',
    },
  },
  {
    number: 59,
    arabic: 'الْمُعِيدُ',
    transliteration: "Al-Mu'id",
    meaning: {
      en: 'The Restorer',
      bn: 'পুনঃসৃষ্টিকারী',
      ar: 'الذي يعيد الخلق بعد فنائهم يوم البعث',
    },
  },
  {
    number: 60,
    arabic: 'الْمُحْيِي',
    transliteration: 'Al-Muhyi',
    meaning: {
      en: 'The Giver of Life',
      bn: 'জীবন দানকারী',
      ar: 'واهب الحياة للأحياء ومحيي القلوب',
    },
  },
  {
    number: 61,
    arabic: 'الْمُمِيتُ',
    transliteration: 'Al-Mumit',
    meaning: {
      en: 'The Creator of Death',
      bn: 'মৃত্যু দানকারী',
      ar: 'الذي يقبض الأرواح ويميت الأحياء بأجله',
    },
  },
  {
    number: 62,
    arabic: 'الْحَيُّ',
    transliteration: 'Al-Hayy',
    meaning: {
      en: 'The Ever-Living',
      bn: 'চিরঞ্জীব',
      ar: 'الحي حياة أبدية أزلية لا يموت',
    },
  },
  {
    number: 63,
    arabic: 'الْقَيُّومُ',
    transliteration: 'Al-Qayyum',
    meaning: {
      en: 'The Self-Subsisting Sustainer',
      bn: 'স্বয়ম্ভূ ও সবকিছুর ধারক',
      ar: 'القائم بنفسه المقيم لجميع مخلوقاته',
    },
  },
  {
    number: 64,
    arabic: 'الْوَاجِدُ',
    transliteration: 'Al-Wajid',
    meaning: {
      en: 'The Finder & All-Rich',
      bn: 'অভাবমুক্ত ও সবকিছুর অধিকারী',
      ar: 'الغني الذي يجد كل ما يريده ولا يفتقر لشيء',
    },
  },
  {
    number: 65,
    arabic: 'الْمَاجِدُ',
    transliteration: 'Al-Majid',
    meaning: {
      en: 'The Illustrious & Noble',
      bn: 'মহাগৌরব ও মহত্ত্বের অধিকারী',
      ar: 'واسع المجد والكرم والفضل',
    },
  },
  {
    number: 66,
    arabic: 'الْوَاحِدُ',
    transliteration: 'Al-Wahid',
    meaning: {
      en: 'The Unique One',
      bn: 'একক ও অদ্বিতীয়',
      ar: 'المنفرد في ذاته وصفاته وأفعاله',
    },
  },
  {
    number: 67,
    arabic: 'الْأَحَدُ',
    transliteration: 'Al-Ahad',
    meaning: {
      en: 'The Indivisible One',
      bn: 'এক ও অবিভাজ্য',
      ar: 'الذي لا شريك له ولا مثيل ولا ندّ',
    },
  },
  {
    number: 68,
    arabic: 'الصَّمَدُ',
    transliteration: 'As-Samad',
    meaning: {
      en: 'The Eternal Refuge',
      bn: 'সর্বনির্ভরযোগ্য অমুখাপেক্ষী',
      ar: 'السيد المقصود في الحوائج كلها',
    },
  },
  {
    number: 69,
    arabic: 'الْقَادِرُ',
    transliteration: 'Al-Qadir',
    meaning: {
      en: 'The All-Capable',
      bn: 'সর্বশক্তিমান',
      ar: 'القادر على إيجاد كل ما يشاء',
    },
  },
  {
    number: 70,
    arabic: 'الْمُقْتَدِرُ',
    transliteration: 'Al-Muqtadir',
    meaning: {
      en: 'The Omnipotent',
      bn: 'পূর্ণ ক্ষমতাবান',
      ar: 'تـام القدرة الذي لا يمتنع عليه شيء',
    },
  },
  {
    number: 71,
    arabic: 'الْمُقَدِّمُ',
    transliteration: 'Al-Muqaddim',
    meaning: {
      en: 'The Expediter',
      bn: 'অগ্রসরকারী',
      ar: 'الذي يقدم من يشاء بفضله وحكمته',
    },
  },
  {
    number: 72,
    arabic: 'الْمُؤَخِّرُ',
    transliteration: "Al-Mu'akhkhir",
    meaning: {
      en: 'The Delayer',
      bn: 'বিলম্বকারী',
      ar: 'الذي يؤخر ما يشاء بعدله وحكمته',
    },
  },
  {
    number: 73,
    arabic: 'الْأَوَّلُ',
    transliteration: 'Al-Awwal',
    meaning: {
      en: 'The First',
      bn: 'সর্বপ্রথম ও অনাদি',
      ar: 'الذي ليس قبله شيء',
    },
  },
  {
    number: 74,
    arabic: 'الْآخِرُ',
    transliteration: 'Al-Akhir',
    meaning: {
      en: 'The Last',
      bn: 'সর্বশেষ ও অনন্ত',
      ar: 'الباقي الذي ليس بعده شيء',
    },
  },
  {
    number: 75,
    arabic: 'الظَّاهِرُ',
    transliteration: 'Az-Zahir',
    meaning: {
      en: 'The Manifest',
      bn: 'সুব্যক্ত ও প্রকাশিত',
      ar: 'العالي فوق كل شيء الظاهر بآياته',
    },
  },
  {
    number: 76,
    arabic: 'الْبَاطِنُ',
    transliteration: 'Al-Batin',
    meaning: {
      en: 'The Hidden One',
      bn: 'অদৃশ্য ও গুপ্তজ্ঞ',
      ar: 'المحتجب عن الأبصار العالم بالسرائر',
    },
  },
  {
    number: 77,
    arabic: 'الْوَالِي',
    transliteration: 'Al-Wali',
    meaning: {
      en: 'The Sole Governor',
      bn: 'একচ্ছত্র শাসক ও পরিচালক',
      ar: 'المالك للأشياء المتصرف فيها',
    },
  },
  {
    number: 78,
    arabic: 'الْمُتَعَالِي',
    transliteration: "Al-Muta'ali",
    meaning: {
      en: 'The Most Exalted',
      bn: 'সর্বোচ্চ ও অতীব মহিমান্বিত',
      ar: 'المتنزّه عن مشابهة الخلق في علوّه',
    },
  },
  {
    number: 79,
    arabic: 'الْبَرُّ',
    transliteration: 'Al-Barr',
    meaning: {
      en: 'The Source of Goodness',
      bn: 'পরম কল্যাণময় ও সদাচারী',
      ar: 'كثير الإحسان والرفق بعباده',
    },
  },
  {
    number: 80,
    arabic: 'التَّوَّابُ',
    transliteration: 'At-Tawwab',
    meaning: {
      en: 'The Acceptor of Repentance',
      bn: 'তাওবা কবুলকারী',
      ar: 'الذي يقبل توبة عباده ويعفو عنهم',
    },
  },
  {
    number: 81,
    arabic: 'الْمُنْتَقِمُ',
    transliteration: 'Al-Muntaqim',
    meaning: {
      en: 'The Just Avenger',
      bn: 'ন্যায়সঙ্গত প্রতিশোধ গ্রহণকারী',
      ar: 'الذي يعاقب الظالمين والمصرّين على المعصية',
    },
  },
  {
    number: 82,
    arabic: 'الْعَفُوُّ',
    transliteration: "Al-'Afuww",
    meaning: {
      en: 'The Pardoner',
      bn: 'মহা ক্ষমাকারী ও গুনাহ মোচনকারী',
      ar: 'الذي يمحو السيئات ويتجاوز عن الذنوب',
    },
  },
  {
    number: 83,
    arabic: 'الرَّؤُوفُ',
    transliteration: "Ar-Ra'uf",
    meaning: {
      en: 'The Most Compassionate',
      bn: 'অতীব করুণাশীল ও মমতাময়',
      ar: 'شديد الرحمة والرقة بعباده',
    },
  },
  {
    number: 84,
    arabic: 'مَالِكُ الْمُلْكِ',
    transliteration: 'Malik-ul-Mulk',
    meaning: {
      en: 'Master of All Sovereignty',
      bn: 'সকল রাজত্বের মালিক',
      ar: 'صاحب الملك كله يؤتيه من يشاء',
    },
  },
  {
    number: 85,
    arabic: 'ذُو الْجَلَالِ وَالْإِكْرَامِ',
    transliteration: 'Dhul-Jalali wal-Ikram',
    meaning: {
      en: 'Lord of Majesty & Generosity',
      bn: 'মহিমা ও মহানুভবতার অধিকারী',
      ar: 'صاحب العظمة والكبرياء والفضل والإحسان',
    },
  },
  {
    number: 86,
    arabic: 'الْمُقْسِطُ',
    transliteration: 'Al-Muqsit',
    meaning: {
      en: 'The Equitable',
      bn: 'ন্যায়বিচার প্রতিষ্ঠাকারী',
      ar: 'العادل في حكمه المنصف للمظلوم',
    },
  },
  {
    number: 87,
    arabic: 'الْجَامِعُ',
    transliteration: "Al-Jami'",
    meaning: {
      en: 'The Gatherer',
      bn: 'একত্রকারী',
      ar: 'الجامع للخلق ليوم لا ريب فيه',
    },
  },
  {
    number: 88,
    arabic: 'الْغَنِيُّ',
    transliteration: 'Al-Ghaniyy',
    meaning: {
      en: 'The Self-Sufficient',
      bn: 'অমুখাপেক্ষী ও প্রাচুর্যময়',
      ar: 'الذي لا يحتاج إلى أحد ويفتقر إليه كل شيء',
    },
  },
  {
    number: 89,
    arabic: 'الْمُغْنِي',
    transliteration: 'Al-Mughni',
    meaning: {
      en: 'The Enricher',
      bn: 'অভাবমুক্তকারী',
      ar: 'الذي يغني من يشاء من عباده بفضله',
    },
  },
  {
    number: 90,
    arabic: 'الْمَانِعُ',
    transliteration: "Al-Mani'",
    meaning: {
      en: 'The Preventer of Harm',
      bn: 'বিপদ প্রতিহতকারী',
      ar: 'الذي يمنع الأذى والضرر عمن يشاء',
    },
  },
  {
    number: 91,
    arabic: 'الضَّارُّ',
    transliteration: 'Ad-Darr',
    meaning: {
      en: 'The Distresser (by Wisdom)',
      bn: 'পরীক্ষা ও ক্ষতির মালিক (প্রজ্ঞায়)',
      ar: 'المقدّر للابتلاء والضرر بحكمته على من يشاء',
    },
  },
  {
    number: 92,
    arabic: 'النَّافِعُ',
    transliteration: "An-Nafi'",
    meaning: {
      en: 'The Benefactor',
      bn: 'কল্যাণ ও উপকার দানকারী',
      ar: 'المقدّر للنفع والخير لمن يشاء',
    },
  },
  {
    number: 93,
    arabic: 'النُّورُ',
    transliteration: 'An-Nur',
    meaning: {
      en: 'The Light',
      bn: 'পরম জ্যোতি',
      ar: 'منوّر السماوات والأرض وهادي القلوب',
    },
  },
  {
    number: 94,
    arabic: 'الْهَادِي',
    transliteration: 'Al-Hadi',
    meaning: {
      en: 'The Guide',
      bn: 'সঠিক পথ প্রদর্শক',
      ar: 'الذي يهدي عباده إلى الحق والصراط المستقيم',
    },
  },
  {
    number: 95,
    arabic: 'الْبَدِيعُ',
    transliteration: "Al-Badi'",
    meaning: {
      en: 'The Incomparable Originator',
      bn: 'অনুপম উদ্ভাবক',
      ar: 'المبدع للسماوات والأرض على غير مثال سابق',
    },
  },
  {
    number: 96,
    arabic: 'الْبَاقِي',
    transliteration: 'Al-Baqi',
    meaning: {
      en: 'The Everlasting',
      bn: 'চিরস্থায়ী ও অবিনশ্বর',
      ar: 'الدائم الوجود الذي لا يعتريه فناء',
    },
  },
  {
    number: 97,
    arabic: 'الْوَارِثُ',
    transliteration: 'Al-Warith',
    meaning: {
      en: 'The Ultimate Inheritor',
      bn: 'সর্বস্বত্বের চূড়ান্ত উত্তরাধিকারী',
      ar: 'الباقي بعد فناء جميع المخلوقات',
    },
  },
  {
    number: 98,
    arabic: 'الرَّشِيدُ',
    transliteration: 'Ar-Rashid',
    meaning: {
      en: 'The Guide to the Right Path',
      bn: 'সঠিক দিশাদাতা ও প্রজ্ঞাবান',
      ar: 'المرشد إلى الصواب في كل أقواله وأفعاله',
    },
  },
  {
    number: 99,
    arabic: 'الصَّبُورُ',
    transliteration: 'As-Sabur',
    meaning: {
      en: 'The Patient',
      bn: 'মহা ধৈর্যশীল',
      ar: 'الحليم الذي لا يتعجل بالعقوبة على العصاة',
    },
  },
];
