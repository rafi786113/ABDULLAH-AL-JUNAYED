/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ExplanationLanguage } from '../types/grammar';

export interface TrilingualText {
  en: string;
  ar: string;
  bn: string;
}

export interface DailyAyahHadithPair {
  id: string;
  topic: TrilingualText;
  ayah: {
    text: TrilingualText;
    reference: TrilingualText;
  };
  hadith: {
    text: TrilingualText;
    reference: TrilingualText;
    targetMode: 'bukhari' | 'muslim';
  };
}

/**
 * Curated essential Ayah + corresponding Hadith pairs for Muslims,
 * matched by core Islamic theme and renewed every day at 6:00 PM local time.
 */
export const DAILY_AYAH_HADITH_PAIRS: DailyAyahHadithPair[] = [
  {
    id: 'tawhid-sincerity',
    topic: {
      en: 'Tawhid & Sincerity',
      ar: 'التوحيد والإخلاص',
      bn: 'তাওহীদ ও ইখলাস',
    },
    ayah: {
      text: {
        en: 'And they were not commanded except to worship Allah, being sincere to Him in religion, inclining to truth, and to establish prayer and to give zakah. And that is the correct religion.',
        ar: '﴿وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ حُنَفَاءَ وَيُقِيمُوا الصَّلَاةَ وَيُؤْتُوا الزَّكَاةَ ۚ وَذَٰلِكَ دِينُ الْقَيِّمَةِ﴾',
        bn: 'তাদেরকে কেবল এই আদেশই দেওয়া হয়েছিল যে, তারা একনিষ্ঠ হয়ে একমাত্র আল্লাহর ইবাদত করবে, সালাত কায়েম করবে এবং যাকাত প্রদান করবে। আর এটিই সুপ্রতিষ্ঠিত দ্বীন।',
      },
      reference: {
        en: 'Quran 98:5',
        ar: 'سورة البينة: ٥',
        bn: 'সূরা আল-বাইয়্যিনাহ ৯৮:৫',
      },
    },
    hadith: {
      text: {
        en: 'Actions are judged only by intentions, and every person will get only what they intended.',
        ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.',
        bn: 'নিশ্চয়ই সকল আমল নিয়তের ওপর নির্ভরশীল এবং প্রত্যেক ব্যক্তি তাই পাবে যা সে নিয়ত করবে।',
      },
      reference: {
        en: 'Sahih al-Bukhari 1',
        ar: 'صحيح البخاري: ١',
        bn: 'সহীহ বুখারী: ১',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'salah-guardianship',
    topic: {
      en: 'Establishing Salah',
      ar: 'إقامة الصلاة والمحافظة عليها',
      bn: 'সালাত কায়েম ও সংরক্ষণ',
    },
    ayah: {
      text: {
        en: 'Recite what has been revealed to you of the Book and establish prayer. Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater.',
        ar: '﴿اتْلُ مَا أُوحِيَ إِلَيْكَ مِنَ الْكِتَابِ وَأَقِمِ الصَّلَاةَ ۖ إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ ۗ وَلَذِكْرُ اللَّهِ أَكْبَرُ﴾',
        bn: 'আপনার প্রতি যে কিতাব ওহী করা হয়েছে তা তিলাওয়াত করুন এবং সালাত কায়েম করুন। নিশ্চয়ই সালাত অশ্লীল ও মন্দ কাজ থেকে বিরত রাখে, আর আল্লাহর স্মরণই সর্বশ্রেষ্ঠ।',
      },
      reference: {
        en: 'Quran 29:45',
        ar: 'سورة العنكبوت: ٤٥',
        bn: 'সূরা আল-আনকাবূত ২৯:৪৫',
      },
    },
    hadith: {
      text: {
        en: 'The five daily prayers and from one Friday prayer to the next are an expiation for whatever sins come in between, so long as major sins are avoided.',
        ar: 'الصَّلَوَاتُ الْخَمْسُ، وَالْجُمُعَةُ إِلَى الْجُمُعَةِ، كَفَّارَةٌ لِمَا بَيْنَهُنَّ، مَا لَمْ تُغْشَ الْكَبَائِرُ.',
        bn: 'পাঁচ ওয়াক্ত সালাত এবং এক জুমা থেকে আরেক জুমা মধ্যবর্তী গুনাহসমূহের কাফফারা হয়ে যায়, যদি না কোনো কবিরা গুনাহে লিপ্ত হয়।',
      },
      reference: {
        en: 'Sahih Muslim 233',
        ar: 'صحيح مسلم: ٢٣٣',
        bn: 'সহীহ মুসলিম: ২৩৩',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'taqwa-tawakkul',
    topic: {
      en: 'Taqwa & Reliance on Allah',
      ar: 'التقوى والتوكل على الله',
      bn: 'তাকওয়া ও আল্লাহর ওপর ভরসা',
    },
    ayah: {
      text: {
        en: 'And whoever fears Allah — He will make for him a way out, and will provide for him from where he does not expect. And whoever relies upon Allah — then He is sufficient for him.',
        ar: '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ﴾',
        bn: 'যে আল্লাহকে ভয় করে, আল্লাহ তার জন্য উত্তরণের পথ তৈরি করে দেন এবং তাকে এমন উৎস থেকে রিযিক দান করেন যা সে কল্পনাও করতে পারে না। আর যে আল্লাহর ওপর ভরসা করে, তিনিই তার জন্য যথেষ্ট।',
      },
      reference: {
        en: 'Quran 65:2-3',
        ar: 'سورة الطلاق: ٢-٣',
        bn: 'সূরা আত-তালাক ৬৫:২-৩',
      },
    },
    hadith: {
      text: {
        en: 'The most honorable among you in the sight of Allah is the most righteous of you. Verily, Allah does not look at your appearance or your wealth, but He looks at your hearts and your deeds.',
        ar: 'إِنَّ اللَّهَ لَا يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ، وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ.',
        bn: 'নিশ্চয়ই আল্লাহ তোমাদের বাহ্যিক রূপ ও সম্পদের দিকে তাকান না; বরং তিনি তোমাদের অন্তর ও আমলের দিকে তাকান।',
      },
      reference: {
        en: 'Sahih Muslim 2564',
        ar: 'صحيح مسلم: ٢٥٦٤',
        bn: 'সহীহ মুসলিম: ২৫৬৪',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'patience-and-prayer',
    topic: {
      en: 'Patience & Seeking Help',
      ar: 'الصبر والاستعانة بالصلاة',
      bn: 'ধৈর্য ও সালাতের মাধ্যমে সাহায্য',
    },
    ayah: {
      text: {
        en: 'O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.',
        ar: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾',
        bn: 'হে মুমিনগণ! তোমরা ধৈর্য ও সালাতের মাধ্যমে সাহায্য প্রার্থনা করো। নিশ্চয়ই আল্লাহ ধৈর্যশীলদের সাথে আছেন।',
      },
      reference: {
        en: 'Quran 2:153',
        ar: 'سورة البقرة: ١٥٣',
        bn: 'সূরা আল-বাকারা ২:১৫৩',
      },
    },
    hadith: {
      text: {
        en: 'How wonderful is the affair of the believer, for his affairs are all good: if something good happens to him he is grateful, and that is good for him; if hardship befalls him he is patient, and that is good for him.',
        ar: 'عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ.',
        bn: 'মুমিনের বিষয়টি কতই না বিস্ময়কর! তার প্রতিটি কাজই কল্যাণকর: সুখ এলে সে শুকরিয়া আদায় করে, তা তার জন্য কল্যাণ হয়; আর দুঃখ এলে সে ধৈর্য ধারণ করে, তাও তার জন্য কল্যাণকর হয়।',
      },
      reference: {
        en: 'Sahih Muslim 2999',
        ar: 'صحيح مسلم: ٢٩٩٩',
        bn: 'সহীহ মুসলিম: ২৯৯৯',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'parents-gratitude',
    topic: {
      en: 'Honoring Parents',
      ar: 'برّ الوالدين والإحسان إليهما',
      bn: 'মাতা-পিতার প্রতি সদ্ব্যবহার',
    },
    ayah: {
      text: {
        en: 'And your Lord has decreed that you worship none but Him, and that you be dutiful to your parents. Say to them a noble word and lower to them the wing of humility out of mercy.',
        ar: '﴿وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا ۚ وَقُل لَّهُمَا قَوْلًا كَرِيمًا﴾',
        bn: 'তোমার প্রতিপালক আদেশ দিয়েছেন যে, তোমরা তাঁকে ছাড়া আর কারো ইবাদত করবে না এবং মাতা-পিতার সাথে সদ্ব্যবহার করবে। তাদের সাথে সম্মানজনক কথা বলো।',
      },
      reference: {
        en: 'Quran 17:23',
        ar: 'سورة الإسراء: ٢٣',
        bn: 'সূরা আল-ইসরা ১৭:২৩',
      },
    },
    hadith: {
      text: {
        en: 'A man asked the Messenger of Allah: "Who is most deserving of my good companionship?" He said: "Your mother." He asked: "Then who?" He said: "Your mother." He asked: "Then who?" He said: "Your mother." He asked: "Then who?" He said: "Then your father."',
        ar: 'قَالَ رَجُلٌ: يَا رَسُولَ اللَّهِ، مَنْ أَحَقُّ النَّاسِ بِحُسْنِ صَحَابَتِي؟ قَالَ: «أُمُّكَ» قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أُمُّكَ» قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أُمُّكَ» قَالَ: ثُمَّ مَنْ؟ قَالَ: «ثُمَّ أَبُوكَ».',
        bn: 'এক ব্যক্তি জিজ্ঞাসা করলেন, হে আল্লাহর রাসূল! আমার উত্তম আচরণ পাওয়ার সবচেয়ে বেশি হকদার কে? তিনি বললেন: তোমার মা। এভাবে তিনবার মায়ের কথা বলার পর চতুর্থবার বললেন: তোমার পিতা।',
      },
      reference: {
        en: 'Sahih al-Bukhari 5971',
        ar: 'صحيح البخاري: ٥٩٧١',
        bn: 'সহীহ বুখারী: ৫৯৭১',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'mercy-repentance',
    topic: {
      en: 'Repentance & Allah’s Mercy',
      ar: 'التوبة والرجاء برحمة الله',
      bn: 'তাওবা ও আল্লাহর রহমতের আশা',
    },
    ayah: {
      text: {
        en: 'Say, "O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful."',
        ar: '﴿قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا﴾',
        bn: 'বলুন, হে আমার বান্দারা! যারা নিজেদের ওপর জুলুম করেছ, তোমরা আল্লাহর রহমত থেকে নিরাশ হয়ো না। নিশ্চয়ই আল্লাহ সমস্ত গুনাহ ক্ষমা করে দেবেন।',
      },
      reference: {
        en: 'Quran 39:53',
        ar: 'سورة الزمر: ٥٣',
        bn: 'সূরা আয-যুমার ৩৯:৫৩',
      },
    },
    hadith: {
      text: {
        en: 'Allah is more pleased with the repentance of His servant than one of you would be upon finding his lost camel in a barren desert.',
        ar: 'لَلَّهُ أَشَدُّ فَرَحًا بِتَوْبَةِ عَبْدِهِ حِينَ يَتُوبُ إِلَيْهِ مِنْ أَحَدِكُمْ كَانَ عَلَى رَاحِلَتِهِ بِأَرْضِ فَلَاةٍ فَانْفَلَتَتْ مِنْهُ ثُمَّ وَجَدَهَا.',
        bn: 'বান্দা যখন আল্লাহর কাছে তাওবা করে, তখন আল্লাহ তোমাদের সেই ব্যক্তির চেয়েও বেশি আনন্দিত হন যে মরুভূমিতে তার হারানো বাহন ফিরে পেয়ে আনন্দিত হয়।',
      },
      reference: {
        en: 'Sahih Muslim 2747',
        ar: 'صحيح مسلم: ٢٧٤٧',
        bn: 'সহীহ মুসলিম: ২৭৪৭',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'remembrance-dhikr',
    topic: {
      en: 'Remembrance of Allah',
      ar: 'ذكر الله وطمأنينة القلوب',
      bn: 'আল্লাহর যিকির ও অন্তরের প্রশান্তি',
    },
    ayah: {
      text: {
        en: 'Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.',
        ar: '﴿الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
        bn: 'যারা ঈমান এনেছে এবং আল্লাহর স্মরণে যাদের অন্তর প্রশান্ত হয়। জেনে রাখো, আল্লাহর স্মরণেই অন্তরসমূহ প্রশান্তি লাভ করে।',
      },
      reference: {
        en: 'Quran 13:28',
        ar: 'سورة الرعد: ٢٨',
        bn: 'সূরা আর-রা‘দ ১৩:২৮',
      },
    },
    hadith: {
      text: {
        en: 'The likeness of the one who remembers his Lord and the one who does not remember his Lord is that of the living and the dead.',
        ar: 'مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لَا يَذْكُرُ رَبَّهُ، مَثَلُ الْحَيِّ وَالْمَيِّتِ.',
        bn: 'যে ব্যক্তি তার প্রতিপালকের যিকির করে এবং যে করে না, তাদের উদাহরণ জীবিত ও মৃত ব্যক্তির ন্যায়।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6407',
        ar: 'صحيح البخاري: ٦٤٠٧',
        bn: 'সহীহ বুখারী: ৬৪০৭',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'quran-guidance',
    topic: {
      en: 'The Noble Quran',
      ar: 'القرآن الكريم وتلاوته',
      bn: 'কুরআনের অনুসরণ ও তিলাওয়াত',
    },
    ayah: {
      text: {
        en: 'Indeed, this Quran guides to that which is most suitable and gives good tidings to the believers who do righteous deeds that they will have a great reward.',
        ar: '﴿إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ وَيُبَشِّرُ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا كَبِيرًا﴾',
        bn: 'নিশ্চয়ই এই কুরআন মানুষকে সরলতম ও সর্বোত্তম পথের দিশা দেয় এবং সৎকর্মশীল মুমিনদের সুসংবাদ দেয় যে তাদের জন্য রয়েছে মহাপুরস্কার।',
      },
      reference: {
        en: 'Quran 17:9',
        ar: 'سورة الإسراء: ٩',
        bn: 'সূরা আল-ইসরা ১৭:৯',
      },
    },
    hadith: {
      text: {
        en: 'The best among you are those who learn the Quran and teach it.',
        ar: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
        bn: 'তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে নিজে কুরআন শিখে এবং অন্যকে শেখায়।',
      },
      reference: {
        en: 'Sahih al-Bukhari 5027',
        ar: 'صحيح البخاري: ٥٠٢٧',
        bn: 'সহীহ বুখারী: ৫০২৭',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'good-character',
    topic: {
      en: 'Noble Character',
      ar: 'حُسن الخُلُق',
      bn: 'উত্তম চরিত্র ও আচরণ',
    },
    ayah: {
      text: {
        en: 'And indeed, you are of a great moral character.',
        ar: '﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾',
        bn: 'আর নিশ্চয়ই আপনি মহান চরিত্রের ওপর অধিষ্ঠিত।',
      },
      reference: {
        en: 'Quran 68:4',
        ar: 'سورة القلم: ٤',
        bn: 'সূরা আল-কলম ৬৮:৪',
      },
    },
    hadith: {
      text: {
        en: 'The best among you are those who have the best manners and character.',
        ar: 'إِنَّ مِنْ خِيَارِكُمْ أَحْسَنَكُمْ أَخْلَاقًا.',
        bn: 'তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যার চরিত্র ও আচরণ সবচেয়ে সুন্দর।',
      },
      reference: {
        en: 'Sahih al-Bukhari 3559',
        ar: 'صحيح البخاري: ٣٥٥٩',
        bn: 'সহীহ বুখারী: ৩৫৫৯',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'charity-generosity',
    topic: {
      en: 'Charity & Generosity',
      ar: 'الصدقة والإنفاق في سبيل الله',
      bn: 'দান-সাদাকাহ ও উদারতা',
    },
    ayah: {
      text: {
        en: 'The example of those who spend their wealth in the way of Allah is like a seed of grain which grows seven spikes; in each spike is a hundred grains. And Allah multiplies for whom He wills.',
        ar: '﴿مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ﴾',
        bn: 'যারা আল্লাহর পথে নিজেদের সম্পদ ব্যয় করে, তাদের উপমা একটি বীজের মতো যা থেকে সাতটি শীষ জন্মায়, প্রত্যেক শীষে থাকে একশত দানা। আর আল্লাহ যাকে ইচ্ছা বহুগুণ বৃদ্ধি করে দেন।',
      },
      reference: {
        en: 'Quran 2:261',
        ar: 'سورة البقرة: ٢٦١',
        bn: 'সূরা আল-বাকারা ২:২৬১',
      },
    },
    hadith: {
      text: {
        en: 'Charity does not decrease wealth; no one forgives except that Allah increases him in honor; and no one humbles himself for the sake of Allah except that Allah elevates him.',
        ar: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا، وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلَّا رَفَعَهُ اللَّهُ.',
        bn: 'সাদাকাহ কখনো সম্পদ কমায় না; ক্ষমা করলে আল্লাহ সম্মান বাড়িয়ে দেন; এবং কেউ আল্লাহর সন্তুষ্টির জন্য বিনয়ী হলে আল্লাহ তাকে উচ্চ মর্যাদা দান করেন।',
      },
      reference: {
        en: 'Sahih Muslim 2588',
        ar: 'صحيح مسلم: ٢٥٨٨',
        bn: 'সহীহ মুসলিম: ২৫৮৮',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'gratitude-shukr',
    topic: {
      en: 'Gratitude (Shukr)',
      ar: 'شُكر النعم',
      bn: 'নিয়ামতের কৃতজ্ঞতা ও শুকরিয়া',
    },
    ayah: {
      text: {
        en: 'And when your Lord proclaimed: "If you are grateful, I will surely increase you in favor; but if you deny, indeed, My punishment is severe."',
        ar: '﴿وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ﴾',
        bn: 'আর যখন তোমাদের প্রতিপালক ঘোষণা করলেন, তোমরা যদি কৃতজ্ঞতা প্রকাশ করো তবে আমি অবশ্যই তোমাদের জন্য আরও বাড়িয়ে দেব; আর অকৃতজ্ঞ হলে আমার শাস্তি অত্যন্ত কঠোর।',
      },
      reference: {
        en: 'Quran 14:7',
        ar: 'سورة إبراهيم: ٧',
        bn: 'সূরা ইবরাহীম ১৪:৭',
      },
    },
    hadith: {
      text: {
        en: 'Look at those who are below you in worldly matters and do not look at those who are above you, for that is more likely to keep you from belittling the favors of Allah upon you.',
        ar: 'انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ، وَلَا تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ، فَهُوَ أَجْدَرُ أَنْ لَا تَزْدَرُوا نِعْمَةَ اللَّهِ عَلَيْكُمْ.',
        bn: 'দুনিয়াবি বিষয়ে তোমাদের চেয়ে নিচে থাকা লোকদের দিকে তাকাও, ওপরের দিকে তাকিও না; এতে তোমাদের ওপর আল্লাহর নিয়ামতকে তুচ্ছ মনে না করার সম্ভাবনা বেশি থাকবে।',
      },
      reference: {
        en: 'Sahih Muslim 2963',
        ar: 'صحيح مسلم: ٢٩٦٣',
        bn: 'সহীহ মুসলিম: ২৯৬৩',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'truthfulness-sidq',
    topic: {
      en: 'Truthfulness & Integrity',
      ar: 'الصدق والأمانة',
      bn: 'সত্যবাদিতা ও আমানতদারিতা',
    },
    ayah: {
      text: {
        en: 'O you who have believed, fear Allah and be with those who are true.',
        ar: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ﴾',
        bn: 'হে মুমিনগণ! তোমরা আল্লাহকে ভয় করো এবং সত্যবাদীদের সঙ্গী হও।',
      },
      reference: {
        en: 'Quran 9:119',
        ar: 'سورة التوبة: ١١٩',
        bn: 'সূরা আত-তাওবাহ ৯:১১৯',
      },
    },
    hadith: {
      text: {
        en: 'Indeed, truthfulness leads to righteousness, and righteousness leads to Paradise. A man continues to tell the truth until he is recorded with Allah as truthful.',
        ar: 'إِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ، وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ، وَإِنَّ الرَّجُلَ لَيَصْدُقُ حَتَّى يُكْتَبَ عِنْدَ اللَّهِ صِدِّيقًا.',
        bn: 'নিশ্চয়ই সত্যবাদিতা সৎকর্মের দিকে পরিচালিত করে, আর সৎকর্ম জান্নাতের দিকে নিয়ে যায়। মানুষ সত্য বলতে থাকলে একসময় আল্লাহর কাছে সত্যবাদী হিসেবে লিপিবদ্ধ হয়।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6094',
        ar: 'صحيح البخاري: ٦٠٩٤',
        bn: 'সহীহ বুখারী: ৬٠৯৪',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'forgiveness-anger',
    topic: {
      en: 'Restraining Anger & Forgiving',
      ar: 'كظم الغيظ والعفو عن الناس',
      bn: 'ক্রোধ দমন ও ক্ষমাশীলতা',
    },
    ayah: {
      text: {
        en: 'Those who spend in ease and hardship, and who restrain anger and who pardon the people — and Allah loves the doers of good.',
        ar: '﴿الَّذِينَ يُنفِقُونَ فِي السَّرَّاءِ وَالضَّرَّاءِ وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ﴾',
        bn: 'যারা সচ্ছল ও অসচ্ছল অবস্থায় ব্যয় করে, ক্রোধ দমন করে এবং মানুষকে ক্ষমা করে। আর আল্লাহ সৎকর্মশীলদের ভালোবাসেন।',
      },
      reference: {
        en: 'Quran 3:134',
        ar: 'سورة آل عمران: ١٣٤',
        bn: 'সূরা আল-ইমরান ৩:১৩৪',
      },
    },
    hadith: {
      text: {
        en: 'The strong person is not the one who throws his opponents down, rather the strong person is the one who controls himself when he is angry.',
        ar: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ.',
        bn: 'প্রকৃত শক্তিশালী সে নয় যে কুস্তিতে অন্যকে হারিয়ে দেয়; বরং প্রকৃত শক্তিশালী সেই ব্যক্তি যে রাগের সময় নিজেকে নিয়ন্ত্রণ করতে পারে।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6114',
        ar: 'صحيح البخاري: ٦١١٤',
        bn: 'সহীহ বুখারী: ৬১১৪',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'seeking-knowledge',
    topic: {
      en: 'Seeking Beneficial Knowledge',
      ar: 'طلب العلم النافع',
      bn: 'উপকারী জ্ঞান অর্জন',
    },
    ayah: {
      text: {
        en: 'Allah will raise those who have believed among you and those who were given knowledge, by degrees. And Allah is Acquainted with what you do.',
        ar: '﴿يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ ۚ وَاللَّهُ بِمَا تَعْمَلُونَ خَبِيرٌ﴾',
        bn: 'তোমাদের মধ্যে যারা ঈমান এনেছে এবং যাদেরকে জ্ঞান দান করা হয়েছে, আল্লাহ তাদের মর্যাদা বহু গুণে উন্নীত করবেন।',
      },
      reference: {
        en: 'Quran 58:11',
        ar: 'سورة المجادلة: ١١',
        bn: 'সূরা আল-মুজাদালাহ ৫৮:১১',
      },
    },
    hadith: {
      text: {
        en: 'Whoever treads a path seeking knowledge, Allah will make easy for him the path to Paradise.',
        ar: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.',
        bn: 'যে ব্যক্তি জ্ঞান অন্বেষণের পথে চলে, আল্লাহ তার জন্য জান্নাতের পথ সহজ করে দেন।',
      },
      reference: {
        en: 'Sahih Muslim 2699',
        ar: 'صحيح مسلم: ٢٦٩٩',
        bn: 'সহীহ মুসলিম: ২৬৯৯',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'brotherhood-helping',
    topic: {
      en: 'Brotherhood & Helping Others',
      ar: 'الأخوة وقضاء حوائج الناس',
      bn: 'ভ্রাতৃত্ব ও মানুষের উপকার করা',
    },
    ayah: {
      text: {
        en: 'The believers are but brothers, so make settlement between your brothers. And fear Allah that you may receive mercy.',
        ar: '﴿إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ ۚ وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُرْحَمُونَ﴾',
        bn: 'মুমিনগণ পরস্পর ভাই ভাই; অতএব তোমরা তোমাদের ভাইদের মধ্যে মীমাংসা করে দাও এবং আল্লাহকে ভয় করো, যাতে তোমরা অনুগ্রহপ্রাপ্ত হও।',
      },
      reference: {
        en: 'Quran 49:10',
        ar: 'سورة الحجرات: ١٠',
        bn: 'সূরা আল-হুজুরাত ৪৯:১০',
      },
    },
    hadith: {
      text: {
        en: 'The believers in their mutual affection, mercy, and compassion are like a single body: if one limb suffers, the whole body responds with sleeplessness and fever.',
        ar: 'مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ وَتَعَاطُفِهِمْ مَثَلُ الْجَسَدِ، إِذَا اشْتَكَى مِنْهُ عُضْوٌ تَدَاعَى لَهُ سَائِرُ الْجَسَدِ بِالسَّهَرِ وَالْحُمَّى.',
        bn: 'পারস্পরিক ভালোবাসা, দয়া ও সহানুভূতির ক্ষেত্রে মুমিনগণ একটি দেহের ন্যায়; দেহের কোনো একটি অঙ্গ অসুস্থ হলে সারা শরীর অনিদ্রা ও জ্বরে আক্রান্ত হয়ে তার ডাকে সাড়া দেয়।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6011',
        ar: 'صحيح البخاري: ٦٠١١',
        bn: 'সহীহ বুখারী: ৬০১১',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'speech-modesty',
    topic: {
      en: 'Guarding the Tongue',
      ar: 'حفظ اللسان وطيب الكلام',
      bn: 'জিহ্বা সংযত রাখা ও উত্তম কথা',
    },
    ayah: {
      text: {
        en: 'O you who have believed, fear Allah and speak words of appropriate justice. He will amend for you your deeds and forgive you your sins.',
        ar: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَقُولُوا قَوْلًا سَدِيدًا ۝ يُصْلِحْ لَكُمْ أَعْمَالَكُمْ وَيَغْفِرْ لَكُمْ ذُنُوبَكُمْ﴾',
        bn: 'হে মুমিনগণ! তোমরা আল্লাহকে ভয় করো এবং সঠিক ও ন্যায্য কথা বলো। তাহলে তিনি তোমাদের কর্মসমূহ সংশোধন করে দেবেন এবং তোমাদের পাপসমূহ ক্ষমা করবেন।',
      },
      reference: {
        en: 'Quran 33:70-71',
        ar: 'سورة الأحزاب: ٧٠-٧١',
        bn: 'সূরা আল-আহযাব ৩৩:৭০-৭১',
      },
    },
    hadith: {
      text: {
        en: 'Whoever believes in Allah and the Last Day, let him speak good or remain silent.',
        ar: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ.',
        bn: 'যে ব্যক্তি আল্লাহ ও আখিরাতের প্রতি ঈমান রাখে, সে যেন ভালো কথা বলে অথবা নীরব থাকে।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6018',
        ar: 'صحيح البخاري: ٦٠١٨',
        bn: 'সহীহ বুখারী: ৬০১৮',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'akhirah-preparation',
    topic: {
      en: 'Preparing for the Hereafter',
      ar: 'الاستعداد للآخرة والمحاسبة',
      bn: 'আখিরাতের প্রস্তুতি ও আত্মসমালোচনা',
    },
    ayah: {
      text: {
        en: 'O you who have believed, fear Allah. And let every soul look to what it has put forth for tomorrow — and fear Allah. Indeed, Allah is Acquainted with what you do.',
        ar: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ ۖ وَاتَّقُوا اللَّهَ﴾',
        bn: 'হে মুমিনগণ! তোমরা আল্লাহকে ভয় করো এবং প্রত্যেকেরই ভেবে দেখা উচিত সে আগামীকালের (আখিরাতের) জন্য কী অগ্রিম প্রেরণ করেছে।',
      },
      reference: {
        en: 'Quran 59:18',
        ar: 'سورة الحشر: ١٨',
        bn: 'সূরা আল-হাশর ৫৯:১৮',
      },
    },
    hadith: {
      text: {
        en: 'Be in this world as though you were a stranger or a traveler passing through.',
        ar: 'كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ.',
        bn: 'দুনিয়াতে এমনভাবে বসবাস করো যেন তুমি একজন প্রবাসী অথবা পথিক।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6416',
        ar: 'صحيح البخاري: ٦٤١٦',
        bn: 'সহীহ বুখারী: ৬৪১৬',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'justice-fairness',
    topic: {
      en: 'Justice & Fairness',
      ar: 'العدل والإحسان',
      bn: 'ন্যায়বিচার ও ইনসাফ',
    },
    ayah: {
      text: {
        en: 'Indeed, Allah orders justice and good conduct and giving to relatives, and forbids immorality and bad conduct and oppression.',
        ar: '﴿إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ وَإِيتَاءِ ذِي الْقُرْبَىٰ وَيَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ وَالْبَغْيِ﴾',
        bn: 'নিশ্চয়ই আল্লাহ ন্যায়বিচার, সদাচরণ এবং আত্মীয়-স্বজনকে দান করার নির্দেশ দেন এবং অশ্লীলতা, মন্দ কাজ ও জুলুম থেকে নিষেধ করেন।',
      },
      reference: {
        en: 'Quran 16:90',
        ar: 'سورة النحل: ٩٠',
        bn: 'সূরা আন-নাহল ১৬:৯০',
      },
    },
    hadith: {
      text: {
        en: 'Fear injustice, for injustice will turn into utter darkness on the Day of Resurrection.',
        ar: 'اتَّقُوا الظُّلْمَ، فَإِنَّ الظُّلْمَ ظُلُمَاتٌ يَوْمَ الْقِيَامَةِ.',
        bn: 'তোমরা জুলুম থেকে বেঁচে থাকো; কেননা কিয়ামতের দিন জুলুম ভয়াবহ অন্ধকার হয়ে দেখা দেবে।',
      },
      reference: {
        en: 'Sahih Muslim 2578',
        ar: 'صحيح مسلم: ٢٥٧٨',
        bn: 'সহীহ মুসলিম: ২৫৭৮',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'humility-avoiding-pride',
    topic: {
      en: 'Humility & Avoiding Pride',
      ar: 'التواضع والبعد عن الكبر',
      bn: 'বিনয় ও অহংকার বর্জন',
    },
    ayah: {
      text: {
        en: 'And the servants of the Most Merciful are those who walk upon the earth easily, and when the ignorant address them harshly, they say words of peace.',
        ar: '﴿وَعِبَادُ الرَّحْمَٰنِ الَّذِينَ يَمْشُونَ عَلَى الْأَرْضِ هَوْنًا وَإِذَا خَاطَبَهُمُ الْجَاهِلُونَ قَالُوا سَلَامًا﴾',
        bn: 'রহমানের বান্দা তারাই যারা পৃথিবীতে নম্রভাবে চলাফেরা করে এবং অজ্ঞ লোকেরা যখন তাদের সাথে মূর্খতাসুলভ কথা বলে তখন তারা শান্তিপূর্ণ কথা বলে।',
      },
      reference: {
        en: 'Quran 25:63',
        ar: 'سورة الفرقان: ٦٣',
        bn: 'সূরা আল-ফুরকান ২৫:৬৩',
      },
    },
    hadith: {
      text: {
        en: 'No one who has the weight of a mustard seed of arrogance in his heart will enter Paradise.',
        ar: 'لَا يَدْخُلُ الْجَنَّةَ مَنْ كَانَ فِي قَلْبِهِ مِثْقَالُ ذَرَّةٍ مِنْ كِبْرٍ.',
        bn: 'যার অন্তরে সরিষার দানা পরিমাণও অহংকার থাকবে সে জান্নাতে প্রবেশ করবে না।',
      },
      reference: {
        en: 'Sahih Muslim 91',
        ar: 'صحيح مسلم: ٩١',
        bn: 'সহীহ মুসলিম: ৯১',
      },
      targetMode: 'muslim',
    },
  },
  {
    id: 'istighfar-prayer',
    topic: {
      en: 'Supplication & Istighfar',
      ar: 'الدعاء والاستغفار',
      bn: 'দুআ ও ইস্তিগফার',
    },
    ayah: {
      text: {
        en: 'And when My servants ask you concerning Me — indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.',
        ar: '﴿وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾',
        bn: 'আর আমার বান্দারা যখন আমার সম্পর্কে আপনাকে জিজ্ঞাসা করে, তখন নিশ্চয়ই আমি তাদের নিকটেই আছি। আহ্বানকারী যখন আমাকে ডাকে, আমি তার ডাকে সাড়া দিই।',
      },
      reference: {
        en: 'Quran 2:186',
        ar: 'سورة البقرة: ١٨٦',
        bn: 'সূরা আল-বাকারা ২:১৮৬',
      },
    },
    hadith: {
      text: {
        en: 'By Allah, I seek forgiveness from Allah and turn to Him in repentance more than seventy times every day.',
        ar: 'وَاللَّهِ إِنِّي لَأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً.',
        bn: 'আল্লাহর শপথ! আমি প্রতিদিন সত্তর বারেরও বেশি আল্লাহর কাছে ক্ষমা প্রার্থনা করি ও তাঁর দিকে তাওবা করি।',
      },
      reference: {
        en: 'Sahih al-Bukhari 6307',
        ar: 'صحيح البخاري: ٦٣٠٧',
        bn: 'সহীহ বুখারী: ৬৩০৭',
      },
      targetMode: 'bukhari',
    },
  },
  {
    id: 'mercy-to-creation',
    topic: {
      en: 'Compassion & Mercy',
      ar: 'الرحمة بالخلق',
      bn: 'সকল সৃষ্টির প্রতি দয়া',
    },
    ayah: {
      text: {
        en: 'And We have not sent you except as a mercy to the worlds.',
        ar: '﴿وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ﴾',
        bn: 'আর আমি আপনাকে সমগ্র বিশ্বজগতের জন্য কেবল রহমতস্বরূপই প্রেরণ করেছি।',
      },
      reference: {
        en: 'Quran 21:107',
        ar: 'سورة الأنبياء: ১০৭',
        bn: 'সূরা আল-আম্বিয়া ২১:১০৭',
      },
    },
    hadith: {
      text: {
        en: 'Those who are merciful will be shown mercy by the Most Merciful. Show mercy to those on earth, and the One above the heavens will show mercy to you.',
        ar: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَٰنُ، ارْحَمُوا مَنْ فِي الْأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ.',
        bn: 'দয়ালুদের প্রতি পরম দয়াময় আল্লাহ দয়া করেন। তোমরা পৃথিবীবাসীর প্রতি দয়া করো, তবে আকাশের অধিপতি তোমাদের প্রতি দয়া করবেন।',
      },
      reference: {
        en: 'Sunan Abi Dawud 4941 & Tirmidhi 1924',
        ar: 'سنن أبي داود: ٤٩٤١ والترمذي: ١٩٢٤',
        bn: 'সুনান আবু দাউদ: ৪৯৪১ ও তিরমিযী: ১৯২৪',
      },
      targetMode: 'muslim',
    },
  },
];

/**
 * Computes a deterministic cycle index that advances precisely at 6:00 PM (18:00)
 * local time every day.
 */
export function getDaily6PmCycleIndex(now: Date): number {
  const effectiveDate = new Date(now.getTime());
  if (effectiveDate.getHours() < 18) {
    effectiveDate.setDate(effectiveDate.getDate() - 1);
  }
  const utcDay = Math.floor(
    Date.UTC(effectiveDate.getFullYear(), effectiveDate.getMonth(), effectiveDate.getDate()) /
      86_400_000
  );
  return utcDay;
}

export function getDailyAyahHadithPair(now: Date): DailyAyahHadithPair {
  const cycleIndex = getDaily6PmCycleIndex(now);
  const len = DAILY_AYAH_HADITH_PAIRS.length;
  const idx = ((cycleIndex % len) + len) % len;
  return DAILY_AYAH_HADITH_PAIRS[idx];
}

export function formatNext6PmCountdown(now: Date, language: ExplanationLanguage): string {
  const nextRefresh = new Date(now.getTime());
  nextRefresh.setHours(18, 0, 0, 0);
  if (now.getHours() >= 18) {
    nextRefresh.setDate(nextRefresh.getDate() + 1);
  }
  const diffSec = Math.max(0, Math.floor((nextRefresh.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  if (language === 'ar') {
    return `يتجدد ٦:٠٠ م (${h} س ${m} د)`;
  }
  if (language === 'bn') {
    return `সন্ধ্যা ৬:০০-এ নবায়ন (${h}ঘ ${m}মি)`;
  }
  return `Renews 6:00 PM (${h}h ${m}m)`;
}
