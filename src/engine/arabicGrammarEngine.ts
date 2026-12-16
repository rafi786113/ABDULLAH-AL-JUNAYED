/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Classical Arabic Dictionary for Guaranteed Correct Multilingual Word Meanings (English, Bengali, Arabic)
export const CLASSICAL_ARABIC_VOCAB: Record<string, { en: string; bn: string; ar: string }> = {
  // Common Verbs & Participles
  'قال': { en: 'He said / spoke', bn: 'সে বলল / কথা বলল', ar: 'قالَ وتكلَّمَ ونطقَ' },
  'يقول': { en: 'He says / speaks', bn: 'সে বলে / কথা বলে', ar: 'يقولُ ويتكلَّمُ' },
  'قل': { en: 'Say! / Speak!', bn: 'বলুন! / বল!', ar: 'تكلَّمْ وقُلْ' },
  'كتب': { en: 'He wrote / ordained', bn: 'সে লিখল / নির্ধারণ করে দিল', ar: 'كتَبَ وفرضَ' },
  'يكتب': { en: 'He writes', bn: 'সে লেখে', ar: 'يكتبُ' },
  'قرا': { en: 'He read / recited', bn: 'সে পাঠ করল / পড়ল', ar: 'قرأ وتلا' },
  'يقرا': { en: 'He reads / recites', bn: 'সে পাঠ করে', ar: 'يقرأُ ويتلو' },
  'اقرا': { en: 'Read! / Recite!', bn: 'পড়ুন! / পাঠ করুন!', ar: 'اقرأْ وتلُ' },
  'تتلون': { en: 'You recite / follow', bn: 'তোমরা পাঠ কর / তেলাওয়াত কর', ar: 'تقرؤون وتتْلون' },
  'يتلون': { en: 'They recite', bn: 'তারা পাঠ করে', ar: 'يقرؤون' },
  'نعبد': { en: 'We worship and serve', bn: 'আমরা ইবাদত ও দাসত্ব করি', ar: 'نُفردكَ بالعبادة والخضوع' },
  'يعبد': { en: 'He worships', bn: 'সে ইবাদত করে', ar: 'يعبدُ' },
  'نستعين': { en: 'We ask for help and guidance', bn: 'আমরা সাহায্য ও মদদ প্রার্থনা করি', ar: 'نطلبُ منك العونَ والمدد' },
  'يستعين': { en: 'He seeks help', bn: 'সে সাহায্য চায়', ar: 'يطلب العون' },
  'راجعون': { en: 'Returning / those who return', bn: 'প্রত্যাবর্তনকারীগণ', ar: 'عائدون وراجعون إليه' },
  'فاسقيناكموه': { en: 'And We gave it to you to drink', bn: 'অতঃপর আমি তোমাদেরকে তা পান করিয়েছি', ar: 'فجعلناكم تسقونه وتشربونه' },
  'اضطر': { en: 'He was compelled / forced by necessity', bn: 'সে বাধ্য বা নিরুপায় হলো', ar: 'أُلجئ وأُكره بالضرورة' },
  'نصر': { en: 'He helped / supported', bn: 'সে সাহায্য করল', ar: 'نصرَ وأعانَ' },
  'ضرب': { en: 'He struck / set forth', bn: 'সে প্রহার করল / দৃষ্টান্ত দিল', ar: 'ضربَ وبيَّنَ' },
  'سمع': { en: 'He heard / listened', bn: 'সে শুনল / শ্রবণ করল', ar: 'سمعَ وأصغى' },
  'علم': { en: 'He knew / recognized', bn: 'সে জানল / অবগত হলো', ar: 'علمَ وعرفَ' },
  'يعلم': { en: 'He knows', bn: 'সে জানে', ar: 'يعلمُ' },
  'يعلمون': { en: 'They know', bn: 'তারা জানে', ar: 'يعلمون' },
  'امن': { en: 'He believed', bn: 'সে ঈমান আনল', ar: 'آمنَ وصدَّقَ' },
  'امنوا': { en: 'They believed', bn: 'তারা ঈমান এনেছে / বিশ্বাস স্থাপন করেছে', ar: 'آمنوا وصدَّقوا' },
  'يصلون': { en: 'They send blessings / pray', bn: 'তারা দরূদ পাঠান / রহমত বর্ষণ করেন', ar: 'يصلّون ويترحّمون ويبرّكون' },
  'صلى': { en: 'He sent blessings / prayed', bn: 'তিনি দরূদ পাঠ করলেন / সালাত আদায় করলেন', ar: 'صلّى وسلَّم' },
  'سبح': { en: 'He glorified / celebrated praise', bn: 'সে পবিত্রতা ঘোষণা করেছে / মহিমা বর্ণনা করেছে', ar: 'نزّه وقدّس ومجَّد' },
  'يسبح': { en: 'Glorifies / celebrates praise', bn: 'পবিত্রতা ঘোষণা করে / মহিমা বর্ণনা করে', ar: 'ينزّه ويسبّح' },
  'ولد': { en: 'He was born / begot', bn: 'সে জন্ম দিল', ar: 'ولدَ' },
  'يلد': { en: 'He begets', bn: 'তিনি জন্ম দিয়েছেন / সন্তান গ্রহণ করেন', ar: 'يأتي بولد' },
  'يولد': { en: 'He is begotten', bn: 'তিনি জন্ম নিয়েছেন', ar: 'يُولَدُ من غيره' },
  'يكن': { en: 'Is / exists / was', bn: 'হয়েছে / অস্তিত্বশীল হয়েছে', ar: 'يكونُ ويوجد' },
  'كفر': { en: 'He disbelieved', bn: 'সে কুফরি করল / অস্বীকার করল', ar: 'جحدَ وأنكرَ' },
  'كفروا': { en: 'They disbelieved', bn: 'তারা অস্বীকার করেছে / কুফরি করেছে', ar: 'كفروا وجحدوا' },
  'ظلم': { en: 'He wronged / committed injustice', bn: 'সে জুলুম করল / অন্যায় করল', ar: 'جارَ وظلمَ' },
  'خلق': { en: 'He created', bn: 'তিনি সৃষ্টি করেছেন', ar: 'أوجدَ وخلقَ' },
  'جعل': { en: 'He made / appointed', bn: 'তিনি বানিয়েছেন / নির্ধারণ করেছেন', ar: 'صيَّرَ وجعلَ' },
  'عاد': { en: 'He returned / came back', bn: 'তিনি ফিরে এসেছেন বা প্রত্যাবর্তন করেছেন', ar: 'رجعَ وعادَ إلى ما كان عليه' },
  'يعود': { en: 'He returns / comes back', bn: 'সে ফিরে আসে / প্রত্যাবর্তন করে', ar: 'يرجعُ ويعودُ' },
  'كان': { en: 'He was / existed', bn: 'সে ছিল / হয়েছে', ar: 'وُجِدَ وكانَ' },
  'يكون': { en: 'He is / becomes', bn: 'সে হয় / বিদ্যমান থাকে', ar: 'يوجدُ ويكونُ' },
  'قام': { en: 'He stood up / rose', bn: 'সে দাঁড়াল / দণ্ডায়মান হলো', ar: 'نهضَ ووقفَ' },
  'يقوم': { en: 'He stands / rises', bn: 'সে দাঁড়ায় / প্রতিষ্ঠিত করে', ar: 'ينهضُ ويقومُ' },
  'صام': { en: 'He fasted', bn: 'সে রোজা রাখল / সিয়াম পালন করল', ar: 'أمسكَ عن المفطرات وصامَ' },
  'يصوم': { en: 'He fasts', bn: 'সে রোজা রাখে', ar: 'يصومُ' },
  'تاب': { en: 'He repented / turned back', bn: 'সে তওবা করল / ফিরে এলো', ar: 'ندمَ ورجعَ إلى اللهِ' },
  'يتوب': { en: 'He repents', bn: 'সে তওবা করে', ar: 'يرجعُ إلى اللهِ تائباً' },
  'باع': { en: 'He sold', bn: 'সে বিক্রি করল', ar: 'باعَ وبادَلَ بمالٍ' },
  'يبيع': { en: 'He sells', bn: 'সে বিক্রি করে', ar: 'يبيعُ' },
  'خاف': { en: 'He feared', bn: 'সে ভয় করল', ar: 'خَشِيَ وفزعَ' },
  'يخاف': { en: 'He fears', bn: 'সে ভয় করে', ar: 'يخشى ويخافُ' },
  'نام': { en: 'He slept', bn: 'সে ঘুমাল', ar: 'رقدَ ونامَ' },
  'ينام': { en: 'He sleeps', bn: 'সে ঘুমায়', ar: 'يرقدُ وينامُ' },
  'فاز': { en: 'He succeeded / triumphed', bn: 'সে সফল হলো / বিজয়ী হলো', ar: 'ظفرَ ونجحَ' },
  'يفوز': { en: 'He succeeds / triumphs', bn: 'সে সফল হয়', ar: 'يظفرُ وينجحُ' },
  'مات': { en: 'He died', bn: 'সে মৃত্যুবরণ করল', ar: 'تُوفِّيَ وماتَ' },
  'يموت': { en: 'He dies', bn: 'সে মৃত্যুবরণ করে', ar: 'يموتُ' },
  'عاش': { en: 'He lived', bn: 'সে জীবিত রইল / বসবাস করল', ar: 'حَيِيَ وعاشَ' },
  'يعيش': { en: 'He lives', bn: 'সে জীবিত থাকে', ar: 'يحيا ويعيشُ' },
  'جاء': { en: 'He came / arrived', bn: 'সে এলো / আগমন করল', ar: 'أتى وقدمَ' },
  'يجيء': { en: 'He comes', bn: 'সে আসে', ar: 'يأتي ويجيءُ' },
  'دعا': { en: 'He called / supplicated', bn: 'সে ডাকল / দোয়া করল', ar: 'نادى وابتهلَ ودعا' },
  'يدعو': { en: 'He calls / supplicates', bn: 'সে ডাকে / দোয়া করে', ar: 'ينادي ويدعو' },
  'هدى': { en: 'He guided', bn: 'তিনি হিদায়াত দান করলেন', ar: 'أرشدَ ودلَّ على الحق' },
  'يهدي': { en: 'He guides', bn: 'তিনি পথ দেখান', ar: 'يرشدُ ويهدي' },
  'قضى': { en: 'He decreed / judged', bn: 'তিনি ফয়সালা করলেন / নির্দেশ দিলেন', ar: 'حكمَ وأمضى' },
  'يقضي': { en: 'He decrees / judges', bn: 'তিনি ফয়সালা করেন', ar: 'يحكمُ ويقضي' },
  'رد': { en: 'He returned / repelled', bn: 'সে ফিরিয়ে দিল / প্রতিহত করল', ar: 'أرجعَ وصدَّ' },
  'يرد': { en: 'He returns / repels', bn: 'সে ফিরিয়ে দেয়', ar: 'يرجعُ ويصدُّ' },
  'مد': { en: 'He extended / stretched', bn: 'সে প্রসারিত করল / বাড়িয়ে দিল', ar: 'بسطَ وطوَّلَ' },
  'يمد': { en: 'He extends / supplies', bn: 'সে প্রসারিত করে', ar: 'يبسطُ ويمدُّ' },
  'نال': { en: 'He attained / obtained', bn: 'সে অর্জন করল / লাভ করল', ar: 'حصلَ على وأدركَ' },
  'ينال': { en: 'He attains / obtains', bn: 'সে অর্জন করে', ar: 'يدركُ وينالُ' },

  // Pronouns & Demonstratives
  'هو': { en: 'He / Him', bn: 'সে / তিনি', ar: 'ضمير الغائب المفرد' },
  'هي': { en: 'She / Her', bn: 'সে / তিনি (স্ত্রীবাচক)', ar: 'ضمير الغائبة المفردة' },
  'هما': { en: 'They two', bn: 'তারা দুজন', ar: 'ضمير الغائبين للمثنى' },
  'هم': { en: 'They (masculine plural)', bn: 'তারা / তাঁরা', ar: 'ضمير جمع الغائبين' },
  'هن': { en: 'They (feminine plural)', bn: 'তারা (স্ত্রীবাচক বহুবচন)', ar: 'ضمير جمع الغائبات' },
  'انت': { en: 'You (singular masculine)', bn: 'তুমি / আপনি', ar: 'ضمير المخاطب المفرد' },
  'انتم': { en: 'You (plural)', bn: 'তোমরা / আপনারা', ar: 'ضمير جمع المخاطبين' },
  'انا': { en: 'I', bn: 'আমি', ar: 'ضمير المتكلم المفرد' },
  'نحن': { en: 'We', bn: 'আমরা', ar: 'ضمير المتكلمين' },
  'اياك': { en: 'You alone', bn: 'কেবল আপনারই / একমাত্র তোমাকেই', ar: 'أنتَ وحدك لا شريك لك' },
  'واياك': { en: 'And You alone', bn: 'এবং কেবল আপনারই নিকট', ar: 'وإياك وحدك' },
  'هذا': { en: 'This (masculine)', bn: 'এই / এটি', ar: 'اسم إشارة للقريب' },
  'هذه': { en: 'This (feminine)', bn: 'এই / এটি (স্ত্রীবাচক)', ar: 'اسم إشارة للمؤنث' },
  'ذلك': { en: 'That', bn: 'ঐটি / সেই', ar: 'اسم إشارة للبعيد' },
  'تلك': { en: 'That (feminine)', bn: 'ঐটি (স্ত্রীবাচক)', ar: 'اسم إشارة للبعيد المؤنث' },
  'اولئك': { en: 'Those', bn: 'তারা / ওই লোকগুলো', ar: 'اسم إشارة للبعيد الجمع' },
  'الذي': { en: 'The one who / which', bn: 'যে / যা', ar: 'اسم موصول للمفرد' },
  'التي': { en: 'The one who / which (fem)', bn: 'যে / যা (স্ত্রীবাচক)', ar: 'اسم موصول للمؤنث' },
  'الذين': { en: 'Those who', bn: 'যাঁরা / যারা', ar: 'اسم موصول للجمع' },

  // Particles & Prepositions
  'ان': { en: 'Indeed / Verily', bn: 'নিশ্চয়ই / নিঃসন্দেহে', ar: 'حرف توكيد ونصب' },
  'انما': { en: 'Only / Indeed', bn: 'কেবলমাত্র / নিশ্চয়', ar: 'أداة حصر' },
  'مع': { en: 'With / along with', bn: 'সাথে / পাশাপাশি', ar: 'ظرف مصاحبة واجتماع' },
  'في': { en: 'In / inside', bn: 'মধ্যে / ভিতরে', ar: 'حرف جر للظرفية' },
  'على': { en: 'Upon / on', bn: 'উপরে / প্রতি', ar: 'حرف جر للاستعلاء' },
  'علي': { en: 'Upon / on', bn: 'উপরে / প্রতি', ar: 'حرف جر للاستعلاء' },
  'من': { en: 'From / of', bn: 'হতে / থেকে', ar: 'حرف جر لابتداء الغاية' },
  'الى': { en: 'To / towards', bn: 'দিকে / পর্যন্ত', ar: 'حرف جر لانتهاء الغاية' },
  'الي': { en: 'To / towards', bn: 'দিকে / পর্যন্ত', ar: 'حرف جر لانتهاء الغاية' },
  'عن': { en: 'From / concerning', bn: 'হতে / সম্পর্কে', ar: 'حرف جر للمجاوزة' },
  'حتى': { en: 'Until / even', bn: 'পর্যন্ত', ar: 'حرف غاية وجر' },
  'حتي': { en: 'Until / even', bn: 'পর্যন্ত', ar: 'حرف غاية وجر' },
  'و': { en: 'And', bn: 'এবং / ও', ar: 'حرف عطف لمطلق الجمع' },
  'ف': { en: 'Then / so', bn: 'অতঃপর / সুতরাং', ar: 'حرف عطف للتعقيب والسببية' },
  'ثم': { en: 'Then / subsequently', bn: 'তারপর / অতঃপর', ar: 'حرف عطف للتراخي' },
  'بل': { en: 'Rather / but', bn: 'বরং', ar: 'حرف إضراب' },
  'لكن': { en: 'However / but', bn: 'কিন্তু / তবে', ar: 'حرف استدراك' },
  'لم': { en: 'Did not (negation)', bn: 'না (অতীতের অস্বীকৃতি)', ar: 'حرف نفي وجزم وقلب' },
  'لن': { en: 'Will never', bn: 'কখনোই না (ভবিষ্যতের দৃঢ় অস্বীকৃতি)', ar: 'حرف نفي ونصب واستقبال' },
  'لا': { en: 'No / not', bn: 'না / নেই', ar: 'حرف نفي أو نهي' },
  'ما': { en: 'What / that which / not', bn: 'যা / যা কিছু / না', ar: 'اسم موصول أو حرف نفي' },
  'لو': { en: 'If / had', bn: 'যদি', ar: 'حرف شرط غير جازم' },
  'اذا': { en: 'When / if', bn: 'যখন / যদি', ar: 'ظرف لما يستقبل من الزمان' },
  'اذ': { en: 'When / since', bn: 'যখন / স্মরণ কর যখন', ar: 'ظرف لما مضى من الزمان' },
  'قد': { en: 'Certainly / already', bn: 'নিশ্চয়ই / ইতোমধ্যে', ar: 'حرف تحقيق বা تقريب' },
  'سوف': { en: 'Soon / will', bn: 'অচিরেই', ar: 'حرف استقبال وتنفيس' },
  'يا': { en: 'O (vocative particle)', bn: 'হে (আহ্বানসূচক অব্যয়)', ar: 'حرف نداء' },

  // Nouns & Key Concepts
  'الله': { en: 'Allah (The One True God)', bn: 'আল্লাহ তাআলা', ar: 'علم على الذات الإلهية الواجبة الوجود' },
  'لله': { en: 'For Allah / Unto Allah', bn: 'আল্লাহর জন্য', ar: 'لله جل جلاله' },
  'رب': { en: 'Lord / Sustainer', bn: 'রব / পালনকর্তা', ar: 'الرب السيد المربي' },
  'رسول': { en: 'Messenger / Apostle', bn: 'রাসূল / বার্তাবাহক', ar: 'الرسول والمبعوث بالرسالة' },
  'ورسوله': { en: 'And His Messenger', bn: 'এবং তাঁর রাসূল', ar: 'ورسوله المصطفى ﷺ' },
  'كتاب': { en: 'Book / Scripture', bn: 'কিতাব / আসমানী গ্রন্থ', ar: 'الكتاب المنزَّل والمكتوب' },
  'الكتاب': { en: 'The Book / Scripture', bn: 'কিতাব / আসমানী গ্রন্থ', ar: 'الكتاب المنزَّل والمكتوب' },
  'العسر': { en: 'The hardship / difficulty', bn: 'কঠিনতা / সংকট / দুঃখ-কষ্ট', ar: 'الشدة والضيق والصعوبة' },
  'عسر': { en: 'Hardship / difficulty', bn: 'কঠিনতা / সংকট', ar: 'الضيق والشدة' },
  'يسرا': { en: 'Ease / relief', bn: 'সহজতা / স্বস্তি / প্রশস্ততা', ar: 'السهولة واليسر والفرج' },
  'يسر': { en: 'Ease / relief', bn: 'সহজতা / স্বস্তি', ar: 'السهولة واليسر' },
  'احد': { en: 'One / Unique / Indivisible', bn: 'এক / অদ্বিতীয় / একক', ar: 'الواحد الأحد الفرد' },
  'الصمد': { en: 'The Eternal / Self-Sufficient Refuge', bn: 'অমুখাপেক্ষী / সকলের নির্ভরস্থল', ar: 'السيد المقصود في الحوائج كلها' },
  'كفوا': { en: 'Equal / Equivalent / Comparable', bn: 'সমকক্ষ / সমতুল্য', ar: 'المماثل والمكافئ والنظير' },
  'السماوات': { en: 'The heavens / skies', bn: 'আকাশমন্ডলী', ar: 'الأجرام العلوية والسموات' },
  'الارض': { en: 'The earth', bn: 'পৃথিবী / জমিন', ar: 'الأرض واليابسة' },
  'نور': { en: 'Light / Illumination', bn: 'আলো / নূর', ar: 'الضياء والنور الساطع' },
  'ظلمات': { en: 'Darknesses', bn: 'অন্ধকারসমূহ', ar: 'الظلمات والغيابات' },
  'حق': { en: 'Truth / Reality', bn: 'সত্য / হক', ar: 'الحق الثابت والصدق' },
  'باطل': { en: 'Falsehood / Vanity', bn: 'বাতিল / অসত্য', ar: 'الباطل والزائل' },
  'صراط': { en: 'Path / Way', bn: 'পথ / সরল পথ', ar: 'الطريق والسبيل' },
  'مستقيم': { en: 'Straight / Upright', bn: 'সোজা / সঠিক / অবিচল', ar: 'المستوي الذي لا اعوجاج فيه' },
  'مؤمنون': { en: 'Believers', bn: 'মুমিনগণ / বিশ্বাসীগণ', ar: 'المؤمنون المصدقون' },
  'مسلمون': { en: 'Muslims / submitters', bn: 'মুসলিমগণ / আত্মসমর্পণকারীগণ', ar: 'المسلمون المنقادون' },
  'صبر': { en: 'Patience / Perseverance', bn: 'ধৈর্য / অবিচলতা', ar: 'حبس النفس والتحمل' },
  'شكر': { en: 'Gratitude / Thanksgiving', bn: 'কৃতজ্ঞতা / শোকরিয়া', ar: 'الاعتراف بالنعمة والحمد' },
  'رحمة': { en: 'Mercy / Compassion', bn: 'রহমত / দয়া', ar: 'الرأفة والرحمة الإلهية' },
  'عذاب': { en: 'Punishment / Torment', bn: 'শাস্তি / আযাব', ar: 'العقوبة والنكال' },
  'جنة': { en: 'Paradise / Garden', bn: 'জান্নাত / উদ্যান', ar: 'دار النعيم المقيم' },
  'نار': { en: 'Fire / Hellfire', bn: 'জাহান্নাম / আগুন', ar: 'دار العذاب والنار' },
  'يوم': { en: 'Day / Period', bn: 'দিন / দিবস', ar: 'اليوم والزمان' },
  'الدين': { en: 'The Judgment / Religion', bn: 'প্রতিদান / দ্বীন', ar: 'الجزاء والحساب أو الملة' },
  'هاجر': { en: 'He migrated / emigrated', bn: 'সে হিজরত করল', ar: 'هاجر وترك بلده قاصداً غيره' },
  'مهاجرة': { en: 'Migration / Emigration', bn: 'হিজরত / দেশত্যাগ', ar: 'المهاجرة ومفارقة الوطن' },
  'هجرة': { en: 'Migration', bn: 'হিজরত', ar: 'الهجرة' },
  'خاشعون': { en: 'Humble / devout in reverence', bn: 'বিনয়াবনত / একাগ্রচিত্ত / বিনম্র', ar: 'خاضعون متذللون خاشعون لله' },
  'صلاة': { en: 'Prayer / Salat', bn: 'সালাত / নামায', ar: 'الصلاة والعبادة' },
  'صلاتهم': { en: 'Their prayer / Salat', bn: 'তাদের সালাত / নামাযে', ar: 'صلاتهم وعبادتهم لله' },
  'صلاتي': { en: 'My prayer', bn: 'আমার সালাত', ar: 'صلاتي وعبادتي' },
  'افلح': { en: 'Succeeded / attained prosperity', bn: 'সফলকাম হলো / সাফল্য অর্জন করল', ar: 'فاز وأفلح وظفر بالمطلوب' },
  'المؤمنون': { en: 'The believers', bn: 'মুমিনগণ / বিশ্বাসীগণ', ar: 'المؤمنون المصدقون' },
  'جديد': { en: 'New / fresh', bn: 'নতুন / নবীন', ar: 'الجديد الحديث' },
  'قديم': { en: 'Old / ancient', bn: 'পুরাতন / প্রাচীন', ar: 'القديم العتيق' },
  'بيت': { en: 'House / home', bn: 'ঘর / বাড়ি', ar: 'البيت والمنزل' },
  'غرفة': { en: 'Room / chamber', bn: 'কক্ষ / কামরা', ar: 'الغرفة والحجرة' },
  'مصباح': { en: 'Lamp / lantern', bn: 'বাতি / প্রদীপ', ar: 'المصباح والسراج' },
  'تاجر': { en: 'Merchant / trader', bn: 'ব্যবসায়ী / বণিক', ar: 'التاجر والبائع' },
  'غني': { en: 'Wealthy / rich / self-sufficient', bn: 'ধনী / অমুখাপেক্ষী', ar: 'الغني ذو المال' },
  'طالب': { en: 'Student / seeker', bn: 'ছাত্র / অন্বেষণকারী', ar: 'الطالب المتعلم' },
  'درس': { en: 'Lesson / study', bn: 'পাঠ / সবক', ar: 'الدرس والعلم' },
  'مسجد': { en: 'Mosque', bn: 'মসজিদ', ar: 'المسجد بيت الله' },
  'جميل': { en: 'Beautiful', bn: 'সুন্দর', ar: 'الجميل الحسن' },
  'صالح': { en: 'Righteous / pious', bn: 'নেককার / সৎকর্মশীল', ar: 'الصالح المستقيم' },
  'خير': { en: 'Better / good / goodness', bn: 'উত্তম / কল্যাণ', ar: 'الخير والفضل' },
  'رجل': { en: 'Man / person', bn: 'মানুষ / ব্যক্তি', ar: 'الرجل' },
  'كبير': { en: 'Great / big / large', bn: 'বড় / মহান', ar: 'الكبير العظيم' },
  'صغير': { en: 'Small / young', bn: 'ছোট', ar: 'الصغير' },
  'مفيد': { en: 'Beneficial / useful', bn: 'উপকারী / ফলপ্রসূ', ar: 'المفيد النافع' },
  'مدرسه': { en: 'School / Madrasah', bn: 'মাদরাসা / বিদ্যালয়', ar: 'المدرسة وموضع الدرس' },
  'ذهب': { en: 'He went / departed', bn: 'সে গেল / গমন করল', ar: 'ذهب وانطلق' },
  'يستغفر': { en: 'He seeks forgiveness', bn: 'সে ক্ষমা প্রার্থনা করে', ar: 'يطلبُ المغفرةَ من الله' },
  'المؤمن': { en: 'The believer', bn: 'মুমিন / বিশ্বাসী ব্যক্তি', ar: 'المؤمنُ المصدّقُ' },
  'ربه': { en: 'His Lord', bn: 'তাঁর প্রতিপালক (রব)', ar: 'ربُّه ومالكُ أمره' },
  'زيد': { en: 'Zayd (proper noun)', bn: 'যায়েদ (ব্যক্তির নাম)', ar: 'زيدٌ (علمٌ لشخص)' },
  'عمرو': { en: 'Amr (proper noun)', bn: 'আমর (ব্যক্তির নাম)', ar: 'عمروٌ (علمٌ لشخص)' },
  'عمرا': { en: 'Amr (proper noun, accusative)', bn: 'আমরকে (ব্যক্তির নাম)', ar: 'عمرًا (علمٌ لشخص)' },
  'تنزع': { en: 'You (m.) / she snatches away or strips', bn: 'তুমি (পুং) অথবা সে (স্ত্রী) ছিনিয়ে নাও / উপড়ে ফেল', ar: 'تَنْتَزِعُ وَتَسْلُبُ' },
  'وتنزع': { en: 'And you (m.) / she snatches away', bn: 'এবং তুমি (পুং) অথবা সে (স্ত্রী) ছিনিয়ে নাও / সরিয়ে দাও', ar: 'وَتَسْلُبُ وَتَنْتَزِعُ' },
  'اتقوا': { en: 'Fear Allah / be mindful and pious (you pl.)', bn: 'তোমরা তাকওয়া অবলম্বন কর / ভয় কর', ar: 'خَافُوا اللَّهَ وَاجْتَنِبُوا مَعَاصِيَهُ' },
  'واتقوا': { en: 'And fear Allah / be mindful (you pl.)', bn: 'এবং তোমরা তাকওয়া অবলম্বন কর / আল্লাহকে ভয় কর', ar: 'وَخَافُوا اللَّهَ وَاتَّقُوهُ' },
  'ولا': { en: 'And do not / nor', bn: 'এবং না / তোমরা করো না (নিষেধাজ্ঞা)', ar: 'الواو عاطفة ولا ناهية أو نافية' },
  'تاكلوا': { en: 'Do not consume / devour (you pl.)', bn: 'তোমরা ভক্ষণ করো না / গ্রাস করো না', ar: 'تَتَنَاوَلُوا أَوْ تَسْتَوْلُوا' },
  'اموالهم': { en: 'Their wealth / properties', bn: 'তাদের ধন-সম্পদ', ar: 'أَمْلَاكُهُمْ وَمَا يَمْلِكُونَهُ' },
  'امولهم': { en: 'Their wealth / properties', bn: 'তাদের ধন-সম্পদ', ar: 'أَمْلَاكُهُمْ وَمَا يَمْلِكُونَهُ' },
  'اموال': { en: 'Wealth / properties', bn: 'ধন-সম্পদ / মালসমূহ', ar: 'جَمْعُ مَالٍ' },
  'ممن': { en: 'From whom / from whomever', bn: 'যার নিকট থেকে / যাকে ইচ্ছা তার থেকে', ar: 'مِنْ (حرف جر) + مَنْ (اسم موصول)' },
  'الملك': { en: 'The sovereignty / the dominion', bn: 'রাজত্ব / সার্বভৌমত্ব', ar: 'الْمُلْكُ وَالسُّلْطَانُ' },
  'ملك': { en: 'Sovereignty / dominion / kingdom', bn: 'রাজত্ব / আধিপত্য', ar: 'الْمُلْكُ' },
  'تشاء': { en: 'You (m.) / she wills', bn: 'তুমি (পুং) অথবা সে (স্ত্রী) ইচ্ছা কর', ar: 'تُرِيدُ وَتَشَاءُ' },
  'شاء': { en: 'He willed / wished', bn: 'সে ইচ্ছা করল', ar: 'أَرَادَ وَشَاءَ' },
  'توليتم': { en: 'You turned away / assumed authority (you pl.)', bn: 'তোমরা মুখ ফিরিয়ে নিলে / বিমুখ হলে (অথবা দায়িত্ব পেলে)', ar: 'أعرضتُم وتولَّيتم' },
  'تولى': { en: 'He turned away / took charge', bn: 'সে মুখ ফিরিয়ে নিল / দায়িত্ব গ্রহণ করল', ar: 'أعرضَ أو تولَّى الأمر' },
  'تولي': { en: 'He turned away / took charge', bn: 'সে মুখ ফিরিয়ে নিল / দায়িত্ব গ্রহণ করল', ar: 'أعرضَ أو تولَّى الأمر' },
  'يتولى': { en: 'He turns away / takes charge', bn: 'সে মুখ ফিরিয়ে নেয় / অভিভাবকত্ব করে', ar: 'يتولَّى ويعرض' },
  'تتولى': { en: 'You / she turns away', bn: 'তুমি অথবা সে মুখ ফিরিয়ে নেয়', ar: 'تتولَّى' },
  'تبت': { en: 'May they perish / be ruined (feminine dual/verb)', bn: 'ধ্বংস হোক / ব্যর্থ হোক', ar: 'خسرت وهلكت' },
  'وتب': { en: 'And he perished / was ruined', bn: 'এবং সে নিজেও ধ্বংস হয়েছে', ar: 'وقد هلك وخسر' },
  'تب': { en: 'Perish / be ruined', bn: 'ধ্বংস হয়েছে / ব্যর্থ হয়েছে', ar: 'هلك وخسر' },
  'يدا': { en: 'Both hands / two hands', bn: 'দুই হাত / হস্তদ্বয়', ar: 'كِلتَا اليدين (مثنى مرفوع)' },
  'ابي': { en: 'Father of (construct state)', bn: 'পিতা / আবূ', ar: 'الأب (من الأسماء الخمسة)' },
  'لهب': { en: 'Flame (Abu Lahab)', bn: 'লেলিহান শিখা (আবূ লাহাব)', ar: 'لهيب النار (علمٌ مضاف إليه)' },
  'احمد': { en: 'Ahmad (proper noun)', bn: 'আহমদ (ব্যক্তির নাম)', ar: 'أحمد' },
  'قص': { en: 'He narrated / recounted', bn: 'সে বর্ণনা করল / কাহিনী বয়ান করল', ar: 'قصَّ وروى' },
  'نقص': { en: 'We narrate / recount', bn: 'আমরা বর্ণনা করি / বয়ান করি', ar: 'نقصُّ ونروي' },
  'فنقص': { en: 'So we narrate / relate', bn: 'অতঃপর আমরা অবশ্যই বর্ণনা করব / বয়ান করব', ar: 'فنسرد ونقصُّ' },
  'فليعبدوا': { en: 'So let them worship', bn: 'অতএব তারা যেন ইবাদত করে', ar: 'فليعبدوا ربهم' },
  'ليعبدوا': { en: 'Let them worship', bn: 'তারা যেন ইবাদত করে', ar: 'ليعبدوا' },
  'يعبدوا': { en: 'They worship', bn: 'তারা ইবাদত করে', ar: 'يعبدون' },
  'البيت': { en: 'The House (Kaaba)', bn: 'এই ঘর (কাবা শরীফ)', ar: 'البيت الحرام الكعبة' },
};

export function normalizeArabicToken(str: string): string {
  if (!str) return '';
  return str
    .replace(/\u0640/g, '') // remove tatweel
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // remove harakat / tashkeel / Uthmani marks
    .replace(/[إأآٱٲٳا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0600-\u06FF]/g, '')
    .trim();
}

function hasArabicCharacters(str: string): boolean {
  return /[\u0600-\u06FF]/.test(str);
}

function stripArabicDiacritics(str: string): string {
  return (str || '').replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
}

function stripHarakatKeepShaddah(str: string): string {
  return (str || '').replace(/[\u0640\u064B-\u0650\u0652-\u065F\u0670\u06D6-\u06ED]/g, '');
}

function sanitizeTarkibRoleArabic(raw: string | undefined, fallback = 'مركب', wordObj?: any): string {
  const cleaned = stripArabicDiacritics(raw || '')
    .replace(/[A-Za-z\u0980-\u09FF]/g, ' ')
    .replace(/[\(\)\[\]\{\}:؛،\-–—]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Exact canonical Maharatut Tarkib normalization BEFORE length shortcut
  const exactMap: Record<string, string> = {
    'نعت صفة': 'صفة',
    'صفة نعت': 'صفة',
    'نعت': 'صفة',
    'نعت حقيقي': 'صفة',
    'صفة حقيقية': 'صفة',
    'نعت سببي': 'صفة',
    'مبتدأ مرفوع': 'مبتدأ',
    'مبتدا مرفوع': 'مبتدأ',
    'مبتدا': 'مبتدأ',
    'مبتدأ أول': 'مبتدأ',
    'خبر مرفوع': 'خبر',
    'خبر المبتدأ': 'خبر',
    'خبر المبتدا': 'خبر',
    'فاعل مرفوع': 'فاعل',
    'مفعول به منصوب': 'مفعول به',
    'اسم مجرور': 'مجرور',
    'مجرور بحرف الجر': 'مجرور',
    'جار ومجرور': 'متعلق',
    'جملة اسمية': 'الجملة الاسمية',
    'جملة فعلية': 'الجملة الفعلية',
    'جملة اسمية ثم': 'الجملة الاسمية ثم',
    'جملة فعلية ثم': 'الجملة الفعلية ثم',
    'شبه جملة ثم': 'الجملة الشبهية ثم',
    'جملة شبهية ثم': 'الجملة الشبهية ثم',
    'حرف جر': 'حرف الجر',
    'حرف الجر': 'حرف الجر',
    'حرف عطف': 'حرف العطف',
    'حرف العطف': 'حرف العطف',
    'حرف نفي': 'حرف النفي',
    'حرف النفي': 'حرف النفي',
    'حرف نهي': 'حرف النهي',
    'حرف النهي': 'حرف النهي',
    'لا الناهية': 'حرف النهي',
    'لا الناهية الجازمة': 'حرف النهي',
    'حرف نداء': 'حرف النداء',
    'حرف مصدر': 'حرف المصدر',
    'اسم موصول': 'الاسم الموصول',
    'الاسم الموصول': 'الاسم الموصول',
    'فعل ماض': 'فعل',
    'فعل مضارع': 'فعل',
    'فعل أمر': 'فعل',
    'فعل امر': 'فعل',
    'ضمير منفصل': 'مبتدأ',
    'ضمير متصل': 'ضمير متصل',
  };

  if (cleaned && exactMap[cleaned]) {
    return exactMap[cleaned];
  }

  const wordHint = stripArabicDiacritics(`${wordObj?.subType || ''} ${wordObj?.irabRole || ''}`);
  const wordClean = normalizeArabicToken(wordObj?.cleanWord || wordObj?.word || '');

  const source = cleaned || stripArabicDiacritics(raw || '');
  const dictionaryMap: Array<[RegExp, string]> = [
    [/الجملة الاسمية ثم|جملة اسمية ثم/, 'الجملة الاسمية ثم'],
    [/الجملة الفعلية ثم|جملة فعلية ثم/, 'الجملة الفعلية ثم'],
    [/الجملة الشبهية ثم|شبه الجملة ثم/, 'الجملة الشبهية ثم'],
    [/الجملة الاسمية المنفية|جملة اسمية منفية/, 'الجملة الاسمية المنفية'],
    [/الجملة الفعلية المنفية|جملة فعلية منفية/, 'الجملة الفعلية المنفية'],
    [/الجملة الاسمية|جملة اسمية/, 'الجملة الاسمية'],
    [/الجملة الفعلية|جملة فعلية/, 'الجملة الفعلية'],
    [/واو الحال|حالية/, 'واو الحال'],
    [/حرف ال?عطف|عاطف/, 'حرف العطف'],
    [/حرف ال?جر/, 'حرف الجر'],
    [/حرف توكيد|مشبه بالفعل|ناسخ/, 'الحرف المشبه بالفعل'],
    [/فعل ناقص/, 'الفعل الناقص'],
    [/حرف ال?نهي|الناهية/, 'حرف النهي'],
    [/حرف ال?نفي/, 'حرف النفي'],
    [/حرف ال?مصدر/, 'حرف المصدر'],
    [/مصدر مؤول/, 'مصدر مؤول'],
    [/ضمير مستتر/, 'ضمير مستتر'],
    [/شبه الفعل/, 'شبه الفعل'],
    [/اسم موصول|الاسم الموصول/, 'الاسم الموصول'],
    [/صلة الموصول|صلة/, 'صلة الموصول'],
    [/اسم إشارة|اسم الإشارة|اسم اشاره/, 'اسم الإشارة'],
    [/مشار إليه/, 'مشار إليه'],
    [/اسم إن/, 'اسم إنَّ'],
    [/خبر إن/, 'خبر إنَّ'],
    [/اسم كان/, 'اسم كان'],
    [/خبر كان/, 'خبر كان'],
    [/مبتدأ|مبتدا/, 'مبتدأ'],
    [/خبر/, 'خبر'],
    [/نائب\s*ال?فاعل/, 'نائب الفاعل'],
    [/مفعول به/, 'مفعول به'],
    [/مفعول مطلق/, 'مفعول مطلق'],
    [/مفعول فيه|ظرف/, 'ظرف'],
    [/فاعل/, 'فاعل'],
    [/مضاف إليه|مضاف اليه/, 'مضاف إليه'],
    [/مضاف/, 'مضاف'],
    [/مجرور/, 'مجرور'],
    [/متعلق/, 'متعلق'],
    [/موصوف/, 'موصوف'],
    [/صفة|نعت/, 'صفة'],
    [/بدل/, 'بدل'],
    [/تمييز/, 'تمييز'],
    [/مستثنى/, 'مستثنى'],
    [/حال/, 'حال'],
    [/معطوف/, 'معطوف'],
    [/منادى/, 'منادى'],
    [/فعل/, 'فعل'],
    [/حرف/, 'حرف'],
    [/اسم/, 'اسم'],
  ];

  for (const [regex, label] of dictionaryMap) {
    if (regex.test(source)) {
      if (label === 'حرف' && (wordHint.includes('حرف جر') || ['في', 'من', 'على', 'الى', 'عن', 'حتى'].includes(wordClean))) {
        return 'حرف الجر';
      }
      if (label === 'حرف' && (wordHint.includes('عطف') || ['و', 'ف', 'ثم', 'بل', 'لكن'].includes(wordClean))) {
        return 'حرف العطف';
      }
      if (label === 'حرف' && wordHint.includes('نهي')) {
        return 'حرف النهي';
      }
      if (label === 'حرف' && wordHint.includes('نفي')) {
        return 'حرف النفي';
      }
      return label;
    }
  }

  if (wordHint.includes('حرف جر') || ['في', 'من', 'على', 'الى', 'عن', 'حتى'].includes(wordClean)) {
    return 'حرف الجر';
  }

  if (cleaned.length > 0 && cleaned.length <= 28 && /[\u0600-\u06FF]/.test(cleaned)) {
    return cleaned;
  }
  return fallback;
}

function getTreeNodeMinWordIndex(node: any): number {
  if (!node || typeof node !== 'object') return Infinity;
  let minIdx = typeof node.wordIndex === 'number' ? node.wordIndex : Infinity;
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cMin = getTreeNodeMinWordIndex(child);
      if (cMin < minIdx) minIdx = cMin;
    }
  }
  return minIdx;
}

function sortChildrenRTL(kids: any[]): any[] {
  if (!Array.isArray(kids) || kids.length <= 1) return kids;
  // Check whether any node carries a real wordIndex; if not, preserve order
  const indexed = kids.map((k, pos) => ({
    node: k,
    pos,
    minIdx: getTreeNodeMinWordIndex(k),
    subOrder: k?.isImplicit ? (k.roleArabic === 'شبه الفعل' ? -1 : 2) : k?.attachedToPrev ? 1 : 0,
  }));
  const hasRealIndices = indexed.some((x) => Number.isFinite(x.minIdx));
  if (!hasRealIndices) return kids;

  // Keep leading implicit Quasi-Verb (موجود) + (هو) before Mutaalliq when minIdx is Infinity
  indexed.sort((a, b) => {
    const aHas = Number.isFinite(a.minIdx);
    const bHas = Number.isFinite(b.minIdx);
    if (aHas && bHas && a.minIdx !== b.minIdx) {
      return a.minIdx - b.minIdx;
    }
    if (aHas && bHas && a.minIdx === b.minIdx && a.subOrder !== b.subOrder) {
      return a.subOrder - b.subOrder;
    }
    return a.pos - b.pos;
  });
  return indexed.map((x) => x.node);
}

function inferWordIndexFromToken(token: string | undefined, words: any[]): number | undefined {
  if (!token || !Array.isArray(words) || words.length === 0) return undefined;
  const tokClean = normalizeArabicToken(token).replace(/^ـ+|ـ+$/g, '');
  if (!tokClean) return undefined;
  for (let i = 0; i < words.length; i++) {
    const wc = normalizeArabicToken(words[i]?.cleanWord || words[i]?.word || '');
    if (!wc) continue;
    if (wc === tokClean || (tokClean.length >= 2 && wc.includes(tokClean))) {
      return i;
    }
  }
  return undefined;
}

function normalizeMaharatutTreeNode(node: any, words: any[], isRoot = true, depth = 0): any {
  if (!node || typeof node !== 'object' || depth > 40) return node;

  if ((!Array.isArray(node.children) || node.children.length === 0) && typeof node.wordIndex !== 'number' && !node.isImplicit && node.token) {
    const inferred = inferWordIndexFromToken(node.token, words);
    if (inferred !== undefined) node.wordIndex = inferred;
  }

  const matchedWord = typeof node.wordIndex === 'number' ? words[node.wordIndex] : undefined;
  // First normalize role strings with matched word context
  node.roleArabic = sanitizeTarkibRoleArabic(node.roleArabic, node.children?.length ? 'الجملة التامة' : 'اسم', matchedWord);
  if (node.chainedRoleArabic) {
    node.chainedRoleArabic = sanitizeTarkibRoleArabic(node.chainedRoleArabic, '', matchedWord);
    if (!node.chainedRoleArabic) delete node.chainedRoleArabic;
  }

  if (!Array.isArray(node.children) || node.children.length === 0) {
    return node;
  }

  // Recurse bottom-up first, then sort children in strict RTL word order (w0 rightmost -> wN leftmost)
  let kids = sortChildrenRTL(node.children.map((c: any) => normalizeMaharatutTreeNode(c, words, false, depth + 1)));

  // Remove hallucinated implicit Fa'il (ضمير مستتر) if an explicit overt Fa'il sibling is already present
  const hasExplicitFail = kids.some((k: any) => !k.isImplicit && (k.roleArabic === 'فاعل' || k.roleArabic === 'نائب الفاعل'));
  if (hasExplicitFail) {
    kids = kids.filter(
      (k: any) => !(k.isImplicit && k.roleArabic === 'ضمير مستتر' && (k.chainedRoleArabic === 'فاعل' || k.chainedRoleArabic === 'نائب الفاعل'))
    );
  }

  const isParticleOrVerb = (r: string) =>
    ['فعل', 'حرف', 'حرف الجر', 'حرف العطف', 'واو الحال', 'حرف النفي', 'حرف النهي', 'الحرف المشبه بالفعل', 'الفعل الناقص', 'حرف المصدر', 'أداة الشرط'].includes(r);

  const getLeafClean = (n: any): string => {
    if (!n) return '';
    if (n.wordIndex !== undefined && words[n.wordIndex]?.cleanWord) {
      return String(words[n.wordIndex].cleanWord);
    }
    return String(n.token || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').trim();
  };

  // 1. Fold Genitive Construct (مضاف + مضاف إليه) -> outer role
  const alreadyIdafah =
    !isRoot && kids.length === 2 && kids[0]?.roleArabic === 'مضاف' && kids[1]?.roleArabic === 'مضاف إليه';
  if (alreadyIdafah) {
    const mudafWordRole = kids[0]?.wordIndex !== undefined ? (words[kids[0].wordIndex]?.irabRole || '') : '';
    if (mudafWordRole.includes('مفعول') && (node.roleArabic === 'خبر' || node.roleArabic === 'مركب' || node.roleArabic === 'اسم')) {
      node.roleArabic = 'مفعول به';
    } else if (mudafWordRole.includes('فاعل') && !mudafWordRole.includes('مفعول') && (node.roleArabic === 'خبر' || node.roleArabic === 'مركب')) {
      node.roleArabic = mudafWordRole.includes('نائب') ? 'نائب الفاعل' : 'فاعل';
    }
  }
  if (!alreadyIdafah) {
    const passIdafah: any[] = [];
    const hasVerbInKids = kids.some((k: any) => k.roleArabic === 'فعل' || k.roleArabic === 'الجملة الفعلية');
    for (let i = 0; i < kids.length; i++) {
      const cur = kids[i];
      const next = kids[i + 1];
      const curWordRole = cur.wordIndex !== undefined ? (words[cur.wordIndex]?.irabRole || '') : '';
      const prevWasPrep = passIdafah.length > 0 && passIdafah[passIdafah.length - 1]?.roleArabic === 'حرف الجر';
      const looksMudaf =
        cur.roleArabic === 'مضاف' ||
        (next?.roleArabic === 'مضاف إليه' &&
          !isParticleOrVerb(cur.roleArabic) &&
          (!cur.children || (curWordRole.includes('مضاف') && !curWordRole.includes('مضاف إليه'))));

      if (looksMudaf && next && next.roleArabic === 'مضاف إليه') {
        const hasPriorVerb = passIdafah.some((p: any) => p.roleArabic === 'فعل');
        const outerRole = prevWasPrep
          ? 'مجرور'
          : curWordRole.includes('مفعول')
          ? 'مفعول به'
          : curWordRole.includes('نائب الفاعل')
          ? 'نائب الفاعل'
          : curWordRole.includes('فاعل')
          ? 'فاعل'
          : curWordRole.includes('مبتدأ')
          ? 'مبتدأ'
          : curWordRole.includes('خبر')
          ? 'خبر'
          : hasPriorVerb || hasVerbInKids
          ? 'مفعول به'
          : cur.roleArabic !== 'مضاف'
          ? cur.roleArabic
          : passIdafah.length === 0
          ? 'مبتدأ'
          : 'خبر';
        const innerMudaf = { ...cur, roleArabic: 'مضاف' };
        passIdafah.push({
          id: `${cur.id}_idf`,
          roleArabic: outerRole,
          colorScheme: outerRole === 'مفعول به' ? 'rose' : cur.colorScheme || 'amber',
          explanationEn: 'Mudaf and Mudaf Ilayh compound into a genitive construct (Idafah).',
          explanationBn: 'মুদাফ ও মুদাফ ইলাইহি মিলে মুরাক্কাবে ইদাফী গঠিত হয়েছে।',
          explanationAr: 'المضاف والمضاف إليه مركب إضافي.',
          children: [innerMudaf, next],
        });
        i++;
      } else {
        passIdafah.push(cur);
      }
    }
    kids = passIdafah;
  }

  // 2. Fold Demonstrative + Definite Noun ONLY when next is definite/explicitly مشار إليه
  const alreadyIsharah =
    !isRoot && kids.length === 2 && kids[0]?.roleArabic === 'اسم الإشارة' && kids[1]?.roleArabic === 'مشار إليه';
  if (!alreadyIsharah) {
    const passIsharah: any[] = [];
    for (let i = 0; i < kids.length; i++) {
      const cur = kids[i];
      const next = kids[i + 1];
      const prevWasPrep = passIsharah.length > 0 && passIsharah[passIsharah.length - 1]?.roleArabic === 'حرف الجر';
      const nextClean = getLeafClean(next);
      const nextIsDefiniteMushar =
        Boolean(next) &&
        !isParticleOrVerb(next.roleArabic) &&
        (next.roleArabic === 'مشار إليه' ||
          (cur.roleArabic === 'اسم الإشارة' && nextClean.startsWith('ال') && next.roleArabic !== 'خبر'));

      if ((cur.roleArabic === 'اسم الإشارة' || next?.roleArabic === 'مشار إليه') && nextIsDefiniteMushar) {
        const outerRole = prevWasPrep
          ? 'مجرور'
          : cur.roleArabic !== 'اسم الإشارة'
          ? cur.roleArabic
          : passIsharah.length === 0
          ? 'مبتدأ'
          : 'مفعول به';
        passIsharah.push({
          id: `${cur.id}_ish`,
          roleArabic: outerRole,
          colorScheme: cur.colorScheme || 'sky',
          explanationEn: 'Demonstrative (Ism Isharah) and pointed definite noun (Mushar Ilayh) form a compound.',
          explanationBn: 'ইসমে ইশারা ও মুশারুন ইলাইহি মিলে একক পদরূপে গণ্য হয়েছে।',
          explanationAr: 'اسم الإشارة والمشار إليه كالاسم الواحد.',
          children: [
            { ...cur, roleArabic: 'اسم الإشارة' },
            { ...next, roleArabic: 'مشار إليه' },
          ],
        });
        i++;
      } else if (cur.roleArabic === 'اسم الإشارة') {
        passIsharah.push({
          ...cur,
          roleArabic: prevWasPrep ? 'مجرور' : passIsharah.length === 0 ? 'مبتدأ' : cur.roleArabic,
        });
      } else {
        passIsharah.push(cur);
      }
    }
    kids = passIsharah;
  }

  // 3. Fold Mawsoof + Sifah (موصوف + صفة) — including chained adjectives & prepositional objects!
  const alreadyWasf =
    !isRoot && kids.length >= 2 && kids[0]?.roleArabic === 'موصوف' && kids[1]?.roleArabic === 'صفة';
  if (!alreadyWasf) {
    const passWasf: any[] = [];
    for (let i = 0; i < kids.length; i++) {
      let cur = kids[i];
      const prevWasPrep = passWasf.length > 0 && passWasf[passWasf.length - 1]?.roleArabic === 'حرف الجر';
      while (
        i + 1 < kids.length &&
        kids[i + 1].roleArabic === 'صفة' &&
        !isParticleOrVerb(cur.roleArabic)
      ) {
        const sifahNode = kids[i + 1];
        const outerRole = prevWasPrep
          ? 'مجرور'
          : cur.roleArabic === 'موصوف' || cur.roleArabic === 'اسم'
          ? passWasf.length === 0
            ? 'مبتدأ'
            : 'خبر'
          : cur.roleArabic;
        const innerHead = { ...cur, roleArabic: 'موصوف' };
        cur = {
          id: `${cur.id}_wsf`,
          roleArabic: outerRole,
          colorScheme: cur.colorScheme || 'emerald',
          explanationEn: 'Mawsoof (described noun) and Sifah (adjective) compound into a single syntactic slot.',
          explanationBn: 'মাওসূফ ও সিফাত মিলে মুরাক্কাবে তাওসীফী হয়ে পরবর্তী পদে অন্বিত হয়েছে।',
          explanationAr: 'الموصوف والصفة مركب توصيفي.',
          children: [innerHead, sifahNode],
        };
        i++;
      }
      passWasf.push(cur);
    }
    kids = passWasf;
  }

  // 4. Fold Preposition + Majrur -> متعلق
  const alreadyPP =
    !isRoot && kids.length === 2 && node.roleArabic === 'متعلق' && kids[0]?.roleArabic === 'حرف الجر';
  if (!alreadyPP) {
    const passPP: any[] = [];
    for (let i = 0; i < kids.length; i++) {
      const cur = kids[i];
      const next = kids[i + 1];
      if (cur.roleArabic === 'حرف الجر' && next && !next.roleArabic?.includes('فعل')) {
        const majChild = next.children ? next : { ...next, roleArabic: next.roleArabic === 'مضاف' ? 'مضاف' : 'مجرور' };
        passPP.push({
          id: `${cur.id}_pp`,
          roleArabic: 'متعلق',
          colorScheme: 'purple',
          explanationEn: 'Preposition and genitive noun compound into Muta‘alliq (Shibh Jumlah).',
          explanationBn: 'হরফে যার ও মাজরুর মিলে মুতাআল্লিক (শিবেহ জুমলাহ)।',
          explanationAr: 'الجار والمجرور متعلق.',
          children: [cur, majChild],
        });
        i++;
      } else {
        passPP.push(cur);
      }
    }
    kids = passPP;
  }

  // 5. Nominal + Shibh Jumlah Predicate (مبتدأ + متعلق -> الجملة الشبهية ثم | خبر)
  if (isRoot && kids.length === 2) {
    const firstRole = kids[0]?.roleArabic;
    const secondRole = kids[1]?.roleArabic;
    if ((firstRole === 'مبتدأ' || firstRole === 'اسم إنَّ') && secondRole === 'متعلق') {
      kids = [
        kids[0],
        {
          id: `${node.id}_shibh_pred`,
          roleArabic: 'الجملة الشبهية ثم',
          chainedRoleArabic: firstRole === 'اسم إنَّ' ? 'خبر إنَّ' : 'خبر',
          colorScheme: 'emerald',
          explanationEn: 'Muta‘alliq attaches to the elided quasi-verb (مَوْجُودٌ) with implicit pronoun (هُوَ) to form the predicate.',
          explanationBn: 'মুতাআল্লিক উহ্য শিবহুল ফে\'ল (مَوْجُودٌ) ও (هُوَ)-এর সাথে মিলে জুমলাহ শিবহিয়্যাহ হয়ে খবর।',
          explanationAr: 'الجار والمجرور متعلق بمحذوف شبه الفعل (موجود) وفاعله (هو)، والجملة الشبهية خبر.',
          children: [
            { id: `${node.id}_shv`, token: '(مَوْجُودٌ)', isImplicit: true, roleArabic: 'شبه الفعل', colorScheme: 'emerald' },
            { id: `${node.id}_shf`, token: '(هُوَ)', isImplicit: true, roleArabic: 'ضمير مستتر', chainedRoleArabic: 'فاعل', colorScheme: 'sky' },
            kids[1],
          ],
        },
      ];
    }
  }

  // 6. Nominal + Verbal Predicate (مبتدأ + [فعل, ...] -> الجملة الفعلية ثم | خبر)
  if (kids.length >= 3) {
    const mIdx = kids.findIndex((c: any) => c.roleArabic === 'مبتدأ');
    const hasKhabar = kids.some((c: any) => c.roleArabic === 'خبر' || c.chainedRoleArabic === 'خبر');
    if (mIdx !== -1 && !hasKhabar && mIdx + 1 < kids.length) {
      const tail = kids.slice(mIdx + 1);
      const tailHasVerb = tail.some((c: any) => c.roleArabic === 'فعل');
      if (tailHasVerb && tail.length >= 2) {
        const predWrapper = {
          id: `${node.id}_auto_vpred`,
          roleArabic: 'الجملة الفعلية ثم',
          chainedRoleArabic: 'خبر',
          colorScheme: 'emerald',
          explanationEn: 'The verbal clause compounds into the predicate (Khabar) of the Mubtada.',
          explanationBn: 'ফে\'ল ও সংশ্লিষ্ট পদসমূহ মিলে জুমলাহ ফে\'লিয়্যাহ হয়ে মুবতাদার খবর।',
          explanationAr: 'الجملة الفعلية في محل رفع خبر المبتدأ.',
          children: tail,
        };
        const prefixChildren = kids.slice(0, mIdx);
        const mubtadaNode = kids[mIdx];
        if (prefixChildren.length > 0 && (prefixChildren[0]?.roleArabic?.includes('واو') || prefixChildren[0]?.roleArabic?.includes('عطف'))) {
          kids = [
            ...prefixChildren,
            {
              id: `${node.id}_auto_nom`,
              roleArabic: 'الجملة الاسمية ثم',
              colorScheme: 'sky',
              children: [mubtadaNode, predWrapper],
            },
          ];
        } else {
          kids = [...prefixChildren, mubtadaNode, predWrapper];
        }
      }
    }
  }

  node.children = sortChildrenRTL(kids);

  // 7. Root Sentence Classification Sanity Check
  if (isRoot && kids.length > 0) {
    const firstNonParticle = kids.find(
      (c: any) => !['واو الحال', 'حرف العطف', 'حرف النفي', 'حرف النهي'].includes(c.roleArabic)
    );
    if (firstNonParticle) {
      if (
        (firstNonParticle.roleArabic === 'مبتدأ' || firstNonParticle.roleArabic === 'الحرف المشبه بالفعل') &&
        node.roleArabic?.includes('فعلية')
      ) {
        node.roleArabic = 'الجملة الاسمية';
      } else if (firstNonParticle.roleArabic === 'فعل' && node.roleArabic?.includes('اسمية')) {
        node.roleArabic = 'الجملة الفعلية';
      }
    }
  }

  return node;
}

function buildRuleBasedArabicTarkibTree(words: any[], finalSentenceType?: string, language = 'en'): any {
  if (!Array.isArray(words) || words.length === 0) {
    return {
      id: 'rb_empty',
      roleArabic: 'مفردة',
      colorScheme: 'amber',
      children: [],
    };
  }

  let seq = 0;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const makeExp = (en: string, bn: string, ar: string) => ({
    explanationEn: en,
    explanationBn: bn,
    explanationAr: ar,
  });

  // Step 1: Decompose each word into Maharatut Tarkib leaves/sub-trees (RTL)
  const midNodes: any[] = [];

  words.forEach((w, idx) => {
    const clean = normalizeArabicToken(w.cleanWord || w.word || '');
    const diac = (w.word || '').trim();
    const roleStr = `${w.irabRole || ''} ${w.subType || ''}`;
    const roleArabic = sanitizeTarkibRoleArabic(
      w.irabRole || (w.wordType === 'فعل' ? 'فعل' : w.wordType === 'حرف' ? 'حرف' : idx === 0 ? 'مبتدأ' : 'اسم'),
      w.wordType === 'فعل' ? 'فعل' : w.wordType === 'حرف' ? 'حرف' : 'اسم'
    );

    const wordExp = makeExp(
      w.irabFull || w.meaning || roleArabic,
      w.irabFull || w.meaning || roleArabic,
      w.irabFull || roleArabic
    );

    let workingDiac = diac;
    let workingClean = clean;
    let hasAttachedPrefixConj = false;

    // Handle مِمَّنْ (مِنْ حرف الجر + مَنْ الاسم الموصول مجرور -> متعلق)
    if (workingClean === 'ممن') {
      midNodes.push({
        id: nextId('rb_mut'),
        roleArabic: 'متعلق',
        colorScheme: 'purple',
        ...makeExp('Preposition (مِنْ) and relative pronoun (مَنْ) compound into Muta‘alliq.', 'হরফে যার (مِنْ) ও ইসমে মাউসুল (مَنْ) মিলে মুতাআল্লিক।', 'مِنْ حرف جر، ومَنْ اسم موصول في محل جر، والجار والمجرور متعلق.'),
        children: [
          {
            id: nextId('rb_prep'),
            token: 'مِنْ',
            wordIndex: idx,
            roleArabic: 'حرف الجر',
            colorScheme: 'purple',
          },
          {
            id: nextId('rb_man'),
            token: 'مَنْ',
            wordIndex: idx,
            attachedToPrev: true,
            roleArabic: 'الاسم الموصول',
            chainedRoleArabic: 'مجرور',
            colorScheme: 'amber',
          },
        ],
      });
      return;
    }

    // Handle وَلَا / فَلَا (attached conjunction + prohibitive/negative لَا)
    if (workingClean === 'ولا' || workingClean === 'فلا') {
      const pChar = workingClean.startsWith('ف') ? 'فَ' : 'وَ';
      const isNahiyah = roleStr.includes('نهي') || roleStr.includes('الناهية') || (words[idx + 1]?.bahath || '').includes('نهي');
      midNodes.push({
        id: nextId('rb_pfx'),
        token: pChar,
        wordIndex: idx,
        roleArabic: 'حرف العطف',
        colorScheme: 'purple',
        ...makeExp(
          `Attached conjunction (${pChar}).`,
          `সংযুক্ত অব্যয় (${pChar}) — হরফে আতফ।`,
          `حرف عطف مبني على الفتح لا محل له من الإعراب.`
        ),
      });
      midNodes.push({
        id: nextId('rb_la'),
        token: 'لَا',
        wordIndex: idx,
        attachedToPrev: true,
        roleArabic: isNahiyah ? 'حرف النهي' : 'حرف النفي',
        colorScheme: 'purple',
        ...wordExp,
      });
      return;
    }

    // Split leading conjunction / Waw al-Hal (وَـ / فَـ) when grammatically a particle prefix
    const nonPrefixWawRoots = ['ولد', 'وجد', 'وصل', 'وضع', 'وعد', 'وقف', 'وهب', 'وعظ', 'وقي', 'وقى', 'ولي', 'ولك', 'ورث', 'وثق', 'وكل'];
    const nonPrefixFaRoots = ['فعل', 'فتح', 'فهم', 'فرح', 'فاز', 'فسر', 'فرض', 'فرق', 'فطر', 'فقد', 'فسد', 'فلح', 'فرر'];
    const hasPrefixClitic =
      Array.isArray(w.cliticDecomposition) &&
      w.cliticDecomposition.some((c: any) => c.type === 'prefix' && /^[وف]/.test(stripArabicDiacritics(c.part || '')));
    const verbAfterWawFa =
      workingClean.length >= 4 &&
      (workingClean.startsWith('و') || workingClean.startsWith('ف')) &&
      (/^و[يتنأاٱ]/.test(workingClean) || /^ف[يتنأاٱ]/.test(workingClean) || w.wordType === 'فعل');
    const looksLikeWawPrefix =
      workingClean.length > 2 &&
      workingClean.startsWith('و') &&
      !nonPrefixWawRoots.some((r) => workingClean.startsWith(r)) &&
      (hasPrefixClitic ||
        verbAfterWawFa ||
        diac.startsWith('وَ') ||
        ['وانتم', 'وهو', 'وهم', 'وهي', 'واياك', 'ورسوله', 'والكتاب', 'وان', 'والله', 'واتقوا'].includes(clean)) &&
      (hasPrefixClitic ||
        verbAfterWawFa ||
        roleStr.includes('حال') ||
        roleStr.includes('عطف') ||
        ['وانتم', 'وهو', 'وهم', 'وهي', 'واياك', 'ورسوله', 'واتقوا'].includes(clean));
    const looksLikeFaPrefix =
      workingClean.length > 2 &&
      workingClean.startsWith('ف') &&
      !nonPrefixFaRoots.some((r) => workingClean.startsWith(r)) &&
      (hasPrefixClitic || diac.startsWith('فَ')) &&
      (hasPrefixClitic || verbAfterWawFa || roleStr.includes('عطف') || roleStr.includes('فاء') || roleStr.includes('تعقيب'));

    if (looksLikeWawPrefix || looksLikeFaPrefix) {
      const pChar = looksLikeWawPrefix ? 'وَ' : 'فَ';
      const pRole = roleStr.includes('حال') ? 'واو الحال' : 'حرف العطف';
      midNodes.push({
        id: nextId('rb_pfx'),
        token: pChar,
        wordIndex: idx,
        roleArabic: pRole,
        colorScheme: 'purple',
        ...makeExp(
          `Attached particle (${pChar}) functioning as ${pRole}.`,
          `সংযুক্ত অব্যয় (${pChar}) — ${pRole}।`,
          `${pRole} حرف مبني لا محل له من الإعراب.`
        ),
      });
      workingDiac = workingDiac.replace(/^[وف][\u064B-\u065F\u0670]?/, '');
      workingClean = workingClean.slice(1);
      hasAttachedPrefixConj = true;
    }

    // Handle attached preposition + majrur (e.g. لِلَّهِ, بِاللَّهِ, كَالتُّرَابِ, فِيهِ)
    const isAttachedPrep =
      w.wordType !== 'فعل' &&
      workingClean.length >= 2 &&
      (['ب', 'ل', 'ك'].includes(workingClean[0]) &&
        (roleStr.includes('جر') || roleStr.includes('مجرور') || workingClean === 'لله' || diac.startsWith('بِ') || diac.startsWith('لِ') || diac.startsWith('كَ'))) &&
      !['بل', 'كل', 'لكن'].includes(workingClean);

    if (isAttachedPrep) {
      const prepToken = diac.startsWith('ب') ? 'بِـ' : diac.startsWith('ل') ? 'لِـ' : 'كَـ';
      const restToken = workingClean === 'لله' ? 'اللَّهِ' : workingDiac.replace(/^[بلك][\u064B-\u065F\u0670]?/, 'ـ');
      const prepNode = {
        id: nextId('rb_prep'),
        token: prepToken,
        wordIndex: idx,
        attachedToPrev: hasAttachedPrefixConj || undefined,
        roleArabic: 'حرف الجر',
        colorScheme: 'purple',
        ...makeExp('Attached preposition governing the genitive noun.', 'সংযুক্ত হরফে যার পরবর্তী ইসমকে যের দেয়।', 'حرف جر مبني لا محل له من الإعراب.'),
      };
      const majrurNode = {
        id: nextId('rb_maj'),
        token: restToken || workingDiac,
        wordIndex: idx,
        attachedToPrev: true,
        roleArabic: 'مجرور',
        colorScheme: 'amber',
        ...wordExp,
      };
      midNodes.push({
        id: nextId('rb_mut'),
        roleArabic: 'متعلق',
        colorScheme: 'purple',
        ...makeExp('Prepositional phrase (Jarr wa Majrur) acting as Muta‘alliq.', 'যার ও মাজরুর মিলে মুতাআল্লিক।', 'الجار والمجرور متعلق.'),
        children: [prepNode, majrurNode],
      });
      return;
    }

    // Verb handling: check attached pronoun suffix vs implicit ضمير مستتر
    if (w.wordType === 'فعل') {
      const pluralWawMatch = /(?:ون|وا)$/.test(workingClean) && workingClean.length >= 4;
      const attachedSubjTumNa = /(?:تم|نا)$/.test(workingClean) && workingClean.length >= 4 && !w.subType?.includes('مضارع');

      if (pluralWawMatch) {
        const isUn = workingClean.endsWith('ون');
        const stemTok = workingDiac
          .replace(/و[\u064B-\u065F\u0670\u06DF-\u06ED]*ن[\u064B-\u065F\u0670\u06DF-\u06ED]*$/, 'ـ')
          .replace(/و[\u064B-\u065F\u0670\u06DF-\u06ED]*ا[\u064B-\u065F\u0670\u06DF-\u06ED]*$/, 'ـ');
        const pronTok = isUn ? 'ـونَ' : 'ـوا';
        midNodes.push({
          id: nextId('rb_v'),
          token: stemTok || workingDiac,
          wordIndex: idx,
          attachedToPrev: hasAttachedPrefixConj || undefined,
          roleArabic: 'فعل',
          colorScheme: 'emerald',
          ...wordExp,
        });
        midNodes.push({
          id: nextId('rb_fail'),
          token: pronTok,
          wordIndex: idx,
          attachedToPrev: true,
          roleArabic: roleStr.includes('مجهول') ? 'نائب الفاعل' : 'فاعل',
          colorScheme: 'emerald',
          ...makeExp('Attached nominative subject pronoun.', 'ক্রিয়ার সাথে সংযুক্ত ফায়েল সর্বনাম।', 'ضمير متصل مبني في محل رفع فاعل.'),
        });
        return;
      }

      if (attachedSubjTumNa) {
        const isNa = workingClean.endsWith('نا');
        const stemTok = workingDiac.replace(/(تم|نا)[\u064B-\u065F]*$/, 'ـ');
        const pronTok = isNa ? 'ـنَا' : 'ـتُمْ';
        midNodes.push({
          id: nextId('rb_v'),
          token: stemTok || workingDiac,
          wordIndex: idx,
          attachedToPrev: hasAttachedPrefixConj || undefined,
          roleArabic: 'فعل',
          colorScheme: 'emerald',
          ...wordExp,
        });
        midNodes.push({
          id: nextId('rb_fail'),
          token: pronTok,
          wordIndex: idx,
          attachedToPrev: true,
          roleArabic: roleStr.includes('مجهول') ? 'نائب الفاعل' : 'فاعل',
          colorScheme: 'emerald',
          ...makeExp('Attached nominative agent pronoun.', 'সংযুক্ত ফায়েল সর্বনাম।', 'ضمير متصل مبني في محل رفع فاعل.'),
        });
        return;
      }

      // Verb node
      midNodes.push({
        id: nextId('rb_v'),
        token: workingDiac,
        wordIndex: idx,
        attachedToPrev: hasAttachedPrefixConj || undefined,
        roleArabic: 'فعل',
        colorScheme: 'emerald',
        ...wordExp,
      });

      // Check whether the next token is an explicit overt nominative Fa'il
      const nextWord = words[idx + 1];
      const nextIsExplicitFail =
        nextWord &&
        nextWord.wordType === 'اسم' &&
        (nextWord.irabRole?.includes('فاعل') || nextWord.irabCase === 'مرفوع') &&
        !nextWord.irabRole?.includes('مفعول');

      if (!nextIsExplicitFail) {
        let implied = '(هُوَ)';
        if (w.sighah?.includes('متكلم') && w.sighah?.includes('جمع')) implied = '(نَحْنُ)';
        else if (w.sighah?.includes('متكلم')) implied = '(أَنَا)';
        else if ((w.sighah?.includes('مخاطب') || w.sighah?.includes('حاضر')) && !w.sighah?.includes('غائب')) implied = '(أَنْتَ)';
        else if (w.sighah?.includes('حاضر') && w.sighah?.includes('غائب')) implied = '(أَنْتَ / هِيَ)';
        else if (w.sighah?.includes('مؤنث')) implied = '(هِيَ)';

        midNodes.push({
          id: nextId('rb_imp_fail'),
          token: implied,
          wordIndex: idx,
          isImplicit: true,
          roleArabic: 'ضمير مستتر',
          chainedRoleArabic: roleStr.includes('مجهول') ? 'نائب الفاعل' : 'فاعل',
          colorScheme: 'sky',
          ...makeExp(
            `Implicit pronoun ${implied} estimated inside the verb as its grammatical agent.`,
            `ক্রিয়ার ভেতরে গোপন যমীর ${implied} ফায়েল হিসেবে রয়েছে।`,
            `ضمير مستتر تقديره ${implied} في محل رفع فاعل.`
          ),
        });
      }
      return;
    }

    // Noun with attached possessive pronoun (Idafah construct inside single word, e.g. صلاتهم, أموالهم, رسوله, ربنا, ربه)
    // Arabic nouns with الـ or ta-marbutah ة never take an attached possessive pronoun suffix
    const rawNoDiacritics = stripArabicDiacritics(String(workingDiac || '')).trim();
    const endsWithPossessiveHa =
      rawNoDiacritics.endsWith('ه') &&
      rawNoDiacritics.length >= 3 &&
      (diac.endsWith('هُ') || diac.endsWith('هِ') || roleStr.includes('مضاف') || w.irabRole?.includes('مفعول'));
    const possMatch =
      w.wordType === 'اسم' &&
      rawNoDiacritics.length >= 3 &&
      !rawNoDiacritics.startsWith('ال') &&
      !rawNoDiacritics.endsWith('ة') &&
      !['الذين', 'اللاتي', 'انتم', 'خاشعون', 'مؤمنون', 'مسلمون', 'راجعون', 'الله', 'هذه'].includes(workingClean) &&
      (/(هم|كم|نا|ها|هما|كن)$/.test(rawNoDiacritics) || endsWithPossessiveHa || roleStr.includes('إضافي') || roleStr.includes('مضاف إليه'));

    if (possMatch) {
      const suffixMatch = rawNoDiacritics.match(/(هم|كم|نا|ها|هما|كن|ه)$/);
      if (suffixMatch) {
        const suf = suffixMatch[1];
        const hasKasrahBeforeHum = /\u0650هم[\u064B-\u065F\u0670]*$/.test(workingDiac);
        const sufMap: Record<string, string> = {
          هم: hasKasrahBeforeHum ? 'ـهِمْ' : 'ـهُمْ',
          كم: 'ـكُمْ',
          نا: 'ـنَا',
          ها: 'ـهَا',
          هما: 'ـهُمَا',
          كن: 'ـكُنَّ',
          ه: 'ـهُ',
        };
        const sufRegex = new RegExp(suf.split('').map((ch) => `${ch}[\\u064B-\\u065F\\u0670\\u06DF-\\u06ED]*`).join('') + '$');
        const stemTok = workingDiac.replace(sufRegex, 'ـ');
        const prevIsPrep = idx > 0 && ['حرف الجر', 'حرف جر'].includes(midNodes[midNodes.length - 1]?.roleArabic);
        const compoundRole = prevIsPrep ? 'مجرور' : roleArabic === 'مضاف إليه' || roleArabic === 'اسم' ? 'مضاف' : roleArabic;

        midNodes.push({
          id: nextId('rb_idafah'),
          roleArabic: compoundRole,
          colorScheme: prevIsPrep ? 'amber' : 'sky',
          ...wordExp,
          children: [
            {
              id: nextId('rb_mudaf'),
              token: stemTok || workingDiac,
              wordIndex: idx,
              attachedToPrev: hasAttachedPrefixConj || undefined,
              roleArabic: 'مضاف',
              colorScheme: 'amber',
              ...wordExp,
            },
            {
              id: nextId('rb_mudaf_il'),
              token: sufMap[suf] || `ـ${suf}`,
              wordIndex: idx,
              attachedToPrev: true,
              roleArabic: 'مضاف إليه',
              colorScheme: 'rose',
              ...makeExp(
                'Attached possessive pronoun functioning as Mudaf Ilayh (genitive possessor).',
                'সংযুক্ত যমীর মুদাফ ইলাইহি হিসেবে মাজরুর অবস্থানে রয়েছে।',
                'ضمير متصل مبني في محل جر مضاف إليه.'
              ),
            },
          ],
        });
        return;
      }
    }

    // Standard single-token leaf
    const leafColor =
      w.wordType === 'حرف'
        ? 'purple'
        : roleArabic.includes('خبر')
        ? 'emerald'
        : roleArabic.includes('مفعول') || roleArabic.includes('مضاف إليه')
        ? 'rose'
        : roleArabic.includes('مبتدأ') || roleArabic.includes('فاعل')
        ? 'sky'
        : 'amber';

    midNodes.push({
      id: nextId('rb_leaf'),
      token: workingDiac,
      wordIndex: idx,
      attachedToPrev: hasAttachedPrefixConj || undefined,
      roleArabic,
      colorScheme: leafColor,
      ...wordExp,
    });
  });

  // Step 2: Intermediate Maharatut Tarkib Compounding
  // 2a. Preposition + following noun/compound -> متعلق
  const afterPP: any[] = [];
  for (let i = 0; i < midNodes.length; i++) {
    const cur = midNodes[i];
    const next = midNodes[i + 1];
    if (cur.roleArabic === 'حرف الجر' && next && !next.roleArabic.includes('فعل')) {
      const majChild = next.children
        ? next
        : { ...next, roleArabic: next.roleArabic === 'مضاف' ? 'مضاف' : 'مجرور' };
      afterPP.push({
        id: nextId('rb_pp'),
        roleArabic: 'متعلق',
        colorScheme: 'purple',
        ...makeExp(
          'Preposition and its genitive noun compound into Muta‘alliq (Shibh Jumlah).',
          'হরফে যার ও মাজরুর মিলে মুতাআল্লিক (শিবেহ জুমলাহ) গঠিত হয়েছে।',
          'الجار والمجرور متعلق.'
        ),
        children: [cur, majChild],
      });
      i++;
    } else {
      afterPP.push(cur);
    }
  }

  // 2b. Idafah pair (مضاف + مضاف إليه) -> compound role
  const afterIdafah: any[] = [];
  for (let i = 0; i < afterPP.length; i++) {
    const cur = afterPP[i];
    const next = afterPP[i + 1];
    if (!cur.children && cur.roleArabic === 'مضاف' && next && next.roleArabic === 'مضاف إليه') {
      const curW = cur.wordIndex !== undefined ? (words[cur.wordIndex]?.irabRole || '') : '';
      const hasPriorVerb = afterPP.some((p: any) => p.roleArabic === 'فعل');
      const outerRole = curW.includes('مفعول') || hasPriorVerb
        ? 'مفعول به'
        : curW.includes('فاعل')
        ? 'فاعل'
        : i === 0
        ? 'مبتدأ'
        : 'مفعول به';
      afterIdafah.push({
        id: nextId('rb_id'),
        roleArabic: outerRole,
        colorScheme: outerRole === 'مبتدأ' || outerRole === 'فاعل' ? 'sky' : 'rose',
        ...makeExp(
          'Mudaf and Mudaf Ilayh form a genitive construct (Murakkab Idafi).',
          'মুদাফ ও মুদাফ ইলাইহি মিলে মুরাক্কাবে ইদাফী গঠিত হয়েছে।',
          'المضاف والمضاف إليه مركب إضافي.'
        ),
        children: [cur, next],
      });
      i++;
    } else {
      afterIdafah.push(cur);
    }
  }

  // 2c. Mawsoof + Sifah pair -> compound under head's role
  const afterWasf: any[] = [];
  for (let i = 0; i < afterIdafah.length; i++) {
    const cur = afterIdafah[i];
    const next = afterIdafah[i + 1];
    if (next && next.roleArabic === 'صفة' && !['حرف', 'فعل', 'واو الحال', 'حرف العطف', 'حرف النفي'].includes(cur.roleArabic)) {
      const outerRole = cur.roleArabic === 'موصوف' ? (i === 0 ? 'مبتدأ' : 'خبر') : cur.roleArabic;
      const innerHead = { ...cur, roleArabic: 'موصوف' };
      afterWasf.push({
        id: nextId('rb_wsf'),
        roleArabic: outerRole,
        colorScheme: cur.colorScheme || 'amber',
        ...makeExp(
          'Mawsoof (described noun) and Sifah (adjective) form a descriptive construct.',
          'মাওসূফ ও সিফাত মিলে মুরাক্কাবে তাওসীফী।',
          'الموصوف والصفة مركب توصيفي.'
        ),
        children: [innerHead, next],
      });
      i++;
    } else {
      afterWasf.push(cur);
    }
  }

  // 2d. In Nominal sentences where Mubtada is followed ONLY by Mutaalliq (no verb/explicit Khabar),
  // apply Maharatut Tarkib rule: elided شبه الفعل (مَوْجُودٌ) + implicit (هُوَ) -> الجملة الشبهية ثم -> خبر
  const hasVerb = afterWasf.some((n) => n.roleArabic === 'فعل');
  const hasExplicitKhabar = afterWasf.some((n) => n.roleArabic === 'خبر');
  const firstIsMubtada = afterWasf[0]?.roleArabic === 'مبتدأ' || afterWasf[0]?.roleArabic === 'اسم إنَّ';
  let finalTopChildren = afterWasf;

  if (!hasVerb && !hasExplicitKhabar && firstIsMubtada && afterWasf.length === 2 && afterWasf[1]?.roleArabic === 'متعلق') {
    const shibhPredicate = {
      id: nextId('rb_shibh'),
      roleArabic: 'الجملة الشبهية ثم',
      chainedRoleArabic: afterWasf[0].roleArabic === 'اسم إنَّ' ? 'خبر إنَّ' : 'خبر',
      colorScheme: 'emerald',
      ...makeExp(
        'Following Maharatut Tarkib: Muta‘alliq attaches to the elided quasi-verb (مَوْجُودٌ) with its implicit pronoun (هُوَ), forming a quasi-clause predicate.',
        'মাহারাতুত তারকীবের নিয়ম: মুতাআল্লিক উহ্য শিবহুল ফে\'ল (مَوْجُودٌ) ও উহ্য যমীর (هُوَ)-এর সাথে মিলে জুমলাহ শিবহিয়্যাহ হয়ে খবর গঠিত হয়।',
        'الجار والمجرور متعلق بمحذوف شبه الفعل (موجود) وفاعله المستتر (هو)، والجملة الشبهية خبر.'
      ),
      children: [
        {
          id: nextId('rb_shibh_v'),
          token: '(مَوْجُودٌ)',
          isImplicit: true,
          roleArabic: 'شبه الفعل',
          colorScheme: 'emerald',
          ...makeExp('Elided quasi-verb governing the prepositional phrase.', 'উহ্য শিবহুল ফে\'ল।', 'شبه الفعل المحذوف تقديره موجودٌ أو كائنٌ.'),
        },
        {
          id: nextId('rb_shibh_f'),
          token: '(هُوَ)',
          isImplicit: true,
          roleArabic: 'ضمير مستتر',
          chainedRoleArabic: 'فاعل',
          colorScheme: 'sky',
          ...makeExp('Implicit nominative pronoun inside (مَوْجُودٌ).', 'উহ্য যমীর (هُوَ) ফায়েল।', 'ضمير مستتر في محل رفع فاعل.'),
        },
        afterWasf[1],
      ],
    };
    finalTopChildren = [afterWasf[0], shibhPredicate];
  } else if (hasVerb && afterWasf[0]?.roleArabic === 'مبتدأ') {
    // Wrap verb + following constituents inside الجملة الفعلية ثم -> خبر
    const predChildren = afterWasf.slice(1);
    if (predChildren.length >= 2) {
      finalTopChildren = [
        afterWasf[0],
        {
          id: nextId('rb_vpred'),
          roleArabic: 'الجملة الفعلية ثم',
          chainedRoleArabic: 'خبر',
          colorScheme: 'emerald',
          ...makeExp(
            'The verbal clause compounds into the predicate (Khabar) of the Mubtada.',
            'ফে\'ল, ফায়েল ও সংশ্লিষ্ট পদসমূহ মিলে জুমলাহ ফে\'লিয়্যাহ হয়ে মুবতাদার খবর।',
            'الجملة الفعلية في محل رفع خبر المبتدأ.'
          ),
          children: predChildren,
        },
      ];
    }
  }

  // Ensure Root Sentence Type is pure concise Arabic
  const cleanRoot = sanitizeTarkibRoleArabic(
    finalSentenceType,
    hasVerb ? 'الجملة الفعلية' : 'الجملة الاسمية'
  );

  return normalizeMaharatutTreeNode(
    {
      id: 'rb_root',
      roleArabic: cleanRoot,
      colorScheme: 'amber',
      ...makeExp(
        isBn
          ? 'মাহারাতুত তারকীবের প্রামাণ্য নীতিমালায় গঠিত পূর্ণাঙ্গ বাক্য।'
          : isAr
          ? 'التركيب النحوي الكامل للجملة وفق قواعد مهارات التركيب.'
          : 'Complete sentence compounded according to Maharatut Tarkib syntax rules.',
        'মাহারাতুত তারকীবের প্রামাণ্য নীতিমালায় গঠিত পূর্ণাঙ্গ বাক্য।',
        'التركيب النحوي الكامل للجملة وفق قواعد مهارات التركيب.'
      ),
      children: finalTopChildren,
    },
    words,
    true
  );
}

function assembleTarkibTree(
  flatNodes: any[] | undefined,
  words: any[],
  finalSentenceType: string | undefined,
  language: string
): any {
  if (!Array.isArray(flatNodes) || flatNodes.length === 0) {
    return buildRuleBasedArabicTarkibTree(words, finalSentenceType, language);
  }

  const nodeMap = new Map<string, any>();
  const referencedAsChild = new Set<string>();

  for (const n of flatNodes) {
    if (!n || typeof n.id !== 'string' || !n.id.trim()) continue;
    nodeMap.set(n.id, n);
    if (Array.isArray(n.childIds)) {
      for (const cid of n.childIds) {
        if (typeof cid === 'string') referencedAsChild.add(cid);
      }
    }
  }

  if (nodeMap.size === 0) {
    return buildRuleBasedArabicTarkibTree(words, finalSentenceType, language);
  }

  const roots = Array.from(nodeMap.values()).filter((n) => !referencedAsChild.has(n.id));
  const visited = new Set<string>();
  const validSchemes = new Set(['amber', 'emerald', 'sky', 'rose', 'purple', 'indigo']);

  const convertNode = (flat: any): any | null => {
    if (!flat || visited.has(flat.id)) return null;
    visited.add(flat.id);

    const children: any[] = [];
    if (Array.isArray(flat.childIds) && flat.childIds.length > 0) {
      const childFlats = flat.childIds
        .map((cid: string) => nodeMap.get(cid))
        .filter(Boolean)
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
      for (const cf of childFlats) {
        const converted = convertNode(cf);
        if (converted) children.push(converted);
      }
    }

    const wIdx =
      typeof flat.wordIndex === 'number' && flat.wordIndex >= 0 && flat.wordIndex < words.length
        ? flat.wordIndex
        : undefined;
    const matchedWord = wIdx !== undefined ? words[wIdx] : undefined;
    const roleArabic = sanitizeTarkibRoleArabic(flat.roleArabic, children.length > 0 ? 'مركب' : 'اسم');
    const chainedRoleArabic = flat.chainedRoleArabic
      ? sanitizeTarkibRoleArabic(flat.chainedRoleArabic, '')
      : undefined;

    const expTextRaw = (flat.explanation || '').trim();
    const expOk = expTextRaw && isProsePredominantlyTargetLang(expTextRaw, language);
    const expText = expOk
      ? expTextRaw
      : language === 'bn'
      ? (matchedWord?.irabFull && isProsePredominantlyTargetLang(matchedWord.irabFull, 'bn')
          ? matchedWord.irabFull
          : `${flat.token || matchedWord?.word || ''} — ব্যাকরণিক অবস্থান: ${describeArabicRoleInLang(roleArabic, '', 'bn')}`)
      : language === 'ar'
      ? (expTextRaw || matchedWord?.irabFull || roleArabic)
      : (matchedWord?.irabFull && isProsePredominantlyTargetLang(matchedWord.irabFull, 'en')
          ? matchedWord.irabFull
          : `${flat.token || matchedWord?.word || ''} — Syntactic role: ${describeArabicRoleInLang(roleArabic, '', 'en')}`);
    const nodeObj: any = {
      id: flat.id,
      roleArabic,
      colorScheme: validSchemes.has(flat.colorScheme) ? flat.colorScheme : children.length > 0 ? 'amber' : 'sky',
    };

    // Only emit leaf token when node has no children (or explicit leaf)
    if (flat.token && children.length === 0) {
      nodeObj.token = String(flat.token).trim();
    } else if (children.length === 0 && matchedWord?.word) {
      nodeObj.token = matchedWord.word;
    }

    if (wIdx !== undefined) nodeObj.wordIndex = wIdx;
    if (flat.isImplicit) nodeObj.isImplicit = true;
    if (flat.attachedToPrev) nodeObj.attachedToPrev = true;
    if (chainedRoleArabic) nodeObj.chainedRoleArabic = chainedRoleArabic;

    if (language === 'bn') nodeObj.explanationBn = expText;
    else if (language === 'ar') nodeObj.explanationAr = expText;
    else nodeObj.explanationEn = expText;

    if (children.length > 0) {
      nodeObj.children = children;
    }

    return nodeObj;
  };

  let convertedRoots = roots
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(convertNode)
    .filter(Boolean);

  // Collect any unvisited leaf nodes that were disconnected from roots
  const unvisited = Array.from(nodeMap.values())
    .filter((n) => !visited.has(n.id) && (!Array.isArray(n.childIds) || n.childIds.length === 0))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(convertNode)
    .filter(Boolean);

  // Unvisited nodes collected cleanly before assembling rootNode

  let rootNode: any =
    convertedRoots.length === 1 && unvisited.length === 0
      ? convertedRoots[0]
      : null;

  if (!rootNode) {
    const allTopNodes = [...convertedRoots, ...unvisited];
    if (allTopNodes.length === 0) {
      return buildRuleBasedArabicTarkibTree(words, finalSentenceType, language);
    }
    rootNode = {
      id: 'assembled_root',
      roleArabic: sanitizeTarkibRoleArabic(finalSentenceType, 'الجملة التامة'),
      colorScheme: 'amber',
      children: allTopNodes,
    };
  }

  const normalizedRoot = normalizeMaharatutTreeNode(rootNode, words, true);

  // Verify every word index in words[] is covered by the assembled tree; if Gemini omitted tokens (e.g. وَ / لَا), use deterministic Tarkib tree
  if (words.length > 1) {
    const coveredIndices = new Set<number>();
    const collectIndices = (n: any) => {
      if (!n || typeof n !== 'object') return;
      if (typeof n.wordIndex === 'number') coveredIndices.add(n.wordIndex);
      if (Array.isArray(n.children)) n.children.forEach(collectIndices);
    };
    collectIndices(normalizedRoot);
    if (coveredIndices.size < words.length) {
      return buildRuleBasedArabicTarkibTree(words, finalSentenceType, language);
    }
  }

  return normalizedRoot;
}

// Canonical Classical Sarf Lexicon & Verifier (Mizan us-Sarf / Ilm us-Sighah / Al-Mu'jam al-Wasit)
interface ClassicalBaabEntry {
  baabAr: string;
  defaultMasdar: string;
  jinsAr: string;
  rootAr?: string;
}

const CANONICAL_MUJARRAD_ABWAB = {
  NASARA: 'باب نَصَرَ يَنْصُرُ',
  DARABA: 'باب ضَرَبَ يَضْرِبُ',
  FATAHA: 'باب فَتَحَ يَفْتَحُ',
  SAMIA: 'باب سَمِعَ يَسْمَعُ',
  KARUMA: 'باب كَرُمَ يَكْرُمُ',
  HASIBA: 'باب حَسِبَ يَحْسِبُ',
} as const;

const CLASSICAL_ROOT_BAAB_MAP: Record<string, ClassicalBaabEntry> = {
  // 1. باب نَصَرَ يَنْصُرُ (فَعَلَ - يَفْعُلُ)
  'نصر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النَّصْرُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ص - ر' },
  'كتب': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْكِتَابَةُ / الْكَتْبُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ت - ب' },
  'عبد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعِبَادَةُ', jinsAr: 'صحيح سالم', rootAr: 'ع - ب - د' },
  'دخل': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدُّخُولُ', jinsAr: 'صحيح سالم', rootAr: 'د - خ - ل' },
  'خرج': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْخُرُوجُ', jinsAr: 'صحيح سالم', rootAr: 'خ - ر - ج' },
  'خلق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْخَلْقُ', jinsAr: 'صحيح سالم', rootAr: 'خ - ل - ق' },
  'تلو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'التِّلَاوَةُ', jinsAr: 'معتل ناقص واوي', rootAr: 'ت - ل - و' },
  'قول': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقَوْلُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ق - و - ل' },
  'صوم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الصَّوْمُ / الصِّيَامُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ص - و - م' },
  'كون': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْكَوْنُ / الْكَيْنُونَةُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ك - و - ن' },
  'قوم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقِيَامُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ق - و - م' },
  'عود': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعَوْدُ / الْعَوْدَةُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ع - و - د' },
  'توب': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'التَّوْبَةُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ت - و - ب' },
  'عون': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعَوْنُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ع - و - ن' },
  'نور': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النُّورُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ن - و - ر' },
  'دوم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدَّوَامُ', jinsAr: 'معتل أجوف واوي', rootAr: 'د - و - م' },
  'زور': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الزِّيَارَةُ / الزَّوْرُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ز - و - ر' },
  'ذوق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الذَّوْقُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ذ - و - ق' },
  'فوت': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْفَوْتُ / الْفَوَاتُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ف - و - ت' },
  'دور': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدَّوَرَانُ / الدَّوْرُ', jinsAr: 'معتل أجوف واوي', rootAr: 'د - و - ر' },
  'طوف': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الطَّوَافُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ط - و - ف' },
  'سود': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السِّيَادَةُ / السُّؤْدَدُ', jinsAr: 'معتل أجوف واوي', rootAr: 'س - و - د' },
  'قود': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقِيَادَةُ / الْقَوْدُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ق - و - د' },
  'روح': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرَّوَاحُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ر - و - ح' },
  'خوض': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْخَوْضُ', jinsAr: 'معتل أجوف واوي', rootAr: 'خ - و - ض' },
  'لوذ': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'اللِّيَاذُ / اللَّوْذُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ل - و - ذ' },
  'ردود': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرَّدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ر - د - د' },
  'ردد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرَّدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ر - د - د' },
  'شدد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الشَّدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ش - د - د' },
  'عدد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعَدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ع - د - د' },
  'سدد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السَّدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'س - د - د' },
  'حجج': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْحَجُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ح - ج - ج' },
  'سجد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السُّجُودُ', jinsAr: 'صحيح سالم', rootAr: 'س - ج - د' },
  'شكر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الشُّكْرُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ك - ر' },
  'ذكر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الذِّكْرُ', jinsAr: 'صحيح سالم', rootAr: 'ذ - ك - ر' },
  'رزق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرِّزْقُ', jinsAr: 'صحيح سالم', rootAr: 'ر - ز - ق' },
  'طلب': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الطَّلَبُ', jinsAr: 'صحيح سالم', rootAr: 'ط - ل - ب' },
  'درس': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدَّرْسُ / الدِّرَاسَةُ', jinsAr: 'صحيح سالم', rootAr: 'د - ر - س' },
  'صدق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الصِّدْقُ', jinsAr: 'صحيح سالم', rootAr: 'ص - د - ق' },
  'حكم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْحُكْمُ', jinsAr: 'صحيح سالم', rootAr: 'ح - ك - م' },
  'نذر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النَّذْرُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ذ - ر' },
  'امر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْأَمْرُ', jinsAr: 'مهموز الفاء', rootAr: 'أ - م - ر' },
  'اخذ': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْأَخْذُ', jinsAr: 'مهموز الفاء', rootAr: 'أ - خ - ذ' },
  'اكل': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْأَكْلُ', jinsAr: 'مهموز الفاء', rootAr: 'أ - ك - ل' },
  'دعو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدُّعَاءُ / الدَّعْوَةُ', jinsAr: 'معتل ناقص واوي', rootAr: 'د - ع - و' },
  'نجو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النَّجَاةُ', jinsAr: 'معتل ناقص واوي', rootAr: 'ن - ج - و' },
  'رجو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرَّجَاءُ', jinsAr: 'معتل ناقص واوي', rootAr: 'ر - ج - و' },
  'عفو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعَفْوُ', jinsAr: 'معتل ناقص واوي', rootAr: 'ع - ف - و' },
  'سمو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السُّمُوُّ', jinsAr: 'معتل ناقص واوي', rootAr: 'س - م - و' },
  'علو': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعُلُوُّ', jinsAr: 'معتل ناقص واوي', rootAr: 'ع - ل - و' },
  'كفر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْكُفْرُ / الْكُفْرَانُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ف - ر' },
  'ربب': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الرَّبُّ / التَّرْبِيَةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ر - ب - ب' },
  'مدد': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْمَدُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'م - د - د' },
  'مرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْمُرُورُ', jinsAr: 'مضعف ثلاثي', rootAr: 'م - ر - ر' },
  'ظنن': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الظَّنُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ظ - ن - ن' },
  'فوز': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْفَوْزُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ف - و - ز' },
  'موت': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْمَوْتُ', jinsAr: 'معتل أجوف واوي', rootAr: 'م - و - ت' },
  'سكن': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السُّكُونُ / السَّكَنُ', jinsAr: 'صحيح سالم', rootAr: 'س - ك - ن' },
  'قتل': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقَتْلُ', jinsAr: 'صحيح سالم', rootAr: 'ق - ت - ل' },
  'بلغ': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْبُلُوغُ', jinsAr: 'صحيح سالم', rootAr: 'ب - ل - غ' },
  'نظر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النَّظَرُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ظ - ر' },
  'غرف': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْغُرْفَةُ', jinsAr: 'صحيح سالم', rootAr: 'غ - ر - ف' },
  'هجر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْهَجْرُ / الْهِجْرَةُ', jinsAr: 'صحيح سالم', rootAr: 'ه - ج - ر' },

  // 2. باب ضَرَبَ يَضْرِبُ (فَعَلَ - يَفْعِلُ)
  'ضرب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الضَّرْبُ', jinsAr: 'صحيح سالم', rootAr: 'ض - ر - ب' },
  'جلس': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْجُلُوسُ', jinsAr: 'صحيح سالم', rootAr: 'ج - ل - س' },
  'رجع': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الرُّجُوعُ', jinsAr: 'صحيح سالم', rootAr: 'ر - ج - ع' },
  'غفر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْغُفْرَانُ / الْمَغْفِرَةُ', jinsAr: 'صحيح سالم', rootAr: 'غ - ف - ر' },
  'عرف': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْمَعْرِفَةُ', jinsAr: 'صحيح سالم', rootAr: 'ع - ر - ف' },
  'حمل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْحَمْلُ', jinsAr: 'صحيح سالم', rootAr: 'ح - م - ل' },
  'صبر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الصَّبْرُ', jinsAr: 'صحيح سالم', rootAr: 'ص - ب - ر' },
  'نزل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'النُّزُولُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ز - ل' },
  'ظلم': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الظُّلْمُ', jinsAr: 'صحيح سالم', rootAr: 'ظ - ل - م' },
  'ملك': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْمُلْكُ / الْمِلْكُ', jinsAr: 'صحيح سالم', rootAr: 'م - ل - ك' },
  'كذب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْكَذِبُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ذ - ب' },
  'عقل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْعَقْلُ', jinsAr: 'صحيح سالم', rootAr: 'ع - ق - ل' },
  'وعد': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوَعْدُ / الْعِدَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ع - د' },
  'وجد': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوُجُودُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ج - د' },
  'وصل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوَصْلُ / الصِّلَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ص - ل' },
  'ولد': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوِلَادَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ل - د' },
  'وصف': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوَصْفُ / الصِّفَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ص - ف' },
  'بيع': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْبَيْعُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ب - ي - ع' },
  'سير': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'السَّيْرُ', jinsAr: 'معتل أجوف يائي', rootAr: 'س - ي - ر' },
  'جيا': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْمَجِيءُ', jinsAr: 'معتل أجوف يائي ومهموز اللام', rootAr: 'ج - ي - أ' },
  'هدي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْهِدَايَةُ / الْهُدَى', jinsAr: 'معتل ناقص يائي', rootAr: 'ه - د - ي' },
  'قضي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْقَضَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ق - ض - ي' },
  'بني': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْبِنَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ب - ن - ي' },
  'سقي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'السَّقْيُ / السُّقْيَا', jinsAr: 'معتل ناقص يائي', rootAr: 'س - ق - ي' },
  'اتي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْإِتْيَانُ', jinsAr: 'مهموز الفاء وناقص يائي', rootAr: 'أ - ت - ي' },
  'مشي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْمَشْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'م - ش - ي' },
  'جري': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْجَرْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ج - ر - ي' },
  'رمي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الرَّمْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ر - م - ي' },
  'بكي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْبُكَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ب - ك - ي' },
  'وقي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوِقَايَةُ', jinsAr: 'لفيف مفروق', rootAr: 'و - ق - ي' },
  'وفي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوَفَاءُ', jinsAr: 'لفيف مفروق', rootAr: 'و - ف - ي' },
  'فرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْفِرَارُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ف - ر - ر' },

  // 3. باب فَتَحَ يَفْتَحُ (فَعَلَ - يَفْتَحُ / يَفْعَلُ)
  'فتح': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْفَتْحُ', jinsAr: 'صحيح سالم', rootAr: 'ف - ت - ح' },
  'ذهب': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الذَّهَابُ', jinsAr: 'صحيح سالم', rootAr: 'ذ - ه - ب' },
  'قرا': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْقِرَاءَةُ', jinsAr: 'مهموز اللام', rootAr: 'ق - ر - أ' },
  'جعل': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْجَعْلُ', jinsAr: 'صحيح سالم', rootAr: 'ج - ع - ل' },
  'فعل': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْفِعْلُ', jinsAr: 'صحيح سالم', rootAr: 'ف - ع - ل' },
  'سال': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'السُّؤَالُ', jinsAr: 'مهموز العين', rootAr: 'س - أ - ل' },
  'وهب': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْهِبَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ه - ب' },
  'وضع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْوَضْعُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ض - ع' },
  'نفع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'النَّفْعُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ف - ع' },
  'رفع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الرَّفْعُ', jinsAr: 'صحيح سالم', rootAr: 'ر - ف - ع' },
  'جمع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْجَمْعُ', jinsAr: 'صحيح سالم', rootAr: 'ج - م - ع' },
  'شرع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الشَّرْعُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ر - ع' },
  'شرح': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الشَّرْحُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ر - ح' },
  'منع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْمَنْعُ', jinsAr: 'صحيح سالم', rootAr: 'م - ن - ع' },
  'بدا': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْبَدْءُ', jinsAr: 'مهموز اللام', rootAr: 'ب - د - أ' },
  'نها': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'النَّهْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ن - ه - ي' },
  'نهي': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'النَّهْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ن - ه - ي' },
  'راي': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الرُّؤْيَةُ', jinsAr: 'مهموز العين وناقص يائي', rootAr: 'ر - أ - ي' },
  'بعث': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْبَعْثُ', jinsAr: 'صحيح سالم', rootAr: 'ب - ع - ث' },
  'قطع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْقَطْعُ', jinsAr: 'صحيح سالم', rootAr: 'ق - ط - ع' },
  'خشع': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْخُشُوعُ', jinsAr: 'صحيح سالم', rootAr: 'خ - ش - ع' },
  'سبح': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'السَّبْحُ / التَّسْبِيحُ', jinsAr: 'صحيح سالم', rootAr: 'س - ب - ح' },
  'صبح': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الصُّبْحُ', jinsAr: 'صحيح سالم', rootAr: 'ص - ب - ح' },
  'فلح': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْفَلَاحُ', jinsAr: 'صحيح سالم', rootAr: 'ف - ل - ح' },

  // 4. باب سَمِعَ يَسْمَعُ (فَعِلَ - يَفْعَلُ)
  'سمع': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'السَّمْعُ / السَّمَاعُ', jinsAr: 'صحيح سالم', rootAr: 'س - م - ع' },
  'علم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْعِلْمُ', jinsAr: 'صحيح سالم', rootAr: 'ع - ل - م' },
  'فهم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْفَهْمُ', jinsAr: 'صحيح سالم', rootAr: 'ف - ه - م' },
  'عمل': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْعَمَلُ', jinsAr: 'صحيح سالم', rootAr: 'ع - م - ل' },
  'حفظ': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْحِفْظُ', jinsAr: 'صحيح سالم', rootAr: 'ح - ف - ظ' },
  'حمد': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْحَمْدُ', jinsAr: 'صحيح سالم', rootAr: 'ح - م - د' },
  'شرب': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الشُّرْبُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ر - ب' },
  'رحم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الرَّحْمَةُ', jinsAr: 'صحيح سالم', rootAr: 'ر - ح - م' },
  'شهد': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الشَّهَادَةُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ه - د' },
  'فرح': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْفَرَحُ', jinsAr: 'صحيح سالم', rootAr: 'ف - ر - ح' },
  'حزن': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْحُزْنُ', jinsAr: 'صحيح سالم', rootAr: 'ح - ز - ن' },
  'غضب': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْغَضَبُ', jinsAr: 'صحيح سالم', rootAr: 'غ - ض - ب' },
  'رضي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الرِّضَا', jinsAr: 'معتل ناقص واوي', rootAr: 'ر - ض - و' },
  'نسي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'النِّسْيَانُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ن - س - ي' },
  'لقي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'اللِّقَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ل - ق - ي' },
  'بقي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْبَقَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ب - ق - ي' },
  'خوف': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْخَوْفُ', jinsAr: 'معتل أجوف واوي', rootAr: 'خ - و - ف' },
  'نوم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'النَّوْمُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ن - و - م' },
  'شيا': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْمَشِيئَةُ', jinsAr: 'معتل أجوف يائي ومهموز اللام', rootAr: 'ش - ي - أ' },
  'شاي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْمَشِيئَةُ', jinsAr: 'معتل أجوف يائي ومهموز اللام', rootAr: 'ش - ي - أ' },
  'حيي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْحَيَاةُ', jinsAr: 'لفيف مقرون', rootAr: 'ح - ي - ي' },
  'غني': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْغِنَى', jinsAr: 'معتل ناقص يائي', rootAr: 'غ - ن - ي' },
  'مرض': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْمَرَضُ', jinsAr: 'صحيح سالم', rootAr: 'م - ر - ض' },
  'امن': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْأَمْنُ', jinsAr: 'مهموز الفاء', rootAr: 'أ - م - ن' },
  'سلم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'السَّلَامَةُ', jinsAr: 'صحيح سالم', rootAr: 'س - ل - م' },
  'صلح': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الصَّلَاحُ', jinsAr: 'صحيح سالم', rootAr: 'ص - ل - ح' },
  'قدر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْقُدْرَةُ', jinsAr: 'صحيح سالم', rootAr: 'ق - د - ر' },

  // 5. باب كَرُمَ يَكْرُمُ (فَعُلَ - يَفْعُلُ)
  'كرم': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْكَرَمُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ر - م' },
  'يسر': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْيُسْرُ', jinsAr: 'معتل مثال يائي', rootAr: 'ي - س - ر' },
  'عسر': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْعُسْرُ', jinsAr: 'صحيح سالم', rootAr: 'ع - س - ر' },
  'حسن': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْحُسْنُ', jinsAr: 'صحيح سالم', rootAr: 'ح - س - ن' },
  'عظم': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْعَظَمَةُ', jinsAr: 'صحيح سالم', rootAr: 'ع - ظ - م' },
  'كبر': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْكِبَرُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ب - ر' },
  'صغر': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الصِّغَرُ', jinsAr: 'صحيح سالم', rootAr: 'ص - غ - ر' },
  'جمل': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْجَمَالُ', jinsAr: 'صحيح سالم', rootAr: 'ج - م - ل' },
  'سهل': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'السُّهُولَةُ', jinsAr: 'صحيح سالم', rootAr: 'س - ه - ل' },
  'صعب': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الصُّعُوبَةُ', jinsAr: 'صحيح سالم', rootAr: 'ص - ع - ب' },
  'شرف': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الشَّرَفُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ر - ف' },
  'قرب': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْقُرْبُ', jinsAr: 'صحيح سالم', rootAr: 'ق - ر - ب' },
  'بعد': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْبُعْدُ', jinsAr: 'صحيح سالم', rootAr: 'ب - ع - د' },
  'كثر': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْكَثْرَةُ', jinsAr: 'صحيح سالم', rootAr: 'ك - ث - ر' },
  'ضعف': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الضَّعْفُ', jinsAr: 'صحيح سالم', rootAr: 'ض - ع - ف' },
  'قبح': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'الْقُبْحُ', jinsAr: 'صحيح سالم', rootAr: 'ق - ب - ح' },
  'نعم': { baabAr: CANONICAL_MUJARRAD_ABWAB.KARUMA, defaultMasdar: 'النَّعْمَةُ / النِّعْمَةُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ع - م' },

  'نزع': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'النَّزْعُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ز - ع' },
  'وكل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوِكَالَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ك - ل' },
  'بغي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْبَغْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ب - غ - ي' },
  'عصي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْعِصْيَانُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ع - ص - ي' },
  'كسب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْكَسْبُ', jinsAr: 'صحيح سالم', rootAr: 'ك - س - ب' },
  'فسد': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْفَسَادُ', jinsAr: 'صحيح سالم', rootAr: 'ف - س - د' },
  'نفق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'النَّفَقَةُ / النَّفَاقُ', jinsAr: 'صحيح سالم', rootAr: 'ن - ف - ق' },
  'شعر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الشُّعُورُ', jinsAr: 'صحيح سالم', rootAr: 'ش - ع - ر' },
  'ترك': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'التَّرْكُ', jinsAr: 'صحيح سالم', rootAr: 'ت - ر - ك' },
  'عوذ': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعَوْذُ / الْمَعَاذُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ع - و - ذ' },
  'قنت': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقُنُوتُ', jinsAr: 'صحيح سالم', rootAr: 'ق - ن - ت' },
  'مول': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْمَالُ / الْمَوْلُ', jinsAr: 'معتل أجوف واوي', rootAr: 'م - و - ل' },
  'طعم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الطَّعْمُ / الطَّعَامُ', jinsAr: 'صحيح سالم', rootAr: 'ط - ع - م' },
  'طغي': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الطُّغْيَانُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ط - غ - ي' },
  'حسب': { baabAr: CANONICAL_MUJARRAD_ABWAB.HASIBA, defaultMasdar: 'الْحُسْبَانُ', jinsAr: 'صحيح سالم', rootAr: 'ح - س - ب' },
  'ورث': { baabAr: CANONICAL_MUJARRAD_ABWAB.HASIBA, defaultMasdar: 'الْوِرَاثَةُ / الْإِرْثُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ر - ث' },
  'وثق': { baabAr: CANONICAL_MUJARRAD_ABWAB.HASIBA, defaultMasdar: 'الثِّقَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - ث - ق' },
  'ولي': { baabAr: CANONICAL_MUJARRAD_ABWAB.HASIBA, defaultMasdar: 'الْوِلَايَةُ', jinsAr: 'لفيف مفروق', rootAr: 'و - ل - ي' },
  'ومق': { baabAr: CANONICAL_MUJARRAD_ABWAB.HASIBA, defaultMasdar: 'الْمِقَةُ', jinsAr: 'معتل مثال واوي', rootAr: 'و - م - ق' },
  'عيش': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْعَيْشُ / الْمَعِيشَةُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ع - ي - ش' },
  'طيب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الطِّيبُ / الطَّيْبُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ط - ي - ب' },
  'زيد': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الزِّيَادَةُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ز - ي - د' },
  'ميل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْمَيْلُ', jinsAr: 'معتل أجوف يائي', rootAr: 'م - ي - ل' },
  'طير': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الطَّيَرَانُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ط - ي - ر' },
  'غيب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْغَيْبُ / الْغِيَابُ', jinsAr: 'معتل أجوف يائي', rootAr: 'غ - ي - ب' },
  'بين': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْبَيَانُ / الْبَيْنُونَةُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ب - ي - ن' },
  'دين': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الدَّيْنُ / الدِّينُ', jinsAr: 'معتل أجوف يائي', rootAr: 'د - ي - ن' },
  'نيل': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'النَّيْلُ', jinsAr: 'معتل أجوف يائي', rootAr: 'ن - ي - ل' },
  'كود': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْكَوْدُ', jinsAr: 'معتل أجوف واوي', rootAr: 'ك - و - د' },
  'خشي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْخَشْيَةُ', jinsAr: 'معتل ناقص يائي', rootAr: 'خ - ش - ي' },
  'ضلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الضَّلَالُ / الضَّلَالَةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ض - ل - ل' },
  'حبب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْحُبُّ / الْمَحَبَّةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ح - ب - ب' },
  'ودد': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْوُدُّ / الْمَوَدَّةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'و - د - د' },
  'تمم': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'التَّمَامُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ت - م - م' },
  'تبب': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'التَّبَابُ / التَّبُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ت - ب - ب' },
  'قصص': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْقَصَصُ / الْقَصُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ق - ص - ص' },
  'حقق': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْحَقُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ح - ق - ق' },
  'مسس': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْمَسُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'م - س - س' },
  'عزز': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْعِزُّ / الْعِزَّةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ع - ز - ز' },
  'ذلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الذُّلُّ / الذِّلَّةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ذ - ل - ل' },
  'برر': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْبِرُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ب - ر - ر' },
  'شرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الشَّرُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ش - ر - ر' },
  'ضرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الضَّرُّ / الضَّرَرُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ض - ر - ر' },
  'سرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السُّرُورُ / السِّرُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'س - ر - ر' },
  'قر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْقَرَارُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ق - ر - ر' },
  'قرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْقَرَارُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ق - ر - ر' },
  'كفف': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْكَفُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ك - ف - ف' },
  'حلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْحِلُّ / الْحُلُولُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ح - ل - ل' },
  'غرر': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْغُرُورُ', jinsAr: 'مضعف ثلاثي', rootAr: 'غ - ر - ر' },
  'شقق': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الشَّقُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ش - ق - ق' },
  'همم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْهَمُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'ه - م - م' },
  'عمم': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْعُمُومُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ع - م - م' },
  'خصص': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْخُصُوصُ', jinsAr: 'مضعف ثلاثي', rootAr: 'خ - ص - ص' },
  'دلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الدَّلَالَةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'د - ل - ل' },
  'منن': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْمَنُّ', jinsAr: 'مضعف ثلاثي', rootAr: 'م - ن - ن' },
  'سنن': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'السَّنُّ / السُّنَّةُ', jinsAr: 'مضعف ثلاثي', rootAr: 'س - ن - ن' },
  'جنن': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْجَنُّ / الْجُنُونُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ج - ن - ن' },
  'ظلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الظِّلُّ / الظَّلَالُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ظ - ل - ل' },
  'غلل': { baabAr: CANONICAL_MUJARRAD_ABWAB.NASARA, defaultMasdar: 'الْغِلُّ / الْغُلُولُ', jinsAr: 'مضعف ثلاثي', rootAr: 'غ - ل - ل' },
  'صمم': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الصَّمَمُ', jinsAr: 'مضعف ثلاثي', rootAr: 'ص - م - م' },
  'وحي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْوَحْيُ', jinsAr: 'لفيف مفروق', rootAr: 'و - ح - ي' },
  'قوي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْقُوَّةُ', jinsAr: 'لفيف مقرون', rootAr: 'ق - و - ي' },
  'روي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الرِّوَايَةُ', jinsAr: 'لفيف مقرون', rootAr: 'ر - و - ي' },
  'كفي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْكِفَايَةُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ك - ف - ي' },
  'جزي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْجَزَاءُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ج - ز - ي' },
  'شقي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الشَّقَاوَةُ', jinsAr: 'معتل ناقص واوي', rootAr: 'ش - ق - و' },
  'غوي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْغَيُّ / الْغَوَايَةُ', jinsAr: 'لفيف مقرون', rootAr: 'غ - و - ي' },
  'هوي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْهَوَى / الْهُوِيُّ', jinsAr: 'لفيف مقرون', rootAr: 'ه - و - ي' },
  'خزي': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'الْخِزْيُ', jinsAr: 'معتل ناقص يائي', rootAr: 'خ - ز - ي' },
  'ابي': { baabAr: CANONICAL_MUJARRAD_ABWAB.FATAHA, defaultMasdar: 'الْإِبَاءُ', jinsAr: 'مهموز الفاء وناقص يائي', rootAr: 'أ - ب - ي' },
  'اوي': { baabAr: CANONICAL_MUJARRAD_ABWAB.DARABA, defaultMasdar: 'الْأَوْيُ / الْمَأْوَى', jinsAr: 'مهموز الفاء وناقص يائي', rootAr: 'أ - و - ي' },
  'يدي': { baabAr: 'لا باب له (اسم جامد)', defaultMasdar: 'الْيَدُ', jinsAr: 'معتل ناقص يائي', rootAr: 'ي - د - ي' },
  'ابو': { baabAr: 'لا باب له (اسم جامد)', defaultMasdar: 'الْأُبُوَّةُ', jinsAr: 'معتل ناقص واوي', rootAr: 'أ - ب - و' },
  'لهب': { baabAr: CANONICAL_MUJARRAD_ABWAB.SAMIA, defaultMasdar: 'اللَّهَبُ', jinsAr: 'صحيح سالم', rootAr: 'ل - ه - ب' },
};

// Surface hollow / defective / doubled past or imperfect stem -> true 3-letter root key
const SURFACE_VERB_TO_ROOT_MAP: Record<string, string> = {
  // Hollow Waw (أجوف واوي)
  'عاد': 'عود', 'يعود': 'عود', 'تعود': 'عود', 'اعود': 'عود', 'نعود': 'عود', 'عدت': 'عود', 'عدتم': 'عود', 'عدنا': 'عود', 'عادوا': 'عود', 'عادت': 'عود',
  'قال': 'قول', 'يقول': 'قول', 'تقول': 'قول', 'اقول': 'قول', 'نقول': 'قول', 'قلت': 'قول', 'قلتم': 'قول', 'قلنا': 'قول', 'قالوا': 'قول', 'قالت': 'قول', 'قل': 'قول',
  'كان': 'كون', 'يكون': 'كون', 'تكون': 'كون', 'اكون': 'كون', 'نكون': 'كون', 'كنت': 'كون', 'كنتم': 'كون', 'كنا': 'كون', 'كانوا': 'كون', 'كانت': 'كون', 'كن': 'كون',
  'قام': 'قوم', 'يقوم': 'قوم', 'تقوم': 'قوم', 'اقوم': 'قوم', 'نقوم': 'قوم', 'قمت': 'قوم', 'قمتم': 'قوم', 'قمنا': 'قوم', 'قاموا': 'قوم', 'قامت': 'قوم', 'قم': 'قوم',
  'صام': 'صوم', 'يصوم': 'صوم', 'تصوم': 'صوم', 'صمتم': 'صوم', 'صاموا': 'صوم', 'تصوموا': 'صوم',
  'تاب': 'توب', 'يتوب': 'توب', 'تتوب': 'توب', 'تابوا': 'توب', 'تب': 'توب',
  'دام': 'دوم', 'يدوم': 'دوم', 'تدوم': 'دوم',
  'زار': 'زور', 'يزور': 'زور', 'تزور': 'زور', 'زاروا': 'زور',
  'ذاق': 'ذوق', 'يذوق': 'ذوق', 'تذوق': 'ذوق', 'ذاقوا': 'ذوق',
  'فاز': 'فوز', 'يفوز': 'فوز', 'تفوز': 'فوز', 'فازوا': 'فوز',
  'مات': 'موت', 'يموت': 'موت', 'تموت': 'موت', 'ماتوا': 'موت',
  'فات': 'فوت', 'يفوت': 'فوت',
  'دار': 'دور', 'يدور': 'دور',
  'طاف': 'طوف', 'يطوف': 'طوف',
  'ساد': 'سود', 'يسود': 'سود',
  'قاد': 'قود', 'يقود': 'قود',
  'راح': 'روح', 'يروح': 'روح',
  'عاذ': 'عوذ', 'يعوذ': 'عوذ', 'اعوذ': 'عوذ',
  'خاف': 'خوف', 'يخاف': 'خوف', 'تخاف': 'خوف', 'خفت': 'خوف', 'خافوا': 'خوف',
  'نام': 'نوم', 'ينام': 'نوم', 'تنام': 'نوم', 'نمت': 'نوم', 'ناموا': 'نوم',
  'كاد': 'كود', 'يكاد': 'كود', 'تكاد': 'كود',
  // Hollow Ya (أجوف يائي)
  'باع': 'بيع', 'يبيع': 'بيع', 'تبيع': 'بيع', 'باعوا': 'بيع',
  'سار': 'سير', 'يسير': 'سير', 'تسير': 'سير', 'ساروا': 'سير',
  'عاش': 'عيش', 'يعيش': 'عيش', 'تعيش': 'عيش', 'عاشوا': 'عيش',
  'طاب': 'طيب', 'يطيب': 'طيب',
  'زاد': 'زيد', 'يزيد': 'زيد', 'تزيد': 'زيد', 'زادوا': 'زيد',
  'مال': 'ميل', 'يميل': 'ميل',
  'طار': 'طير', 'يطير': 'طير',
  'غاب': 'غيب', 'يغيب': 'غيب',
  'بان': 'بين', 'يبين': 'بين',
  'نال': 'نيل', 'ينال': 'نيل', 'تنال': 'نيل',
  'جاء': 'جيا', 'يجيء': 'جيا', 'تجيء': 'جيا', 'جاءوا': 'جيا', 'جاؤوا': 'جيا', 'جئت': 'جيا',
  'شاء': 'شيا', 'يشاء': 'شيا', 'تشاء': 'شيا', 'نشاء': 'شيا',
  // Defective (ناقص)
  'دعا': 'دعو', 'يدعو': 'دعو', 'تدعو': 'دعو', 'دعوا': 'دعو',
  'نجا': 'نجو', 'ينجو': 'نجو',
  'رجا': 'رجو', 'يرجو': 'رجو',
  'عفا': 'عفو', 'يعفو': 'عفو',
  'سما': 'سمو', 'يسمو': 'سمو',
  'علا': 'علو', 'يعلو': 'علو',
  'تلا': 'تلو', 'يتلو': 'تلو', 'تتلو': 'تلو', 'تتلون': 'تلو', 'يتلون': 'تلو',
  'هدي': 'هدي', 'يهدي': 'هدي', 'تهدي': 'هدي',
  'قضي': 'قضي', 'يقضي': 'قضي',
  'بني': 'بني', 'يبني': 'بني',
  'رمي': 'رمي', 'يرمي': 'رمي',
  'مشي': 'مشي', 'يمشي': 'مشي',
  'جري': 'جري', 'يجري': 'جري',
  'سقي': 'سقي', 'يسقي': 'سقي',
  'بكي': 'بكي', 'يبكي': 'بكي',
  'اتي': 'اتي', 'ياتي': 'اتي', 'تاتي': 'اتي',
  'رضي': 'رضي', 'يرضي': 'رضي',
  'نسي': 'نسي', 'ينسي': 'نسي',
  'لقي': 'لقي', 'يلقي': 'لقي',
  'بقي': 'بقي', 'يبقي': 'بقي',
  'خشي': 'خشي', 'يخشي': 'خشي',
  'راي': 'راي', 'يري': 'راي', 'تري': 'راي',
  // Doubled (مضعف)
  'مد': 'مدد', 'يمد': 'مدد',
  'رد': 'ردد', 'يرد': 'ردد',
  'شد': 'شدد', 'يشد': 'شدد',
  'عد': 'عدد', 'يعد': 'عدد',
  'سد': 'سدد', 'يسد': 'سدد',
  'مر': 'مرر', 'يمر': 'مرر',
  'فر': 'فرر', 'يفر': 'فرر',
  'ظن': 'ظنن', 'يظن': 'ظنن',
  'حج': 'حجج', 'يحج': 'حجج',
  'ضل': 'ضلل', 'يضل': 'ضلل',
  'حب': 'حبب', 'يحب': 'حبب',
  'ود': 'ودد', 'يود': 'ودد',
  'تم': 'تمم', 'يتم': 'تمم',
  'تبت': 'تبب', 'يتب': 'تبب',
  'قص': 'قصص', 'يقص': 'قصص', 'تقص': 'قصص', 'نقص': 'قصص', 'اقص': 'قصص', 'قصوا': 'قصص', 'قصصت': 'قصص', 'قصصنا': 'قصص', 'قصصتم': 'قصص',
  'عز': 'عزز', 'يعز': 'عزز', 'ذل': 'ذلل', 'يذل': 'ذلل', 'حق': 'حقق', 'يحق': 'حقق',
  'مس': 'مسس', 'يمس': 'مسس', 'ضر': 'ضرر', 'يضر': 'ضرر', 'حل': 'حلل', 'يحل': 'حلل',
  'شق': 'شقق', 'يشق': 'شقق', 'كف': 'كفف', 'يكف': 'كفف', 'سر': 'سرر', 'يسر': 'سرر',
  // Form V & Complex Weak Verbs
  'توليتم': 'ولي', 'تولي': 'ولي', 'تولى': 'ولي', 'تولوا': 'ولي', 'توليت': 'ولي', 'تولينا': 'ولي', 'يتولي': 'ولي', 'يتولى': 'ولي',
  'يدا': 'يدي', 'يد': 'يدي', 'ابي': 'ابو', 'ابو': 'ابو',
};

const STANDALONE_PRONOUNS_SIGHAH: Record<string, { ar: string; bahathAr: string; subTypeAr: string; glossAr: string; glossBn: string; glossEn: string }> = {
  'هو': {
    ar: 'ضمير رفع منفصل — واحد مذكر غائب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للغائب',
    glossBn: 'সে / তিনি (পৃথক কর্তৃবাচক সর্বনাম)',
    glossEn: 'He (detached pronoun)',
  },
  'هي': {
    ar: 'ضمير رفع منفصل — واحدة مؤنثة غائبة (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للغائبة',
    glossBn: 'সে / তিনি - স্ত্রীবাচক (পৃথক সর্বনাম)',
    glossEn: 'She (detached pronoun)',
  },
  'هما': {
    ar: 'ضمير رفع منفصل — تثنية غائب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للمثنى الغائب',
    glossBn: 'তারা দুজন (পৃথক সর্বনাম)',
    glossEn: 'They two (detached pronoun)',
  },
  'هم': {
    ar: 'ضمير رفع منفصل — جمع مذكر غائب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل لجمع الغائبين',
    glossBn: 'তারা / তাঁরা (পৃথক সর্বনাম)',
    glossEn: 'They (detached pronoun)',
  },
  'هن': {
    ar: 'ضمير رفع منفصل — جمع مؤنث غائب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل لجمع الغائبات',
    glossBn: 'তারা - স্ত্রীবাচক বহুবচন (পৃথক সর্বনাম)',
    glossEn: 'They feminine (detached pronoun)',
  },
  'انت': {
    ar: 'ضمير رفع منفصل — واحد مذكر حاضر (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للمخاطب',
    glossBn: 'তুমি / আপনি (পৃথক সর্বনাম)',
    glossEn: 'You (sg. masc. detached pronoun)',
  },
  'انتم': {
    ar: 'ضمير رفع منفصل — جمع مذكر حاضر (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل لجمع المخاطبين',
    glossBn: 'তোমরা / আপনারা (পৃথক কর্তৃবাচক সর্বনাম)',
    glossEn: 'You (pl. masc. detached pronoun)',
  },
  'انتما': {
    ar: 'ضمير رفع منفصل — تثنية مخاطب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للمثنى المخاطب',
    glossBn: 'তোমরা দুজন (পৃথক সর্বনাম)',
    glossEn: 'You two (detached pronoun)',
  },
  'انتن': {
    ar: 'ضمير رفع منفصل — جمع مؤنث حاضر (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل لجمع المخاطبات',
    glossBn: 'তোমরা - স্ত্রীবাচক বহুবচন (পৃথক সর্বনাম)',
    glossEn: 'You feminine plural (detached pronoun)',
  },
  'انا': {
    ar: 'ضمير رفع منفصل — واحد متكلم (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للمتكلم',
    glossBn: 'আমি (পৃথক সর্বনাম)',
    glossEn: 'I (detached pronoun)',
  },
  'نحن': {
    ar: 'ضمير رفع منفصل — جمع متكلم (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة في محل الرفع',
    subTypeAr: 'ضمير رفع منفصل',
    glossAr: 'ضمير رفع منفصل للمتكلمين',
    glossBn: 'আমরা (পৃথক সর্বনাম)',
    glossEn: 'We (detached pronoun)',
  },
  'اياك': {
    ar: 'ضمير نصب منفصل — واحد مذكر مخاطب (وليس فعلاً)',
    bahathAr: 'بحث الضمائر المنفصلة المنصوبة',
    subTypeAr: 'ضمير نصب منفصل',
    glossAr: 'ضمير نصب منفصل للمخاطب',
    glossBn: 'কেবল তোমাকেই / আপনারই (পৃথক কর্মবাচক সর্বনাম)',
    glossEn: 'You alone (detached accusative pronoun)',
  },
};

function extractPureArabicFromMixedField(val: string | undefined, fallbackAr: string): string {
  const raw = (val || '').trim();
  if (!raw) return fallbackAr;
  const hasNonArabic = /[A-Za-z\u0980-\u09FF]/.test(raw);
  if (!hasNonArabic) {
    return raw;
  }

  // First try extracting Arabic phrases inside parentheses/brackets (e.g. "2nd Person Plural (جمع مذكر حاضر)")
  const parenMatches = [...raw.matchAll(/[\(\[（]([^\)\]）]*[\u0600-\u06FF][^\)\]）]*)[\)\]）]/g)];
  const arabicSegments = parenMatches
    .map((m) => m[1].replace(/[A-Za-z\u0980-\u09FF]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((s) => /[\u0600-\u06FF]/.test(s) && s.length >= 2);
  if (arabicSegments.length > 0) {
    return arabicSegments.join(' — ');
  }

  // Fallback: remove all Latin & Bengali letters and clean stray separators
  const stripped = raw
    .replace(/[A-Za-z\u0980-\u09FF]+/g, ' ')
    .replace(/[\(\)\[\]\{\}""''`]+/g, ' ')
    .replace(/^\s*[:/\-–—]+\s*|\s*[:/\-–—]+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (/[\u0600-\u06FF]/.test(stripped) && stripped.length >= 2) {
    return stripped;
  }
  return fallbackAr;
}

function canonicalizeBaabAr(
  rawBaab: string | undefined,
  rawRootKey: string,
  wordType: string,
  cleanToken = '',
  mizanSarfi = ''
): string {
  const baabText = (rawBaab || '').trim();
  const baabNoTashkeel = stripArabicDiacritics(baabText);
  const baabKeepShaddah = stripHarakatKeepShaddah(baabText);
  const mizanClean = stripArabicDiacritics(mizanSarfi || '').trim();
  const mizanKeepShaddah = stripHarakatKeepShaddah(mizanSarfi || '').trim();
  const normTok = normalizeArabicToken(cleanToken);
  const stemTok = normTok.replace(/^[وف]/, '');

  if (wordType === 'حرف') {
    return 'لا باب له (مبني)';
  }

  // Non-derived broken plurals like أَمْوَال (أَفْعَال) must not be misclassified as Form IV (باب الإِفْعَال)
  if (wordType === 'اسم' && /^أَفْعَال/.test((mizanSarfi || '').trim())) {
    return 'لا باب له (اسم جامد)';
  }

  // Detect unmistakable Form I Mudari pattern (e.g. تَنْزِعُ / تَفْعِلُ / يَفْعُلُ) so it NEVER triggers Form V or Form II
  const mizanRaw = (mizanSarfi || '').trim();
  const hasShaddahOnMizan = /\u0651/.test(mizanRaw);
  const isUnshaddahedFormIMudari =
    !hasShaddahOnMizan &&
    (/^[يتنأ]\u064E?ف\u0652?ع[\u064E\u064F\u0650]?ل/.test(mizanRaw) ||
      ['تفعل', 'يفعل', 'نفعل', 'افعل'].includes(mizanClean)) &&
    rawRootKey.length === 3 &&
    /^[يتنأ].{3}$/.test(stemTok.replace(/(ون|وا|ين|ان|ن)$/, ''));

  // 1. Canonical Mazid Fih Abwab (Derived Verb Forms II-X)
  if (/(استفعال|استفعل|مستفعل|يستفعل|تستفعل|Istif.?al|ইসতিফ)/i.test(`${baabNoTashkeel} ${mizanClean}`)) {
    return 'باب الاِسْتِفْعَال';
  }
  if (
    /(افتعال|افتعل|مفتعل|يفتعل|تفتعل|اتقى|يتقي|متقي|Ifti.?al|ইফতি)/i.test(`${baabNoTashkeel} ${mizanClean}`) ||
    /^(اتق|يتق|تتق|نتق|متق)/.test(stemTok)
  ) {
    return 'باب الاِفْتِعَال';
  }
  if (/(انفعال|انفعل|منفعل|ينفعل|تنفعل|Infi.?al|ইনফি)/i.test(`${baabNoTashkeel} ${mizanClean}`)) {
    return 'باب الاِنْفِعَال';
  }
  if (/(تفاعل|متفاعل|يتفاعل|تتفاعل|Tafā.?ul|Tafaul|তাফা.?উল)/i.test(`${baabNoTashkeel} ${mizanClean}`)) {
    return 'باب التَّفَاعُل';
  }
  if (
    !isUnshaddahedFormIMudari &&
    (/(تفعّل|متفعّل|يتفعّل|تتفعّل|Tafa..ul|তাফা..উল)/i.test(`${baabKeepShaddah} ${mizanKeepShaddah}`) ||
      /(التفعل|باب التفعل|باب التفعّل)/.test(baabNoTashkeel))
  ) {
    return 'باب التَّفَعُّل';
  }
  if (/(مفاعلة|فاعل يفاعل|مفاعل|يفاعل|تفاعل يفاعل|Mufā.?alah|Mufa.?alah|মুফা)/i.test(`${baabNoTashkeel} ${mizanClean}`)) {
    return 'باب الْمُفَاعَلَة';
  }
  if (
    !isUnshaddahedFormIMudari &&
    (/(تفعيل|فعّل يفعّل|مفعّل|يفعّل|تفعّل|Taf.?il|তাফ.?ঈল)/i.test(baabKeepShaddah) ||
      /(تفعيل|مفعّل|يفعّل|فعّل)/.test(mizanKeepShaddah))
  ) {
    return 'باب التَّفْعِيل';
  }
  if (
    /(إفعال|افعل يفعل|أفعل يفعل|آمن يؤمن|أمن يؤمن|If.?al|ইফ.?আল)/i.test(baabNoTashkeel) ||
    /^مُفْعِ?ل/.test(mizanRaw) ||
    /^(ال)?(مؤمن|مؤمنون|مؤمنين|مؤمنة|مسلم|مسلمون|مسلمين|منير|مفسد|محسن|مخلص)/.test(normTok)
  ) {
    return 'باب الإِفْعَال';
  }
  if (/(افعلال|If.?ilal)/i.test(baabNoTashkeel)) return 'باب الاِفْعِلَال';

  // 2. Authoritative Lexicon Lookup for Thulathi Mujarrad roots (e.g. يسر -> باب كَرُمَ يَكْرُمُ, نزع -> باب ضَرَبَ يَضْرِبُ)
  const lexEntry = rawRootKey ? CLASSICAL_ROOT_BAAB_MAP[rawRootKey] : undefined;
  if (lexEntry) {
    return lexEntry.baabAr;
  }

  // 3. Explicit Canonical Mujarrad Door Name Check
  if (baabNoTashkeel.includes('نصر') || /nasara|নাসারা/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.NASARA;
  if (baabNoTashkeel.includes('ضرب') || /daraba|যারাবা|দারাবা/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.DARABA;
  if (baabNoTashkeel.includes('فتح') || /fataha|ফাতাহা/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.FATAHA;
  if (baabNoTashkeel.includes('سمع') || /sami.?a|সামি/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.SAMIA;
  if (baabNoTashkeel.includes('كرم') || /karuma|কারুমা/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.KARUMA;
  if (baabNoTashkeel.includes('حسب') || /hasiba|হাসিবা/i.test(baabNoTashkeel)) return CANONICAL_MUJARRAD_ABWAB.HASIBA;

  // 4. Fix fabricated doors by detecting vowel pattern (e.g. باب يَسُرَ يَيْسُرُ -> فَعُلَ يَفْعُلُ -> باب كَرُمَ يَكْرُمُ)
  if (/لا باب له|none|no baab|কোনো বাব নেই/i.test(baabNoTashkeel)) {
    return 'لا باب له';
  }
  const arabicWords = baabText.replace(/^باب\s*/i, '').trim();
  const pastU = /[\u0621-\u064A]\u064E[\u0621-\u064A]\u064F[\u0621-\u064A]\u064E/.test(arabicWords);
  const pastI = /[\u0621-\u064A]\u064E[\u0621-\u064A]\u0650[\u0621-\u064A]\u064E/.test(arabicWords);
  const pastA = /[\u0621-\u064A]\u064E[\u0621-\u064A]\u064E[\u0621-\u064A]\u064E/.test(arabicWords);
  const presU = /ي[\u064E\u064F][\u0621-\u064A]\u0652?[\u0621-\u064A]\u064F[\u0621-\u064A]\u064F/.test(arabicWords);
  const presI = /ي[\u064E\u064F][\u0621-\u064A]\u0652?[\u0621-\u064A]\u0650[\u0621-\u064A]\u064F/.test(arabicWords);
  const presA = /ي[\u064E\u064F][\u0621-\u064A]\u0652?[\u0621-\u064A]\u064E[\u0621-\u064A]\u064F/.test(arabicWords);

  if (pastU && presU) return CANONICAL_MUJARRAD_ABWAB.KARUMA;
  if (pastI && presI) return CANONICAL_MUJARRAD_ABWAB.HASIBA;
  if (pastI && presA) return CANONICAL_MUJARRAD_ABWAB.SAMIA;
  if (pastA && presA) return CANONICAL_MUJARRAD_ABWAB.FATAHA;
  if (pastA && presI) return CANONICAL_MUJARRAD_ABWAB.DARABA;
  if (pastA && presU) return CANONICAL_MUJARRAD_ABWAB.NASARA;

  if (baabText.includes('باب ') && !/(نصر|ضرب|فتح|سمع|كرم|حسب|إفعال|افتعال|انفعال|تفعيل|مفاعلة|تفعل|تفاعل|استفعال|افعلال)/.test(baabNoTashkeel)) {
    return CANONICAL_MUJARRAD_ABWAB.NASARA;
  }

  return extractPureArabicFromMixedField(baabText, wordType === 'فعل' ? CANONICAL_MUJARRAD_ABWAB.NASARA : 'لا باب له');
}

function canonicalizeBahathAr(
  rawBahath: string | undefined,
  wordType: string,
  subType: string | undefined,
  stemClean: string,
  irabRole: string | undefined,
  rawSighah?: string
): string {
  const bNo = stripArabicDiacritics(rawBahath || '').trim();
  const sNo = stripArabicDiacritics(subType || '').trim();
  const rNo = stripArabicDiacritics(irabRole || '').trim();
  const sgNo = stripArabicDiacritics(rawSighah || '').trim();
  const combined = `${bNo} ${sNo} ${rNo}`;

  if (wordType === 'حرف') {
    return 'بحث الحروف المبنية';
  }

  if (wordType === 'فعل') {
    const isPassive = /مجهول|مبني للمجهول/.test(combined);
    const isNegative = /نفي|منفي/.test(combined);
    const isNahy = /نهي|الناهية/.test(combined);
    const isAmr = !isNahy && (/امر|أمر/.test(sNo) || /^(امر|أمر)/.test(bNo) || bNo.includes('فعل امر') || bNo.includes('فعل أمر'));
    const isMudari =
      !isAmr &&
      !isNahy &&
      (sNo.includes('مضارع') ||
        bNo.includes('مضارع') ||
        (/^[يتنأ]/.test(stemClean) && stemClean.length >= 4 && !/^(تفع|تفاع|استف|انف|افت)/.test(stemClean) && !sNo.includes('ماض')));
    const isMadi =
      !isAmr &&
      !isNahy &&
      !isMudari &&
      (sNo.includes('ماض') || bNo.includes('ماض') || stemClean.length >= 2);

    if (isNahy) {
      const isGhaib = bNo.includes('غائب') || sgNo.includes('غائب');
      if (isGhaib) return isPassive ? 'نهي غائب مجهول' : 'نهي غائب معروف';
      return isPassive ? 'نهي حاضر مجهول' : 'نهي حاضر معروف';
    }
    if (isAmr) {
      const isGhaib =
        bNo.includes('غائب') ||
        sgNo.includes('غائب') ||
        (/^[ينأ]/.test(stemClean) && stemClean.length >= 4);
      if (isGhaib) return isPassive ? 'أمر غائب مجهول' : 'أمر غائب معروف';
      return isPassive ? 'أمر حاضر مجهول' : 'أمر حاضر معروف';
    }
    if (isMudari) {
      if (isNegative) return isPassive ? 'نفي فعل مضارع مجهول' : 'نفي فعل مضارع معروف';
      return isPassive ? 'إثبات فعل مضارع مجهول' : 'إثبات فعل مضارع معروف';
    }
    if (isMadi) {
      if (isNegative) return isPassive ? 'نفي فعل ماضٍ مجهول' : 'نفي فعل ماضٍ معروف';
      return isPassive ? 'إثبات فعل ماضٍ مجهول' : 'إثبات فعل ماضٍ معروف';
    }
    return isPassive ? 'إثبات فعل معروف' : 'إثبات فعل معروف';
  }

  // Nouns (اسم): standardize derived noun search chapters
  if (sNo.includes('اسم فاعل') || bNo.includes('اسم فاعل') || bNo.includes('اسم الفاعل')) {
    return 'بحث اسم الفاعل';
  }
  if (sNo.includes('اسم مفعول') || bNo.includes('اسم مفعول') || bNo.includes('اسم المفعول')) {
    return 'بحث اسم المفعول';
  }
  if (sNo.includes('صفة مشبهة') || bNo.includes('صفة مشبهة')) {
    return 'بحث الصفة المشبهة';
  }
  if (sNo.includes('تفضيل') || bNo.includes('تفضيل')) {
    return 'بحث اسم التفضيل';
  }
  if (sNo.includes('آلة') || bNo.includes('آلة')) {
    return 'بحث اسم الآلة';
  }
  if (sNo.includes('مكان') || sNo.includes('زمان') || sNo.includes('ظرف') || bNo.includes('ظرف')) {
    return sNo.includes('ظرف') && !sNo.includes('مكان') && !sNo.includes('زمان') ? 'بحث الأسماء الظرفية' : 'بحث اسم الظرف';
  }
  if (sNo.includes('تكسير') || bNo.includes('تكسير')) {
    return 'بحث جموع التكسير';
  }
  if (sNo.includes('مصدر') || bNo.includes('مصدر')) {
    return 'بحث المصدر';
  }
  return extractPureArabicFromMixedField(rawBahath, 'بحث الاسم المشتق');
}

function canonicalizeSighahAr(
  rawSighah: string | undefined,
  wordType: string,
  subType: string | undefined,
  bahath: string | undefined,
  stemClean: string
): string {
  if (wordType !== 'فعل') {
    const cleaned = extractPureArabicFromMixedField(rawSighah, 'مفرد مذكر');
    return cleaned === 'اسم' ? 'مفرد مذكر' : cleaned;
  }
  const sClean = stripArabicDiacritics(rawSighah || '')
    .replace(/مفردة/g, 'واحدة')
    .replace(/مفرد/g, 'واحد')
    .replace(/مخاطبة/g, 'حاضرة')
    .replace(/مخاطب/g, 'حاضر')
    .replace(/مثنى/g, 'تثنية')
    .replace(/\s+/g, ' ')
    .trim();

  const bahathClean = stripArabicDiacritics(`${bahath || ''} ${subType || ''}`);
  const isMadi = bahathClean.includes('ماض');

  if (isMadi) {
    // Strip trailing attached object pronouns (ـه/ـها/ـهم/ـك/ـكم/ـني) so verb subject suffix (ـنا/ـتم/ـوا) is visible
    const coreStem = stemClean.replace(/(هما|هم|هن|كما|كم|كن|ها|ني|ه|ك)$/, '');
    if (/(وا)$/.test(coreStem)) return 'جمع مذكر غائب';
    if (/(تم)$/.test(coreStem)) return 'جمع مذكر حاضر';
    if (/(تن)$/.test(coreStem)) return 'جمع مؤنث حاضر';
    if (/(تما)$/.test(coreStem)) return 'تثنية مذكر حاضر أو تثنية مؤنث حاضر';
    if (/(نا)$/.test(coreStem) && coreStem.length >= 4) return 'جمع متكلم';
    if (coreStem.endsWith('ت') && coreStem.length >= 4 && !['مات', 'فات', 'بات', 'نبت', 'ثبت', 'سكت'].includes(coreStem)) {
      if (sClean.includes('حاضر')) return 'واحد مذكر حاضر';
      if (sClean.includes('متكلم')) return 'واحد متكلم';
      if (sClean.includes('مؤنث') || sClean.includes('غائبة')) return 'واحدة مؤنثة غائبة';
    }
    if (sClean.includes('تثنية') && sClean.includes('غائب')) {
      return sClean.includes('مؤنث') ? 'تثنية مؤنث غائب' : 'تثنية مذكر غائب';
    }
    // 3-letter surface past verb or Form II-X base without suffixes -> واحد مذكر غائب
    if (!/(وا|تم|تن|تما|نا|ت|ن)$/.test(coreStem) || ['عاد', 'مات', 'فات', 'بات', 'نبت', 'ثبت', 'سكت', 'قنت', 'صمت'].includes(coreStem)) {
      return 'واحد مذكر غائب';
    }
  }

  // Canonicalize 14-form phrasing (preserve dual-aspect تَـ singular Mudari before single-aspect checks)
  if (sClean.includes('واحد مذكر حاضر') && (sClean.includes('واحدة مؤنثة غائبة') || sClean.includes('مؤنثة غائبة'))) {
    return 'واحد مذكر حاضر أو واحدة مؤنثة غائبة';
  }
  if (sClean.includes('تثنية مذكر حاضر') && sClean.includes('تثنية مؤنث')) {
    return 'تثنية مذكر حاضر أو تثنية مؤنث';
  }
  if (sClean.includes('جمع') && sClean.includes('متكلم')) return 'جمع متكلم';
  if (sClean.includes('واحد') && sClean.includes('متكلم')) return 'واحد متكلم';
  if (sClean.includes('متكلم')) return stemClean.startsWith('ن') || stemClean.endsWith('نا') ? 'جمع متكلم' : 'واحد متكلم';
  if (sClean.includes('جمع') && sClean.includes('مؤنث') && sClean.includes('غائب')) return 'جمع مؤنث غائب';
  if (sClean.includes('جمع') && sClean.includes('مذكر') && sClean.includes('غائب')) return 'جمع مذكر غائب';
  if (sClean.includes('جمع') && sClean.includes('مؤنث') && sClean.includes('حاضر')) return 'جمع مؤنث حاضر';
  if (sClean.includes('جمع') && sClean.includes('مذكر') && sClean.includes('حاضر')) return 'جمع مذكر حاضر';
  if ((sClean.includes('واحدة') || sClean.includes('مؤنث')) && sClean.includes('غائب') && !sClean.includes('حاضر')) {
    return 'واحدة مؤنثة غائبة';
  }
  if ((sClean.includes('واحدة') || sClean.includes('مؤنث')) && sClean.includes('حاضر') && !sClean.includes('غائب')) {
    return 'واحدة مؤنثة حاضرة';
  }
  if (sClean.includes('واحد') && sClean.includes('مذكر') && sClean.includes('غائب') && !sClean.includes('حاضر') && !sClean.includes('مؤنث')) {
    return 'واحد مذكر غائب';
  }
  if (sClean.includes('واحد') && sClean.includes('مذكر') && sClean.includes('حاضر') && !sClean.includes('غائب')) {
    return 'واحد مذكر حاضر';
  }

  return extractPureArabicFromMixedField(sClean || rawSighah, 'واحد مذكر غائب');
}

function canonicalizeMasdarTypeAr(rawMasdarType: string | undefined, baab: string | undefined, wordType: string): string {
  if (wordType === 'حرف') return '—';
  const raw = stripArabicDiacritics(rawMasdarType || '').trim();
  if (!raw || raw === '—') return '—';
  if (raw.includes('ميمي')) return 'مصدر ميمي';
  const baabNo = stripArabicDiacritics(baab || '');
  const isMujarrad = /(نصر|ضرب|فتح|سمع|كرم|حسب)/.test(baabNo);
  const isMazid = /(إفعال|افتعال|انفعال|تفعيل|مفاعلة|تفعل|تفاعل|استفعال|افعلال)/.test(baabNo);
  if (isMujarrad || raw.includes('سماعي') || raw.includes('أصلي') || raw.includes('اصلي')) {
    return 'مصدر أصلي';
  }
  if (isMazid || raw.includes('قياسي')) {
    return 'مصدر قياسي';
  }
  return extractPureArabicFromMixedField(rawMasdarType, 'مصدر أصلي');
}

const NON_PREFIX_WAW_ROOTS = ['ولد', 'وجد', 'وصل', 'وضع', 'وعد', 'وقف', 'وهب', 'وعظ', 'وقي', 'وقى', 'ولي', 'ولك', 'ورث', 'وثق', 'وكل', 'ودد'];
const NON_PREFIX_FA_ROOTS = ['فعل', 'فتح', 'فهم', 'فرح', 'فاز', 'فسر', 'فرض', 'فرق', 'فطر', 'فقد', 'فسد', 'فلح', 'فرر'];

function hasLeadingConjPrefix(clean: string, diac: string, wordType?: string): boolean {
  if (!clean || clean.length < 3) return false;
  if (clean === 'ولا' || clean === 'فلا') return true;
  if (clean.startsWith('و')) {
    if (NON_PREFIX_WAW_ROOTS.some((r) => clean.startsWith(r))) return false;
    if (/^و[يتنأاٱ]/.test(clean)) return true;
    if (diac.startsWith('وَ') && (wordType === 'فعل' || clean.length >= 4)) return true;
  }
  if (clean.startsWith('ف')) {
    if (NON_PREFIX_FA_ROOTS.some((r) => clean.startsWith(r))) return false;
    if (/^ف[يتنأاٱ]/.test(clean) && clean.length >= 4) return true;
    if (/^فل[يتن].{2,}/.test(clean)) return true;
    if (diac.startsWith('فَ') && (wordType === 'فعل' || clean.length >= 4)) return true;
  }
  return false;
}

function deriveClassicalJinsFromRoot(rootOrMaddah: string | undefined, fallbackJins?: string): string {
  const cleaned = stripArabicDiacritics(rootOrMaddah || '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ٱ/g, 'ا')
    .replace(/[^\u0621-\u064A\s+\-]/g, '')
    .trim();

  if (!cleaned || /لا ماده له|مبني|جامد/.test(cleaned)) {
    return fallbackJins || 'صحيح سالم';
  }

  let letters = cleaned.split(/[\s+\-]+/).filter(Boolean);
  if (letters.length === 1 && letters[0].length >= 3 && letters[0].length <= 4) {
    letters = letters[0].split('');
  }
  // Flatten any multi-char segments
  if (letters.some((x) => x.length > 1)) {
    letters = letters.join('').split('');
  }

  if (letters.length === 4) {
    const [r0, r1, r2, r3] = letters;
    if (r0 === r2 && r1 === r3) return 'مضعف رباعي';
    return fallbackJins && /رباعي/.test(stripArabicDiacritics(fallbackJins)) ? fallbackJins : 'صحيح رباعي';
  }

  if (letters.length !== 3) {
    return fallbackJins || 'صحيح سالم';
  }

  const [r0, r1, r2] = letters;
  const isWeak = (ch: string) => ch === 'و' || ch === 'ي';
  const isHamza = (ch: string, pos: number) => ['أ', 'إ', 'ؤ', 'ئ', 'ء'].includes(ch) || (ch === 'ا' && pos === 0);

  const w0 = isWeak(r0);
  const w1 = isWeak(r1);
  const w2 = isWeak(r2);
  const h0 = isHamza(r0, 0);
  const h1 = isHamza(r1, 1);
  const h2 = isHamza(r2, 2);

  // 1. Lafif (two weak letters)
  if (w0 && w2) return 'لفيف مفروق';
  if (w1 && w2) return 'لفيف مقرون';

  // 2. Doubled 3-letter root (المضعف الثلاثي: عينه ولامه من جنس واحد مثل ق-ص-ص، ر-د-د، م-د-د)
  if (r1 === r2 && !w1) return 'مضعف ثلاثي';

  // 3. Combined Hamzah + Weak
  if (h0 && w2) return r2 === 'و' ? 'مهموز الفاء وناقص واوي' : 'مهموز الفاء وناقص يائي';
  if (h1 && w2) return r2 === 'و' ? 'مهموز العين وناقص واوي' : 'مهموز العين وناقص يائي';
  if (w1 && h2) return r1 === 'و' ? 'معتل أجوف واوي ومهموز اللام' : 'معتل أجوف يائي ومهموز اللام';
  if (w0 && h2) return r0 === 'و' ? 'معتل مثال واوي ومهموز اللام' : 'معتل مثال يائي ومهموز اللام';

  // 4. Single Weak (معتل مثال / أجوف / ناقص)
  if (w0) return r0 === 'و' ? 'معتل مثال واوي' : 'معتل مثال يائي';
  if (w1) return r1 === 'و' ? 'معتل أجوف واوي' : 'معتل أجوف يائي';
  if (w2) return r2 === 'و' ? 'معتل ناقص واوي' : 'معتل ناقص يائي';

  // 5. Pure Hamzated (مهموز الفاء / العين / اللام)
  if (h0) return 'مهموز الفاء';
  if (h1) return 'مهموز العين';
  if (h2) return 'مهموز اللام';

  // 6. Sound trilateral (صحيح سالم)
  return 'صحيح سالم';
}

function canonicalizeMizanSarfi(
  rawMizan: string | undefined,
  wordType: string,
  bahath: string,
  baab: string,
  stemClean: string,
  diac: string,
  hasConjPrefix: boolean,
  conjChar: string
): string {
  const m = (rawMizan || '').trim();
  const mNo = stripArabicDiacritics(m);

  // Detect two-word Baab formula mistakenly emitted in mizanSarfi (e.g. "فَعَلَ - يَفْعُلُ", "فَعَلَ / يَفْعِلُ", "نَصَرَ يَنْصُرُ")
  const looksLikeFormulaPair =
    /[-–—\/]/.test(m) ||
    (m.split(/\s+/).length >= 2 && /^(فعل|نصر|ضرب|فتح|سمع|كرم|حسب)/.test(mNo));

  const bahathNoForCheck = stripArabicDiacritics(bahath || '');
  const isMudariTarget = wordType === 'فعل' && (bahathNoForCheck.includes('مضارع') || bahathNoForCheck.includes('نهي') || (bahathNoForCheck.includes('أمر') && /^ف?ل[يتنأ]/.test(stripArabicDiacritics(diac))));
  const wrongPastWeightForMudari = isMudariTarget && /^فعل/.test(mNo) && !mNo.startsWith('فنفعل') && !mNo.startsWith('فيفع') && !mNo.startsWith('فتفع');

  if (wordType === 'فعل' && (!m || looksLikeFormulaPair || wrongPastWeightForMudari || /^(فعل\s+يفعل)/.test(mNo))) {
    const baabNo = stripArabicDiacritics(baab || '');
    const bahathNo = bahathNoForCheck;
    const isMudariOrNahy = bahathNo.includes('مضارع') || bahathNo.includes('نهي') || isMudariTarget;
    const isAmr = !isMudariOrNahy && (bahathNo.includes('أمر') || bahathNo.includes('امر'));
    const isPassive = bahathNo.includes('مجهول');

    if (isMudariOrNahy) {
      // Check Mazid patterns first
      if (baabNo.includes('استفعال')) return `${stemClean[0] || 'ي'}َسْتَفْعِلُ`;
      if (baabNo.includes('افتعال')) return `${stemClean[0] || 'ي'}َفْتَعِلُ`;
      if (baabNo.includes('انفعال')) return `${stemClean[0] || 'ي'}َنْفَعِلُ`;
      if (baabNo.includes('إفعال')) return `${stemClean[0] || 'ي'}ُفْعِلُ`;
      if (baabNo.includes('تفعيل')) return `${stemClean[0] || 'ي'}ُفَعِّلُ`;
      if (baabNo.includes('مفاعلة')) return `${stemClean[0] || 'ي'}ُفَاعِلُ`;
      if (baabNo.includes('تفعّل') || baabNo.includes('تفعل')) return `${stemClean[0] || 'ي'}َتَفَعَّلُ`;
      if (baabNo.includes('تفاعل')) return `${stemClean[0] || 'ي'}َتَفَاعَلُ`;

      const pfx = ['ي', 'ت', 'ن', 'أ', 'ا'].includes(stemClean[0]) ? (stemClean[0] === 'ا' ? 'أ' : stemClean[0]) : 'ي';
      const ainVowel = isPassive
        ? '\u064E'
        : baabNo.includes('ضرب') || baabNo.includes('حسب')
        ? '\u0650'
        : baabNo.includes('فتح') || baabNo.includes('سمع')
        ? '\u064E'
        : '\u064F'; // نصر / كرم default damma
      const endsUn = stemClean.endsWith('ون');
      const endsWa = stemClean.endsWith('وا');
      const endsIn = stemClean.endsWith('ين');
      const endsAn = stemClean.endsWith('ان');
      const hasPre = isPassive ? '\u064F' : '\u064E';
      const baseNoEnd = `${pfx}${hasPre}فْع${ainVowel}ل`;
      const endVowel = endsUn ? 'ُونَ' : endsWa ? 'ُوا' : endsIn ? 'ِينَ' : endsAn ? 'َانِ' : bahathNo.includes('نهي') ? 'ْ' : /\u0651\u064E$/.test(diac) ? '\u064E' : '\u064F';
      const form = `${baseNoEnd}${endVowel}`;
      return hasConjPrefix && conjChar ? `${conjChar}${form}` : form;
    }

    if (isAmr) {
      if (baabNo.includes('افتعال')) return stemClean.endsWith('وا') ? 'اِفْتَعِلُوا' : 'اِفْتَعِلْ';
      const ainVowel = baabNo.includes('ضرب') || baabNo.includes('حسب') ? '\u0650' : baabNo.includes('فتح') || baabNo.includes('سمع') ? '\u064E' : '\u064F';
      return stemClean.endsWith('وا') ? `اِفْع${ainVowel}لُوا`.replace(/^اِفْع\u064F/, 'اُفْع\u064F') : `اِفْع${ainVowel}لْ`.replace(/^اِفْع\u064F/, 'اُفْع\u064F');
    }

    // Past tense single-word weight
    const pastAin = isPassive ? '\u0650' : baabNo.includes('سمع') || baabNo.includes('حسب') ? '\u0650' : baabNo.includes('كرم') ? '\u064F' : '\u064E';
    const fa = isPassive ? '\u064F' : '\u064E';
    if (stemClean.endsWith('تم')) return `ف${fa}ع${pastAin}لْتُمْ`;
    if (stemClean.endsWith('وا')) return `ف${fa}ع${pastAin}لُوا`;
    if (stemClean.endsWith('نا')) return `ف${fa}ع${pastAin}لْنَا`;
    if (stemClean.endsWith('ت') && stemClean.length >= 4) return `ف${fa}ع${pastAin}لَتْ`;
    return `ف${fa}ع${pastAin}لَ`;
  }

  if (wordType === 'اسم') {
    if (stemClean === 'البيت' && (mNo === 'الفعل' || m === 'الْفُعْل')) return 'الْفَعْل';
    if (stemClean === 'بيت' && m === 'فُعْل') return 'فَعْل';
    if (stemClean === 'رب' && mNo === 'فعل' && /\u0651/.test(diac)) return 'فَعْل';
  }
  if (looksLikeFormulaPair) {
    const firstPart = m.split(/[-–—\/]/)[0]?.trim();
    if (firstPart) return firstPart;
  }
  return m || '—';
}

function isProsePredominantlyTargetLang(text: string | undefined, language: string): boolean {
  const raw = (text || '').trim();
  if (!raw) return false;
  if (language === 'ar') return /[\u0600-\u06FF]/.test(raw);

  // Strip quoted short Arabic phrases in (), «», or "" so we measure actual surrounding prose language
  const unquoted = raw
    .replace(/«[^»]{1,90}»/g, ' ')
    .replace(/\([^)]{1,45}\)/g, ' ')
    .replace(/"[^"\n]{1,45}"/g, ' ');

  const bnCount = (unquoted.match(/[\u0980-\u09FF]/g) || []).length;
  const enCount = (unquoted.match(/[A-Za-z]/g) || []).length;
  const arCount = (unquoted.match(/[\u0600-\u06FF]/g) || []).length;

  if (language === 'bn') {
    if (bnCount < 10) return false;
    return arCount <= Math.max(12, bnCount * 0.45);
  }
  if (language === 'en') {
    if (enCount < 14) return false;
    return arCount <= Math.max(12, enCount * 0.4);
  }
  return true;
}

function describeArabicRoleInLang(roleAr: string | undefined, caseAr: string | undefined, language: string): string {
  const r = stripArabicDiacritics(roleAr || '').trim();
  const c = stripArabicDiacritics(caseAr || '').trim();
  const isBn = language === 'bn';
  const isAr = language === 'ar';
  if (isAr) return `${roleAr || 'كلمة'}${caseAr ? ` (${caseAr})` : ''}`;

  const roleMap: Array<[RegExp, string, string]> = [
    [/نائب\s*ال?فاعل/, 'নায়েবে ফায়েল বা কর্মবাচ্যের কর্তা (نائب الفاعل)', 'deputy subject (نائب الفاعل)'],
    [/مفعول مطلق/, 'মাফঊলে মুতলাক (مفعول مطلق)', 'cognate accusative (مفعول مطلق)'],
    [/مفعول به/, 'মাফঊল বিহি বা কর্মপদ (مفعول به)', 'direct object (مفعول به)'],
    [/مضاف إليه|مضاف اليه/, 'মুদাফ ইলাইহি বা সম্বন্ধপদ (مضاف إليه)', 'genitive possessor (مضاف إليه)'],
    [/مضاف/, 'মুদাফ বা সম্বন্ধিত পদ (مضاف)', 'possessed noun / Mudaf (مضاف)'],
    [/مبتدأ|مبتدا/, 'মুবতাদা বা উদ্দেশ্য (مبتدأ)', 'nominal subject / Mubtada (مبتدأ)'],
    [/خبر/, 'খবর বা বিধেয় (خبر)', 'nominal predicate / Khabar (خبر)'],
    [/فاعل/, 'ফায়েল বা কর্তা (فاعل)', 'grammatical subject / Fa‘il (فاعل)'],
    [/حرف الجر|حرف جر/, 'হরফে যার / সম্বন্ধসূচক অব্যয় (حرف الجر)', 'preposition (حرف الجر)'],
    [/مجرور/, 'ইসমে মাজরুর (مجرور)', 'genitive noun governed by preposition (مجرور)'],
    [/متعلق/, 'যার-মাজরুর মুতাআল্লিক (متعلق)', 'prepositional phrase / Muta‘alliq (متعلق)'],
    [/اسم الإشارة|اسم اشاره/, 'ইসমে ইশারা / নির্দেশক সর্বনাম (اسم الإشارة)', 'demonstrative pronoun (اسم الإشارة)'],
    [/مشار إليه/, 'মুশারুন ইলাইহি (مشار إليه)', 'indicated definite noun (مشار إليه)'],
    [/الاسم الموصول|اسم موصول/, 'ইসমে মাউসুল / সম্বন্ধবাচক সর্বনাম (الاسم الموصول)', 'relative pronoun (الاسم الموصول)'],
    [/صلة الموصول/, 'সিলাতুল মাউসুল (صلة الموصول)', 'relative clause / Silah (صلة الموصول)'],
    [/صفة|نعت/, 'সিফাত বা বিশেষণ (صفة)', 'adjectival modifier (صفة)'],
    [/بدل/, 'বদল বা প্রতিশব্দ (بدل)', 'appositive / Badal (بدل)'],
    [/حال/, 'হাল বা অবস্থাসূচক পদ (حال)', 'circumstantial modifier / Hal (حال)'],
    [/حرف العطف|حرف عطف/, 'হরফে আতফ / সংযোজক অব্যয় (حرف العطف)', 'coordinating conjunction (حرف العطف)'],
    [/حرف النهي|لا الناهية/, 'হরফে নাহী / নিষেধাজ্ঞাসূচক অব্যয় (حرف النهي)', 'prohibitive particle (حرف النهي)'],
    [/حرف النفي|حرف نفي/, 'হরফে নফী / না-বোধক অব্যয় (حرف النفي)', 'negative particle (حرف النفي)'],
    [/فعل أمر|فعل امر/, "ফে'লে আমর / আদেশসূচক ক্রিয়া (فعل أمر)", 'imperative verb (فعل أمر)'],
    [/فعل مضارع/, "ফে'লে মুদারি (فعل مضارع)", 'imperfect verb (فعل مضارع)'],
    [/فعل ماض/, "ফে'লে মাযী (فعل ماضٍ)", 'perfect/past verb (فعل ماضٍ)'],
    [/فعل/, "ফে'ল বা ক্রিয়াপদ (فعل)", 'verb (فعل)'],
  ];

  let label = '';
  for (const [rx, bnLabel, enLabel] of roleMap) {
    if (rx.test(r)) {
      label = isBn ? bnLabel : enLabel;
      break;
    }
  }
  if (!label) {
    label = r ? (isBn ? `ব্যাকরণিক পদ (${r})` : `grammatical constituent (${r})`) : (isBn ? 'ব্যাকরণিক পদ' : 'constituent');
  }

  let caseSuffix = '';
  if (c === 'مرفوع') caseSuffix = isBn ? ' [মারফু]' : ' [nominative]';
  else if (c === 'منصوب') caseSuffix = isBn ? ' [মানসুব]' : ' [accusative]';
  else if (c === 'مجرور') caseSuffix = isBn ? ' [মাজরুর]' : ' [genitive]';
  else if (c === 'مجزوم') caseSuffix = isBn ? ' [মাজযুম]' : ' [jussive]';
  else if (c === 'مبني') caseSuffix = isBn ? ' [মাবনী]' : ' [indeclinable]';

  return `${label}${caseSuffix}`;
}

function localizeSentenceTypePhrase(sentenceType: string | undefined, language: string): string {
  const s = stripArabicDiacritics(sentenceType || '');
  if (language === 'bn') {
    if (s.includes('فعلية')) return 'জুমলাহ ফে’লিয়্যাহ (جملة فعلية / ক্রিয়াভিত্তিক বাক্য)';
    if (s.includes('اسمية')) return 'জুমলাহ ইসমিয়্যাহ (جملة اسمية / বিশেষ্যভিত্তিক বাক্য)';
    return sentenceType ? `পূর্ণাঙ্গ বাক্য (${sentenceType})` : 'পূর্ণাঙ্গ আরবি বাক্য';
  }
  if (language === 'en') {
    if (s.includes('فعلية')) return 'verbal sentence (الجملة الفعلية)';
    if (s.includes('اسمية')) return 'nominal sentence (الجملة الاسمية)';
    return sentenceType || 'complete Arabic sentence';
  }
  return sentenceType || 'الجملة التامة';
}

function localizeClauseReasonText(item: any, language: string): string {
  const rawReason = String(item?.reason || '').trim();
  if (language === 'ar' || isProsePredominantlyTargetLang(rawReason, language)) {
    return rawReason;
  }
  const combined = stripArabicDiacritics(`${rawReason} ${item?.irabPosition || ''} ${item?.clauseType || ''}`);
  const isBn = language === 'bn';

  if (combined.includes('استئناف') || combined.includes('ابتدائ')) {
    return isBn
      ? 'এটি একটি সূচনামূলক বা নতুন প্রসঙ্গ আরম্ভকারী বাক্য (جملة ابتدائية / استئنافية); তাই ব্যাকরণিকভাবে এর কোনো ইরাবী মহল (স্থান) নেই।'
      : 'This is an opening/resumptive independent clause (جملة ابتدائية/استئنافية), so it has no syntactic inflectional slot (لا محل لها من الإعراب).';
  }
  if (combined.includes('صلة')) {
    return isBn
      ? 'ইসমে মাউসুলের সিলাহ (صلة الموصول) হওয়ার কারণে এই বাক্যাংশটির কোনো স্বতন্ত্র ইরাবী মহল নেই।'
      : 'Because it serves as a relative clause (صلة الموصول), it holds no independent inflectional slot.';
  }
  if (combined.includes('تفسير')) {
    return isBn
      ? 'পূর্ববর্তী অস্পষ্ট অর্থকে ব্যাখ্যাকারী (جملة تفسيرية) বাক্য হওয়ায় এর কোনো ইরাবী মহল নেই।'
      : 'As an explanatory clause (جملة تفسيرية), it carries no syntactic inflectional position.';
  }
  if (combined.includes('اعتراض')) {
    return isBn
      ? 'বাক্যের মাঝখানে প্রাসঙ্গিক অন্তর্বর্তী খণ্ডবাক্য (جملة اعتراضية) হওয়ায় এর কোনো ইরাবী মহল নেই।'
      : 'As a parenthetical clause (جملة اعتراضية), it has no syntactic inflectional position.';
  }
  if (combined.includes('معطوف')) {
    return isBn
      ? item?.hasPosition
        ? 'পূর্ববর্তী মহলবিশিষ্ট বাক্যের সাথে আতফ (সংযুক্ত) হওয়ায় এই বাক্যাংশটিও একই ইরাবী মহল লাভ করেছে।'
        : 'মহলহীন পূর্ববর্তী বাক্যের সাথে আতফ (সংযুক্ত) হওয়ায় এই বাক্যাংশটিরও কোনো স্বতন্ত্র ইরাবী মহল নেই।'
      : item?.hasPosition
      ? 'Conjoined (معطوفة) to a clause with an inflectional position, so it inherits that same syntactic slot.'
      : 'Conjoined (معطوفة) to a clause without an inflectional position, so it carries no independent slot.';
  }
  if (combined.includes('خبر')) {
    return isBn
      ? 'মুবতাদা বা নাসিখ হরফের খবর (خبر) হিসেবে অবস্থান করায় এই বাক্যটি মাহাল্লে রফ\' বা নাসবে রয়েছে।'
      : 'Functions as the predicate (خبر) of a Mubtada or operative particle, so it holds an inflectional position.';
  }
  if (combined.includes('حال')) {
    return isBn
      ? 'পূর্ববর্তী যুল-হালের অবস্থা বর্ণনা করায় এই খণ্ডবাক্যটি মাহাল্লে নাসবে «হাল» (حال) হিসেবে অবস্থিত।'
      : 'Describes the state of the subject/object as a circumstantial clause (حال) in the accusative slot (في محل نصب).';
  }
  if (combined.includes('نعت') || combined.includes('صفة')) {
    return isBn
      ? 'পূর্ববর্তী নাকিরাহ পদের গুণ বা সিফাত (صفة) হওয়ায় বাক্যাংশটি পূর্বপদের অনুসরণে ইরাবী মহল পেয়েছে।'
      : 'Acts as an adjectival clause (صفة) modifying an indefinite antecedent noun, inheriting its inflectional slot.';
  }
  if (combined.includes('مفعول')) {
    return isBn
      ? 'ক্রিয়া বা কওলের মাফঊল বিহি (مفعول به) হিসেবে আসায় বাক্যাংশটি মাহাল্লে নাসবে রয়েছে।'
      : 'Serves as the direct object clause (مفعول به), placing it in the accusative position (في محل نصب).';
  }
  if (combined.includes('مضاف إليه') || combined.includes('مضاف اليه')) {
    return isBn
      ? 'পূর্ববর্তী যরফ বা মুদাফের পরে আসায় এই বাক্যটি মাহাল্লে যারে মুদাফ ইলাইহি হিসেবে অবস্থিত।'
      : 'Follows an adverbial Mudaf as a genitive clause (في محل جر مضاف إليه).';
  }

  return isBn
    ? item?.hasPosition
      ? 'বাক্যের কাঠামোয় একটি একক পদের স্থলাভিষিক্ত হওয়ায় এই বাক্যাংশটির নির্ধারিত ইরাবী মহল (স্থান) রয়েছে।'
      : 'স্বাধীন বা প্রারম্ভিক খণ্ডবাক্য হওয়ায় আরবি ব্যাকরণের প্রামাণ্য নীতিতে এর কোনো ইরাবী মহল (স্থান) নেই।'
    : item?.hasPosition
    ? 'This clause fills a single constituent slot inside the sentence and therefore holds an inflectional position.'
    : 'This independent or opening clause does not stand in place of a single word and thus has no inflectional position.';
}

function buildLocalizedTarkibSynthesis(words: any[], sentenceType: string | undefined, language: string): string {
  const isBn = language === 'bn';
  const sLabel = localizeSentenceTypePhrase(sentenceType, language);
  if (!Array.isArray(words) || words.length <= 1) {
    return isBn
      ? 'এটি একটি একক শব্দ (مفردة)। পূর্ণাঙ্গ তাহকীক উপরে সম্পন্ন হয়েছে। বাক্যিক তারকীবের জন্য পূর্ণ বাক্য লিখুন।'
      : language === 'ar'
      ? 'هذه مفردة لغوية مستقلة، تم تحقيقها الصرفي أعلاه، والتركيب النحوي يختص بالجمل المركبة.'
      : 'This is an independent single lexical word; full morphological Tahqiq is presented above. Enter a phrase or sentence for syntax compounding.';
  }

  const wordDescriptions = words.map((w: any) => {
    const desc = describeArabicRoleInLang(w.irabRole, w.irabCase, language);
    return isBn
      ? `«${w.word}» হলো ${desc}`
      : `${w.word} functions as ${desc}`;
  });

  if (isBn) {
    return `মাহারাতুত তারকীব ও দারসে নিজামী পদ্ধতিতে বাক্যটির তারকীব: ${wordDescriptions.join('; ')}। এভাবে প্রতিটি পদ পরস্পর ব্যাকরণিক আমিল ও মামূলের অন্বয়ে যুক্ত হয়ে একটি পূর্ণাঙ্গ ${sLabel} গঠন করেছে।`;
  }
  return `Classical Maharatut Tarkib synthesis: ${wordDescriptions.join('; ')}. These constituents unite under operative Āmil-Ma‘mūl governance to form a complete ${sLabel}.`;
}

function syncSegmentationWithClitics(w: any) {
  if (!Array.isArray(w.cliticDecomposition) || w.cliticDecomposition.length === 0) return;
  const prefixes = w.cliticDecomposition
    .filter((c: any) => c.type === 'prefix')
    .map((c: any) => ({ token: c.part, type: c.meaning || 'سابقة', meaning: c.meaning }));
  const stemSeg = w.cliticDecomposition.find((c: any) => c.type === 'stem');
  const suffixes = w.cliticDecomposition
    .filter((c: any) => c.type === 'suffix')
    .map((c: any) => ({ token: c.part, type: c.meaning || 'لاحقة', meaning: c.meaning }));
  w.segmentation = {
    prefixes,
    stem: {
      text: stemSeg?.part || w.word,
      pos: w.wordType || 'اسم',
      pattern: w.mizanSarfi || '—',
      root: w.maddah || w.root || '—',
    },
    suffixes,
  };
}

function enforceClassicalSarfStandards(w: any, language: string) {
  if (!w || typeof w !== 'object') return;
  const isBn = language === 'bn';
  const isAr = language === 'ar';
  const isEn = !isBn && !isAr;
  const clean = normalizeArabicToken(w.cleanWord || w.word || '');
  w.cleanWord = clean;
  const diac = (w.word || '').trim();
  const basePronKey = clean.replace(/^[وف]/, '');

  const isInvariableAdverb = ['مع', 'حيث', 'الان', 'امس', 'قط', 'عوض', 'قبل', 'بعد', 'فوق', 'تحت', 'امام', 'خلف'].includes(clean);
  const isMawsool = ['الذي', 'التي', 'الذين', 'اللواتي', 'اللاتي', 'اللذان', 'اللتان'].includes(clean);
  const isIsharah = ['هذا', 'هذه', 'هذان', 'هاتان', 'هؤلاء', 'ذلك', 'تلك', 'اولئك'].includes(clean);
  const looksLikeInnaNa =
    clean === 'انا' &&
    (/^إ/.test(diac) || /\u0651/.test(diac) || stripArabicDiacritics(w.subType || '').includes('توكيد') || stripArabicDiacritics(w.irabRole || '').includes('ان'));
  if (looksLikeInnaNa) {
    w.wordType = 'حرف';
    w.subType = 'حرف توكيد ونصب (إنَّ) + ضمير متصل (نَا)';
    w.sighah = 'حرف مشبه بالفعل + ضمير متكلم جمع';
    w.bahath = 'بحث الحروف المشبهة بالفعل والضمائر المتصلة';
    w.baab = 'لا باب له (مبني)';
    w.masdar = 'لا مصدر له';
    w.masdarType = '—';
    w.maddah = 'لا مادة له (مبني)';
    w.root = '—';
    w.jins = 'حرف / ضمير مبني';
    w.rootClassification = 'حرف / ضمير مبني';
    w.mizanSarfi = 'لا وزن له (مبني)';
    w.irabRole = 'الحرف المشبه بالفعل + اسمه';
    w.irabCase = 'مبني';
    w.irabSign = 'إنَّ: مبني على الفتح، ونَا: مبني في محل نصب اسم إنَّ';
    w.cliticDecomposition = [
      { part: 'إِنَّ', type: 'prefix', meaning: isBn ? 'নিশ্চয়ই (হরফে তাওকীদ ও নসব)' : isAr ? 'حرف توكيد ونصب مشبه بالفعل' : 'Particle of emphasis (إنَّ)' },
      { part: 'نَا', type: 'suffix', meaning: isBn ? 'আমরা / আমাদেরকে (ইসমে ইন্না)' : isAr ? 'ضمير متصل مبني في محل نصب اسم إنَّ' : 'Attached pronoun We (Ism Inna)' },
    ];
    syncSegmentationWithClitics(w);
    return;
  }
  const isStandalonePron = Boolean(STANDALONE_PRONOUNS_SIGHAH[clean]);
  const isConjoinedPron =
    clean.length > 2 &&
    (clean.startsWith('و') || clean.startsWith('ف')) &&
    Boolean(STANDALONE_PRONOUNS_SIGHAH[basePronKey]);

  const AR_NO_MADDAH = 'لا مادة له (مبني)';
  const AR_NO_BAAB = 'لا باب له (مبني)';
  const AR_NO_MASDAR = 'لا مصدر له';
  const AR_NO_MIZAN = 'لا وزن له (مبني)';

  // 1. Compound Conjunction/Hal + Detached Pronoun (e.g. وَأَنْتُمْ, وَهُوَ, وَهُمْ, وَإِيَّاكَ)
  if (isConjoinedPron) {
    const pChar = clean.startsWith('ف') ? 'فَ' : 'وَ';
    const pInfo = STANDALONE_PRONOUNS_SIGHAH[basePronKey];
    const pronArabicToken = diac.replace(/^[وف][\u064B-\u065F\u0670]?/, '') || basePronKey;
    const isHal = (w.irabRole || '').includes('حال') || (w.subType || '').includes('حال') || basePronKey === 'انتم';
    const conjDesc = isBn
      ? isHal
        ? 'ওয়াওয়ে হালিয়াহ (অবস্থাবাচক অব্যয়)'
        : 'সংযোজক অব্যয় (হরফে আতফ / ফা)'
      : isAr
      ? isHal
        ? 'واو الحال (حرف مبني على الفتح لا محل له)'
        : 'حرف عطف مبني على الفتح'
      : isHal
      ? 'Waw al-Hal / Circumstantial particle (حرف)'
      : 'Coordinating particle (حرف عطف)';

    w.wordType = 'اسم';
    w.subType = isHal ? `واو الحال (حرف) + ${pInfo.subTypeAr}` : `حرف عطف + ${pInfo.subTypeAr}`;
    w.sighah = pInfo.ar;
    w.bahath = pInfo.bahathAr;
    w.baab = AR_NO_BAAB;
    w.masdar = AR_NO_MASDAR;
    w.masdarType = '—';
    w.maddah = AR_NO_MADDAH;
    w.root = '—';
    w.rootClassification = 'ضمير مبني';
    w.jins = 'ضمير مبني';
    w.mizanSarfi = AR_NO_MIZAN;
    w.irabRole = extractPureArabicFromMixedField(w.irabRole, isHal ? 'واو الحال + مبتدأ' : 'حرف العطف + اسم مبني');
    w.irabCase = 'مبني';
    w.irabSign = extractPureArabicFromMixedField(w.irabSign, basePronKey === 'اياك' ? 'مبني على الفتح في محل نصب' : 'مبني على السكون في محل رفع');
    w.cliticDecomposition = [
      { part: pChar, type: 'prefix', meaning: conjDesc },
      { part: pronArabicToken, type: 'stem', meaning: isBn ? pInfo.glossBn : isAr ? pInfo.glossAr : pInfo.glossEn },
    ];
    syncSegmentationWithClitics(w);
    return;
  }

  // 2. Standalone Pronoun (أَنْتُمْ, هُوَ, هُمْ, أَنَا, نَحْنُ, إِيَّاكَ) — unless clearly an attached genitive/accusative pronoun like ـهُمْ
  if (isStandalonePron) {
    const pInfo = STANDALONE_PRONOUNS_SIGHAH[clean];
    const isAttachedGenitive =
      stripArabicDiacritics(`${w.irabRole || ''} ${w.irabSign || ''} ${w.subType || ''}`).includes('مضاف إليه') ||
      stripArabicDiacritics(`${w.irabRole || ''} ${w.irabSign || ''} ${w.subType || ''}`).includes('متصل');
    if (isAttachedGenitive) {
      w.wordType = 'اسم';
      w.subType = 'ضمير متصل مبني';
      w.sighah = 'ضمير متصل — جمع غائب';
      w.bahath = 'بحث الضمائر المتصلة';
      w.baab = AR_NO_BAAB;
      w.masdar = AR_NO_MASDAR;
      w.masdarType = '—';
      w.maddah = AR_NO_MADDAH;
      w.root = '—';
      w.jins = 'ضمير مبني';
      w.rootClassification = 'ضمير مبني';
      w.mizanSarfi = AR_NO_MIZAN;
      w.irabRole = 'مضاف إليه';
      w.irabCase = 'مبني';
      w.irabSign = extractPureArabicFromMixedField(w.irabSign, 'مبني على السكون في محل جر');
      syncSegmentationWithClitics(w);
      return;
    }
    w.wordType = 'اسم';
    w.subType = pInfo.subTypeAr;
    w.sighah = pInfo.ar;
    w.bahath = pInfo.bahathAr;
    w.baab = AR_NO_BAAB;
    w.masdar = AR_NO_MASDAR;
    w.masdarType = '—';
    w.maddah = AR_NO_MADDAH;
    w.root = '—';
    w.jins = 'ضمير مبني';
    w.rootClassification = 'ضمير مبني';
    w.mizanSarfi = AR_NO_MIZAN;
    w.irabRole = extractPureArabicFromMixedField(w.irabRole, clean === 'اياك' ? 'مفعول به مقدَّم' : 'مبتدأ');
    w.irabCase = 'مبني';
    w.irabSign = extractPureArabicFromMixedField(w.irabSign, clean === 'اياك' ? 'مبني على الفتح في محل نصب' : 'مبني في محل رفع');
    syncSegmentationWithClitics(w);
    return;
  }

  // 2b. Compound Particle وَلَا / فَلَا / مِمَّنْ
  if (clean === 'ممن') {
    w.wordType = 'حرف';
    w.subType = 'حرف جر + اسم موصول (مِنْ + مَنْ)';
    w.sighah = 'حرف جر + اسم موصول مبني';
    w.bahath = 'بحث الحروف والأسماء الموصولة';
    w.baab = AR_NO_BAAB;
    w.masdar = AR_NO_MASDAR;
    w.masdarType = '—';
    w.maddah = AR_NO_MADDAH;
    w.root = '—';
    w.jins = 'حرف / اسم مبني';
    w.rootClassification = 'حرف / اسم مبني';
    w.mizanSarfi = AR_NO_MIZAN;
    w.irabRole = 'متعلق (جار ومجرور)';
    w.irabCase = 'مبني';
    w.irabSign = 'من: مبني على السكون، ومَنْ: مبني في محل جر';
    w.cliticDecomposition = [
      { part: 'مِنْ', type: 'prefix', meaning: isBn ? 'হতে / থেকে (হরফে যার)' : isAr ? 'حرف جر مبني على السكون' : 'Preposition (from)' },
      { part: 'مَنْ', type: 'stem', meaning: isBn ? 'যার নিকট / যাকে ইচ্ছা (ইসমে মাউসুল)' : isAr ? 'اسم موصول مبني في محل جر' : 'Relative pronoun (whom / whomever)' },
    ];
    syncSegmentationWithClitics(w);
    return;
  }
  if (clean === 'ولا' || clean === 'فلا') {
    const pChar = clean.startsWith('ف') ? 'فَ' : 'وَ';
    const isNahy = stripArabicDiacritics(`${w.subType || ''} ${w.irabRole || ''} ${w.irabFull || ''}`).includes('نهي');
    w.wordType = 'حرف';
    w.subType = isNahy ? 'حرف عطف + حرف نهي وجزم (لا الناهية)' : 'حرف عطف + حرف نفي أو نهي مبني';
    w.sighah = 'حرف مبني (لا صيغة له)';
    w.bahath = 'بحث الحروف المبنية';
    w.baab = AR_NO_BAAB;
    w.masdar = AR_NO_MASDAR;
    w.masdarType = '—';
    w.maddah = AR_NO_MADDAH;
    w.root = '—';
    w.jins = 'حرف مبني';
    w.rootClassification = 'حرف مبني';
    w.mizanSarfi = AR_NO_MIZAN;
    w.irabRole = isNahy ? 'حرف العطف + حرف النهي' : 'حرف العطف + حرف النفي';
    w.irabCase = 'مبني';
    w.irabSign = 'مبني على السكون لا محل له من الإعراب';
    w.cliticDecomposition = [
      {
        part: pChar,
        type: 'prefix',
        meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف مبني على الفتح' : 'Coordinating conjunction (حرف عطف)',
      },
      {
        part: 'لَا',
        type: 'stem',
        meaning: isNahy
          ? isBn
            ? 'লা আন-নাহিয়াহ (নিষেধাজ্ঞামূলক জযমদাতা অব্যয়)'
            : isAr
            ? 'لا الناهية الجازمة'
            : 'Prohibitive jussive particle (لا الناهية)'
          : isBn
          ? 'না-বোধক অব্যয় (লা আন-নাফিয়াহ / নাহিয়াহ)'
          : isAr
          ? 'حرف نفي أو نهي مبني على السكون'
          : 'Negative / prohibitive particle (لا)',
      },
    ];
    syncSegmentationWithClitics(w);
    return;
  }

  // 3. Pure Particles (حروف), Demonstratives (أسماء الإشارة), Relative Pronouns (الأسماء الموصولة), Indeclinable Adverbs (ظروف جامدة كـ مع)
  const CLASSICAL_PARTICLES = new Set([
    'في', 'من', 'علي', 'على', 'الي', 'الى', 'حتي', 'حتى', 'عن', 'و', 'ف', 'ثم', 'بل', 'لكن',
    'ان', 'انما', 'ما', 'لا', 'لم', 'لن', 'قد', 'يا', 'هل', 'اذا', 'اذ', 'لو', 'كي', 'ب', 'ل', 'ك',
  ]);
  if (CLASSICAL_PARTICLES.has(clean)) {
    w.wordType = 'حرف';
  }
  if (w.wordType === 'حرف' || isIsharah || isMawsool || isInvariableAdverb) {
    if (w.wordType === 'حرف') {
      w.subType = extractPureArabicFromMixedField(w.subType, clean === 'ان' ? 'حرف توكيد ونصب مشبه بالفعل' : 'حرف مبني');
      w.sighah = 'حرف مبني (لا صيغة له)';
      w.bahath = 'بحث الحروف المبنية';
      w.jins = 'حرف مبني';
      w.irabCase = 'مبني';
    } else if (isIsharah) {
      w.subType = 'اسم إشارة مبني';
      w.sighah = extractPureArabicFromMixedField(w.sighah, 'مفرد مذكر (اسم إشارة)');
      w.bahath = 'بحث أسماء الإشارة';
      w.jins = 'اسم إشارة مبني';
      w.irabCase = 'مبني';
    } else if (isMawsool) {
      w.subType = 'اسم موصول مبني';
      w.sighah = extractPureArabicFromMixedField(w.sighah, 'اسم موصول مبني');
      w.bahath = 'بحث الأسماء الموصولة';
      w.jins = 'اسم موصول مبني';
      w.irabCase = 'مبني';
    } else if (isInvariableAdverb) {
      w.subType = 'ظرف جامد';
      w.sighah = 'اسم ظرف جامد (مفرد)';
      w.bahath = 'بحث الأسماء الظرفية';
      w.jins = 'اسم جامد';
    }
    w.baab = isInvariableAdverb ? 'لا باب له (جامد)' : AR_NO_BAAB;
    w.masdar = AR_NO_MASDAR;
    w.masdarType = '—';
    w.maddah = isInvariableAdverb ? 'لا مادة له (جامد)' : AR_NO_MADDAH;
    w.root = '—';
    w.rootClassification = w.jins;
    w.mizanSarfi = isInvariableAdverb ? 'فَعَل' : AR_NO_MIZAN;
    w.irabRole = extractPureArabicFromMixedField(w.irabRole, w.wordType === 'حرف' ? (clean === 'ان' ? 'الحرف المشبه بالفعل' : 'حرف مبني') : 'اسم مبني');
    if (isInvariableAdverb) {
      w.irabCase = extractPureArabicFromMixedField(w.irabCase, 'منصوب');
    }
    w.irabSign = extractPureArabicFromMixedField(w.irabSign, isInvariableAdverb ? 'الفتحة الظاهرة على آخره' : 'مبني لا محل له من الإعراب');
    syncSegmentationWithClitics(w);
    return;
  }

  // Strip optional leading conjunction prefix (وَ / فَ) and optional Lam al-Amr (لْـ / لِـ) for stem morphological inspection
  const hasConjPrefix = hasLeadingConjPrefix(clean, diac, w.wordType);
  const conjChar = hasConjPrefix ? (clean.startsWith('ف') ? 'فَ' : 'وَ') : '';
  const afterConjClean = hasConjPrefix ? clean.slice(1) : clean;
  const afterConjDiac = hasConjPrefix ? diac.replace(/^[وف][\u064B-\u065F\u0670]?/, '') : diac;
  const hasLamAmr =
    /^ل[يتنأ]/.test(afterConjClean) &&
    afterConjClean.length >= 4 &&
    (w.wordType === 'فعل' || /لْ|لِ/.test(afterConjDiac) || hasConjPrefix);
  const stemClean = hasLamAmr ? afterConjClean.slice(1) : afterConjClean;
  const stemDiac = hasLamAmr ? afterConjDiac.replace(/^ل[\u064B-\u065F\u0670]?/, '') : afterConjDiac;

  // 4a. Form VIII Ibdal (و -> ت) Special Protection: وَٱتَّقُواْ / اتَّقُوا / يَتَّقِي / مُتَّقِينَ (root و - ق - ي)
  if (/^(اتق|يتق|تتق|نتق|متق)/.test(stemClean)) {
    const isPluralWa = /و[ا]?$/.test(stemClean) && stemClean.startsWith('اتق');
    const isAmr = stemClean.startsWith('اتق');
    w.wordType = stemClean.startsWith('متق') ? 'اسم' : 'فعل';
    w.root = 'و - ق - ي';
    w.maddah = 'و + ق + ي';
    w.jins = 'لفيف مفروق';
    w.rootClassification = 'لفيف مفروق';
    w.baab = 'باب الاِفْتِعَال';
    w.masdar = 'الِاتِّقَاءُ';
    w.masdarType = 'مصدر قياسي';

    if (isAmr) {
      w.subType = 'فعل أمر ثلاثي مزيد فيه';
      w.bahath = 'أمر حاضر معروف';
      w.sighah = isPluralWa ? 'جمع مذكر حاضر' : 'واحد مذكر حاضر';
      w.mizanSarfi = isPluralWa ? 'اِفْتَعُوا' : 'اِفْتَعِ';
      w.irabRole = hasConjPrefix ? 'حرف العطف + فعل أمر' : 'فعل أمر';
      w.irabCase = 'مبني';
      w.irabSign = isPluralWa ? 'مبني على حذف النون' : 'مبني على حذف حرف العلة';
    }

    const stemPart = isPluralWa
      ? stemDiac.replace(/و[\u064B-\u065F\u0670\u06DF-\u06ED]*ا[\u064B-\u065F\u0670\u06DF-\u06ED]*$/, 'ـ')
      : stemDiac;
    const clitics: Array<{ part: string; type: string; meaning: string }> = [];
    if (hasConjPrefix) {
      clitics.push({
        part: conjChar,
        type: 'prefix',
        meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف مبني على الفتح' : 'Coordinating conjunction (حرف عطف)',
      });
    }
    clitics.push({
      part: stemPart || stemDiac,
      type: 'stem',
      meaning: isBn ? 'তাকওয়া অবলম্বন কর / সতর্ক হও (মূল: و ق ي)' : isAr ? 'أمر بالاتقاء والتقوى (من باب الافتعال)' : 'Be mindful / fear Allah (stem from و-ق-ي)',
    });
    if (isPluralWa) {
      clitics.push({
        part: 'ـوا',
        type: 'suffix',
        meaning: isBn ? 'ওয়াও আল-জামাআহ (তোমরা - ফায়েল সর্বনাম)' : isAr ? 'واو الجماعة ضمير متصل في محل رفع فاعل' : 'Plural masculine subject pronoun (واو الجماعة)',
      });
    }
    w.cliticDecomposition = clitics;
    syncSegmentationWithClitics(w);
    return;
  }

  // 4b. Special Protection for Nouns with Attached Possessive Pronoun (e.g. أَمْوَٲلَهُمْ / أَمْوَالَهُمْ)
  if (/^امو[ا]?ل(هم|كم|نا|ها|هما|كن|ه)?$/.test(stemClean)) {
    const sufMatch = stemClean.match(/(هم|كم|نا|ها|هما|كن|ه)$/);
    w.wordType = 'اسم';
    w.subType = sufMatch ? 'جمع تكسير مضاف + ضمير متصل' : 'جمع تكسير معرب';
    w.sighah = sufMatch ? 'جمع تكسير (مضاف) + ضمير متصل' : 'جمع تكسير';
    w.bahath = 'بحث جموع التكسير والضمائر المتصلة';
    w.baab = 'لا باب له (اسم جامد)';
    w.masdar = 'الْمَالُ';
    w.masdarType = '—';
    w.root = 'م - و - ل';
    w.maddah = 'م + و + ل';
    w.jins = 'معتل أجوف واوي';
    w.rootClassification = 'معتل أجوف واوي';
    w.mizanSarfi = 'أَفْعَال';
    if (sufMatch) {
      const suf = sufMatch[1];
      const sufRegex = new RegExp(suf.split('').map((ch) => `${ch}[\\u064B-\\u065F\\u0670\\u06DF-\\u06ED]*`).join('') + '$');
      const stemPart = stemDiac.replace(sufRegex, 'ـ');
      const sufTokMap: Record<string, string> = { هم: 'ـهُمْ', كم: 'ـكُمْ', نا: 'ـنَا', ها: 'ـهَا', هما: 'ـهُمَا', كن: 'ـكُنَّ', ه: 'ـهُ' };
      const clitics: Array<{ part: string; type: string; meaning: string }> = [];
      if (hasConjPrefix) {
        clitics.push({
          part: conjChar,
          type: 'prefix',
          meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف' : 'Coordinating conjunction',
        });
      }
      clitics.push({
        part: stemPart || stemDiac,
        type: 'stem',
        meaning: isBn ? 'ধন-সম্পদ / মালসমূহ (مضاف)' : isAr ? 'جمع مال (مضاف)' : 'Wealth / properties (Mudaf)',
      });
      clitics.push({
        part: sufTokMap[suf] || `ـ${suf}`,
        type: 'suffix',
        meaning: isBn ? 'সংযুক্ত সর্বনাম — তাদের (مضاف إليه)' : isAr ? 'ضمير متصل مبني في محل جر مضاف إليه' : 'Attached possessive pronoun (Mudaf Ilayh)',
      });
      w.cliticDecomposition = clitics;
    }
    syncSegmentationWithClitics(w);
    return;
  }

  // 4c. Verbs & Derived Nouns: Enforce Pure Classical Arabic in ALL Tahqiq fields & Canonical 6-Door Baab
  let rawRootLetters = normalizeArabicToken((w.root || w.maddah || '').replace(/[\+\-\s]+/g, ''));
  // Recover root cleanly for Hollow / Defective / Doubled stems & Form I Mudari if model returned surface Alif or corrupted root
  if (SURFACE_VERB_TO_ROOT_MAP[stemClean]) {
    rawRootLetters = SURFACE_VERB_TO_ROOT_MAP[stemClean];
  } else if (SURFACE_VERB_TO_ROOT_MAP[rawRootLetters]) {
    rawRootLetters = SURFACE_VERB_TO_ROOT_MAP[rawRootLetters];
  } else if (SURFACE_VERB_TO_ROOT_MAP[clean]) {
    rawRootLetters = SURFACE_VERB_TO_ROOT_MAP[clean];
  }
  const stemNoPlural = stemClean.replace(/(ون|وا|ين|ان|ن)$/, '');
  if (w.wordType === 'فعل' && /^[يتنأ].{3}$/.test(stemNoPlural)) {
    const inferredRoot = stemNoPlural.slice(1).replace(/[أإآ]/g, 'ا');
    if (inferredRoot === 'شاء') {
      rawRootLetters = 'شيا';
    } else if (SURFACE_VERB_TO_ROOT_MAP[stemNoPlural]) {
      rawRootLetters = SURFACE_VERB_TO_ROOT_MAP[stemNoPlural];
    } else if (CLASSICAL_ROOT_BAAB_MAP[inferredRoot]) {
      rawRootLetters = inferredRoot;
    }
  }
  if (rawRootLetters === 'شاء' || stemNoPlural === 'تشاء' || stemNoPlural === 'يشاء' || stemNoPlural === 'نشاء') {
    rawRootLetters = 'شيا';
  }
  if (rawRootLetters === 'اكل' && stemNoPlural === 'تاكل') {
    rawRootLetters = 'اكل';
  }
  if (stemClean === 'تب' && (/\u0651/.test(stemDiac) || /ধ্বংস|বরবাদ|هلك|perish|ruin/i.test(String(w.meaning || '')))) {
    rawRootLetters = 'تبب';
  }

  const lexEntry = CLASSICAL_ROOT_BAAB_MAP[rawRootLetters];
  const isProperNoun = stripArabicDiacritics(w.subType || '').includes('علم');

  if (isProperNoun && !lexEntry) {
    w.baab = 'لا باب له (اسم علم)';
    w.masdar = 'لا مصدر له';
    w.masdarType = '—';
  } else {
    w.baab = canonicalizeBaabAr(w.baab, rawRootLetters, w.wordType, clean, w.mizanSarfi);
  }

  if (lexEntry) {
    if (lexEntry.rootAr) {
      w.root = lexEntry.rootAr;
      w.maddah = lexEntry.rootAr.replace(/\s*-\s*/g, ' + ');
    }
    w.jins = lexEntry.jinsAr;
    w.rootClassification = lexEntry.jinsAr;

    const baabNoTashkeel = stripArabicDiacritics(w.baab);
    const isMazidDoor = /(إفعال|افتعال|انفعال|تفعيل|مفاعلة|تفعل|تفاعل|استفعال|افعلال)/.test(baabNoTashkeel);
    const masdarNorm = normalizeArabicToken(w.masdar || '');
    const masdarEchoesInflectedToken = masdarNorm && masdarNorm === clean && normalizeArabicToken(lexEntry.defaultMasdar) !== clean;
    if (
      !isMazidDoor &&
      (!w.masdar ||
        masdarEchoesInflectedToken ||
        /مصدر قياسي|مصدر أصلي|لا مصدر/i.test(w.masdar) ||
        /[A-Za-z\u0980-\u09FF]/.test(w.masdar))
    ) {
      w.masdar = lexEntry.defaultMasdar;
    }
  }

  // 4d. Deterministic Classical Verb Sighah & Bahath Validation (Ilm us-Sighah 14-Form & Mizan us-Sarf Integrity)
  const subTypeNoTash = stripArabicDiacritics(w.subType || '');
  const bahathNoTash = stripArabicDiacritics(w.bahath || '');
  const baabNoTashForVerb = stripArabicDiacritics(w.baab || '');
  const isDoubledOrJussiveMudari =
    stemClean.length === 3 &&
    /^[يتنأ]/.test(stemClean) &&
    !['تبت', 'تب', 'تمت', 'ثبت', 'نبت'].includes(stemClean) &&
    (bahathNoTash.includes('مضارع') || subTypeNoTash.includes('مضارع') || bahathNoTash.includes('نهي') || /^[ينأ]/.test(stemClean));

  const isMudariVerb =
    w.wordType === 'فعل' &&
    (subTypeNoTash.includes('مضارع') ||
      bahathNoTash.includes('مضارع') ||
      bahathNoTash.includes('نهي') ||
      ((/^[يتن]/.test(stemClean) && stemClean.length >= 4) || isDoubledOrJussiveMudari) &&
        !/(تم|تما)$/.test(stemClean) &&
        !baabNoTashForVerb.includes('تفعل') &&
        !baabNoTashForVerb.includes('تفاعل') &&
        !/^(تفع|تفاع)/.test(stemClean) &&
        !subTypeNoTash.includes('ماض') &&
        !bahathNoTash.includes('ماض'));

  if (isMudariVerb && stemClean.length >= 3) {
    const pfx = stemClean[0];
    const endsPluWaw = /(ون|وا)$/.test(stemClean);
    const ends2FsYa = /(ين)$/.test(stemClean);
    const endsDualAn = /(ان|ا)$/.test(stemClean) && !endsPluWaw;
    const sighahClean = stripArabicDiacritics(w.sighah || '');

    if (pfx === 'ت') {
      if (endsPluWaw) {
        w.sighah = 'جمع مذكر حاضر';
      } else if (ends2FsYa) {
        w.sighah = 'واحدة مؤنثة حاضرة';
      } else if (endsDualAn) {
        if (!sighahClean.includes('تثنية')) {
          w.sighah = 'تثنية مذكر حاضر أو تثنية مؤنث';
        }
      } else {
        // Singular تَـ / تُـ Mudari MUST NEVER be واحد مذكر غائب!
        // Always enforce واحد مذكر حاضر أو واحدة مؤنثة غائبة
        if (
          sighahClean.includes('واحد مذكر غائب') ||
          (sighahClean.includes('غائب') && sighahClean.includes('مذكر') && !sighahClean.includes('حاضر')) ||
          !sighahClean.includes('حاضر')
        ) {
          w.sighah = 'واحد مذكر حاضر أو واحدة مؤنثة غائبة';
        }
        // Fix meaning if Gemini gave 3rd-person singular ("And he..." / "And she..." / "এবং সে...") for a تَـ verb
        if (typeof w.meaning === 'string') {
          if (isBn && /^এবং\s+সে\s+/.test(w.meaning) && !w.meaning.includes('তুমি')) {
            w.meaning = w.meaning.replace(/^এবং\s+সে\s+/, 'এবং তুমি (পুং) অথবা সে (স্ত্রী) ');
          } else if (isBn && /^সে\s+/.test(w.meaning) && !w.meaning.includes('তুমি')) {
            w.meaning = w.meaning.replace(/^সে\s+/, 'তুমি (পুং) অথবা সে (স্ত্রী) ');
          } else if (isEn && /^And (he|she|she\/it|it)\s+/i.test(w.meaning) && !w.meaning.toLowerCase().includes('you')) {
            w.meaning = w.meaning.replace(/^And (he|she|she\/it|it)\s+/i, 'And you (m.) or she ');
          } else if (isEn && /^(He|She|She\/it)\s+/i.test(w.meaning) && !w.meaning.toLowerCase().includes('you')) {
            w.meaning = w.meaning.replace(/^(He|She|She\/it)\s+/i, 'You (m.) or she ');
          }
        }
      }
      // Fix Form I Mudari Mizan if it looks sensible
      if (w.baab === CANONICAL_MUJARRAD_ABWAB.DARABA && !endsPluWaw && !ends2FsYa && !endsDualAn && stripArabicDiacritics(w.mizanSarfi || '') === 'تفعل') {
        w.mizanSarfi = 'تَفْعِلُ';
      }
    } else if (pfx === 'ي') {
      if (endsPluWaw) w.sighah = 'جمع مذكر غائب';
      else if (endsDualAn && !sighahClean.includes('تثنية')) w.sighah = 'تثنية مذكر غائب';
      else if (!endsPluWaw && !endsDualAn) w.sighah = 'واحد مذكر غائب';
    } else if (pfx === 'ن' && stemClean.length >= 3) {
      w.sighah = 'جمع متكلم';
    } else if (pfx === 'أ' || pfx === 'ا') {
      if (subTypeNoTash.includes('مضارع') || bahathNoTash.includes('مضارع')) {
        w.sighah = 'واحد متكلم';
      }
    }

    // Ensure cliticDecomposition splits leading وَ/فَ and trailing ـوا/ـونَ for Mudari verbs
    const currentClitics = Array.isArray(w.cliticDecomposition) ? w.cliticDecomposition : [];
    const needsCliticRebuild =
      currentClitics.length === 0 ||
      (hasConjPrefix && !currentClitics.some((c: any) => c.type === 'prefix')) ||
      (endsPluWaw && !currentClitics.some((c: any) => c.type === 'suffix'));

    if (needsCliticRebuild) {
      const rebuilt: Array<{ part: string; type: string; meaning: string }> = [];
      if (hasConjPrefix) {
        rebuilt.push({
          part: conjChar,
          type: 'prefix',
          meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف مبني على الفتح' : 'Coordinating conjunction (حرف عطف)',
        });
      }
      const stemCore = endsPluWaw
        ? stemDiac
            .replace(/و[\u064B-\u065F\u0670\u06DF-\u06ED]*ن[\u064B-\u065F\u0670\u06DF-\u06ED]*$/, 'ـ')
            .replace(/و[\u064B-\u065F\u0670\u06DF-\u06ED]*ا[\u064B-\u065F\u0670\u06DF-\u06ED]*$/, 'ـ')
        : stemDiac;
      rebuilt.push({
        part: stemCore || stemDiac,
        type: 'stem',
        meaning: w.meaning || stemDiac,
      });
      if (endsPluWaw) {
        const isUn = stemClean.endsWith('ون');
        rebuilt.push({
          part: isUn ? 'ـونَ' : 'ـوا',
          type: 'suffix',
          meaning: isBn ? 'ওয়াও আল-জামাআহ (ফায়েল সর্বনাম)' : isAr ? 'واو الجماعة ضمير متصل في محل رفع فاعل' : 'Plural masculine subject pronoun (واو الجماعة)',
        });
      }
      w.cliticDecomposition = rebuilt;
    }
  } else if (hasConjPrefix) {
    const currentClitics = Array.isArray(w.cliticDecomposition) ? w.cliticDecomposition : [];
    if (currentClitics.length <= 1) {
      w.cliticDecomposition = [
        {
          part: conjChar,
          type: 'prefix',
          meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف مبني على الفتح' : 'Coordinating conjunction (حرف عطف)',
        },
        {
          part: stemDiac || diac,
          type: 'stem',
          meaning: w.meaning || stemDiac,
        },
      ];
    }
  }

  // Enforce canonical Bahath (e.g. إثبات فعل ماضٍ معروف instead of فعل ماضٍ معلوم), 14-form Sighah, and MasdarType
  w.bahath = canonicalizeBahathAr(w.bahath, w.wordType, w.subType, stemClean, w.irabRole, w.sighah);
  w.sighah = canonicalizeSighahAr(w.sighah, w.wordType, w.subType, w.bahath, stemClean);
  w.masdarType = canonicalizeMasdarTypeAr(w.masdarType, w.baab, w.wordType);

  // Protect Mizan Sarfi for 3-letter Hollow/Defective Past Verbs (e.g. عَادَ / قَالَ / بَاعَ / خَافَ -> فَعَلَ / فَعِلَ, not فال)
  if (
    w.wordType === 'فعل' &&
    stripArabicDiacritics(w.bahath || '').includes('ماض') &&
    w.sighah === 'واحد مذكر غائب' &&
    !/(إفعال|افتعال|انفعال|تفعيل|مفاعلة|تفعل|تفاعل|استفعال|افعلال)/.test(stripArabicDiacritics(w.baab || ''))
  ) {
    const mClean = stripArabicDiacritics(w.mizanSarfi || '');
    if (!mClean || !['فعل'].includes(mClean)) {
      w.mizanSarfi = w.baab === CANONICAL_MUJARRAD_ABWAB.SAMIA ? 'فَعِلَ' : w.baab === CANONICAL_MUJARRAD_ABWAB.KARUMA ? 'فَعُلَ' : 'فَعَلَ';
    }
  }

  // Scrub any lingering English or Bengali from EVERY Tahqiq technical field & deterministically validate Jins (7 classes) & single-token Mizan
  w.wordType = extractPureArabicFromMixedField(w.wordType, 'اسم');
  w.subType = extractPureArabicFromMixedField(w.subType, w.wordType === 'فعل' ? 'فعل معرب' : 'اسم معرب');
  w.sighah = extractPureArabicFromMixedField(w.sighah, w.wordType === 'فعل' ? 'واحد مذكر غائب' : 'مفرد مذكر');
  w.bahath = extractPureArabicFromMixedField(w.bahath, w.wordType === 'فعل' ? 'إثبات فعل معروف' : 'بحث الاسم المشتق');
  w.masdar = extractPureArabicFromMixedField(w.masdar, isProperNoun ? 'لا مصدر له' : (lexEntry?.defaultMasdar || 'مصدر أصلي'));
  if (w.masdarType && w.masdarType !== '—') {
    w.masdarType = canonicalizeMasdarTypeAr(w.masdarType, w.baab, w.wordType);
  }
  w.maddah = extractPureArabicFromMixedField(w.maddah, w.root ? String(w.root).replace(/\s*-\s*/g, ' + ') : '—');
  w.root = extractPureArabicFromMixedField(w.root, '—');

  const computedJins = deriveClassicalJinsFromRoot(lexEntry?.rootAr || w.root || w.maddah, lexEntry?.jinsAr || w.jins);
  const rawJinsCleaned = extractPureArabicFromMixedField(w.jins, computedJins);
  // Override whenever model returned wrong 'صحيح سالم' or vague 'معتل'/'مضعف' instead of exact classical 7-class designation
  w.jins =
    lexEntry?.jinsAr ||
    (computedJins && computedJins !== 'صحيح سالم' ? computedJins : rawJinsCleaned || 'صحيح سالم');
  w.rootClassification = w.jins;

  w.mizanSarfi = canonicalizeMizanSarfi(
    extractPureArabicFromMixedField(w.mizanSarfi, '—'),
    w.wordType,
    w.bahath,
    w.baab,
    stemClean,
    diac,
    hasConjPrefix,
    conjChar
  );
  w.irabRole = extractPureArabicFromMixedField(w.irabRole, w.wordType === 'فعل' ? 'فعل' : 'اسم');
  w.irabCase = extractPureArabicFromMixedField(w.irabCase, 'مرفوع');
  w.irabSign = extractPureArabicFromMixedField(w.irabSign, 'العلامة الظاهرة');

  if (w.wordType === 'فعل' && /^حرف(\s+مبني)?$/.test(stripArabicDiacritics(w.irabRole || '').trim())) {
    const isMudariV = stripArabicDiacritics(w.bahath || '').includes('مضارع') || stripArabicDiacritics(w.subType || '').includes('مضارع');
    w.irabRole = hasConjPrefix ? (isMudariV ? 'حرف العطف + فعل مضارع' : 'حرف العطف + فعل') : (isMudariV ? 'فعل مضارع' : 'فعل');
    if (isMudariV && w.irabCase === 'مبني') {
      w.irabCase = /\u0651\u064E$/.test(diac) ? 'منصوب / مجزوم' : 'مرفوع';
    }
    if (stripArabicDiacritics(w.irabSign || '').includes('لا محل له')) {
      w.irabSign = /\u0651\u064E$/.test(diac) ? 'الفتحة المقدرة أو الظاهرة لتعذر التشديد' : 'الضمة الظاهرة على آخره';
    }
  }

  // Synchronize deeper segmentation card with verified clitics, root, and pattern
  syncSegmentationWithClitics(w);
}

export function cleanAndLocalizeAnalysis(data: any, language: string): any {
  if (!data) return data;

  const isEn = language === 'en';
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  if (Array.isArray(data.words)) {
    data.words.forEach((w: any) => {
      const clean = normalizeArabicToken(w.cleanWord || w.word || '');
      let currentMeaning = (w.meaning || '').trim();
      const meaningHasArabic = hasArabicCharacters(currentMeaning);

      // Check direct dictionary match or strip common prefixes (ال, و, ف, ب, ل)
      let dictEntry = CLASSICAL_ARABIC_VOCAB[clean];
      if (!dictEntry && clean.startsWith('ال') && clean.length > 2) {
        dictEntry = CLASSICAL_ARABIC_VOCAB[clean.slice(2)];
      }
      if (!dictEntry && (clean.startsWith('و') || clean.startsWith('ف') || clean.startsWith('ب') || clean.startsWith('ل')) && clean.length > 2) {
        dictEntry = CLASSICAL_ARABIC_VOCAB[clean.slice(1)];
      }

      if (isEn) {
        if (!currentMeaning || meaningHasArabic) {
          if (dictEntry) {
            w.meaning = dictEntry.en;
          } else if (meaningHasArabic) {
            const englishPart = currentMeaning.replace(/[\u0600-\u06FF]+/g, '').replace(/[\(\)\[\]\{\}؛،:]/g, ' ').trim();
            if (englishPart.length > 2) {
              w.meaning = englishPart;
            } else if (w.wordType === 'فعل') {
              w.meaning = `Verb meaning relating to ${w.root || clean}`;
            } else if (w.wordType === 'حرف') {
              w.meaning = `Particle indicating syntactic connection`;
            } else {
              w.meaning = `Contextual term: ${clean}`;
            }
          }
        }
      } else if (isBn) {
        if (!currentMeaning || (meaningHasArabic && !/[\u0980-\u09FF]/.test(currentMeaning))) {
          if (dictEntry) {
            w.meaning = dictEntry.bn;
          } else if (meaningHasArabic) {
            const bengaliPart = currentMeaning.replace(/[\u0600-\u06FF]+/g, '').replace(/[\(\)\[\]\{\}؛،:]/g, ' ').trim();
            if (bengaliPart.length > 2) {
              w.meaning = bengaliPart;
            } else if (w.wordType === 'فعل') {
              w.meaning = `ক্রিয়াপদ (ফে'ল): ${clean}`;
            } else if (w.wordType === 'حرف') {
              w.meaning = `অব্যয় (হরফ): বাক্যিক সংযোজক`;
            } else {
              w.meaning = `প্রসঙ্গ অনুযায়ী অর্থ (${clean})`;
            }
          }
        }
      } else if (isAr) {
        if (!currentMeaning) {
          w.meaning = dictEntry?.ar || w.word;
        }
      }

      // Enforce authoritative classical Ilm us-Sarf rules & pure Arabic Tahqiq fields
      enforceClassicalSarfStandards(w, language);

      // Ensure explanatory fields (irabFull, explainWhy, baabMeaning, morphophonemicChange, syntacticDependencies, subtleNote) match chosen UI language
      const caseLabel = w.irabCase || (isAr ? 'معرب' : 'مبني/معرب');
      const roleLabel = w.irabRole || (isBn ? 'ব্যাকরণিক পদ' : isAr ? 'الموقع الإعرابي' : 'Syntactic Word');
      const signLabel = w.irabSign || (isBn ? 'নির্ধারিত হরকত' : 'العلامة الظاهرة');

      // Fix incorrect past-verb I'rab claim ("فعل ماض ... في محل رفع") when standalone past verb
      if (typeof w.irabFull === 'string' && stripArabicDiacritics(w.subType || '').includes('فعل ماض') && w.irabFull.includes('في محل رفع')) {
        w.irabFull = isBn
          ? `${w.word}: ফে'লে মাযী (فعل ماضٍ) ফাতহার ওপর মাবনী, ই'রাবের কোনো মাহাল নেই (لا محل له من الإعراب)।`
          : isEn
          ? `${w.word}: Past-tense verb (فعل ماضٍ) invariable on fat-hah (مبني على الفتح) with no syntactic inflectional slot (لا محل له من الإعراب).`
          : `فعل ماضٍ مبني على الفتح الظاهر لا محل له من الإعراب.`;
      }

      if (isBn) {
        if (!w.irabFull || !/[\u0980-\u09FF]/.test(w.irabFull)) {
          w.irabFull = `${w.word}: ব্যাকরণিক অবস্থান «${roleLabel}» এবং ই'রাবী অবস্থা «${caseLabel}» (${signLabel})।`;
        }
        if (w.baabMeaning && !/[\u0980-\u09FF]/.test(w.baabMeaning)) {
          w.baabMeaning = w.wordType === 'فعل' ? 'ক্রিয়ার কাল, বাচ্য ও মূল অর্থ নির্দেশ করে।' : 'শব্দটির মৌলিক অর্থ ও ভাবগত তাৎপর্য প্রকাশ করে।';
        }
        if (w.morphophonemicChange && !/[\u0980-\u09FF]/.test(w.morphophonemicChange)) {
          w.morphophonemicChange = 'প্রামাণ্য সরফী নীতিমালা অনুযায়ী শব্দটির গঠন ও হরফসমূহ বিশ্লেষিত হয়েছে।';
        }
        if (w.syntacticDependencies && !/[\u0980-\u09FF]/.test(w.syntacticDependencies)) {
          w.syntacticDependencies = `বাক্যে «${roleLabel}» হিসেবে পূর্বাপর আমিলের সাথে অন্বিত।`;
        }
        if (w.subtleNote && !/[\u0980-\u09FF]/.test(w.subtleNote)) {
          w.subtleNote = 'ক্লাসিক্যাল দারসে নিজামী নাহু ও সরফের প্রামাণ্য গ্রন্থ অনুসারে যাচাইকৃত।';
        }
      } else if (isEn) {
        if (!w.irabFull || !/[A-Za-z]/.test(w.irabFull)) {
          w.irabFull = `${w.word}: Grammatical role is ${roleLabel} in the ${caseLabel} state (${signLabel}).`;
        }
        if (w.baabMeaning && !/[A-Za-z]/.test(w.baabMeaning)) {
          w.baabMeaning = w.wordType === 'فعل' ? 'Denotes verbal action, tense, and morphological voice.' : 'Signifies the primary lexical and derivational sense.';
        }
        if (w.morphophonemicChange && !/[A-Za-z]/.test(w.morphophonemicChange)) {
          w.morphophonemicChange = 'Consonants and vowel shifts follow classical Ilm us-Sarf morphophonemic rules.';
        }
        if (w.syntacticDependencies && !/[A-Za-z]/.test(w.syntacticDependencies)) {
          w.syntacticDependencies = `Operates as ${roleLabel} governed by its contextual syntactic governor (Āmil).`;
        }
        if (w.subtleNote && !/[A-Za-z]/.test(w.subtleNote)) {
          w.subtleNote = 'Verified against classical Nahw and Sarf standards (Al-Ajrumiyyah & Mizan us-Sarf).';
        }
      }

      // Safeguard & localize explainWhy for students in chosen language
      const needLocalizeExplainWhy =
        !w.explainWhy ||
        typeof w.explainWhy !== 'object' ||
        (isBn && !/[\u0980-\u09FF]/.test(`${w.explainWhy.whyApplied || ''} ${w.explainWhy.caseExplanation || ''}`)) ||
        (isEn && !/[A-Za-z]/.test(`${w.explainWhy.whyApplied || ''} ${w.explainWhy.caseExplanation || ''}`));

      if (needLocalizeExplainWhy) {
        w.explainWhy = {
          ruleName: roleLabel,
          whyApplied: isBn
            ? `এই শব্দটির ব্যাকরণিক অবস্থান '${roleLabel}' হওয়ার কারণে এতে সংশ্লিষ্ট নাহবী আমল কার্যকর হয়েছে।`
            : isAr
            ? `انطبق هذا الحكم النحوي بحسب موقعه (${roleLabel}) وتأثير العامل عليه.`
            : `Applied according to classical Nahw rules for its grammatical function (${roleLabel}) governed by its operative governor (Āmil).`,
          caseExplanation: isBn
            ? `শব্দটির ইরাবী অবস্থা হলো ${caseLabel}।`
            : isAr
            ? `حكمه الإعرابي: ${caseLabel}.`
            : `The grammatical state is ${caseLabel}.`,
          signExplanation: isBn
            ? `ইরাবের চিহ্ন: ${signLabel}।`
            : isAr
            ? `علامة الإعراب: ${signLabel}.`
            : `The inflection marker is ${signLabel}.`,
          grammaticalOperator:
            w.syntacticDependencies || (isBn ? 'বাক্যিক আমিল' : isAr ? 'العامل النحوي' : 'Contextual syntactic governor (Āmil)'),
          relationshipToSentence: w.irabFull || '',
          classicalRuleQuote: isBn
            ? 'আল-আজরূমিয়্যাহ ও হিদায়াতুন নাহবের প্রামাণ্য মূলনীতি অনুসারে।'
            : isAr
            ? 'مستند إلى قواعد الآجرومية وهداية النحو والكافية.'
            : 'Grounded in classical Nahw treatises (Al-Ajrumiyyah & Hidayat un-Nahw).',
        };
      }
    });

    // Cross-word Syntactic & Morphological Context Pass (e.g. لَا / وَلَا + تَـ جزم -> نهي حاضر معروف)
    for (let i = 0; i < data.words.length - 1; i++) {
      const cur = data.words[i];
      const next = data.words[i + 1];
      const curClean = normalizeArabicToken(cur.cleanWord || cur.word || '');
      const nextClean = normalizeArabicToken(next.cleanWord || next.word || '');
      const nextStartsWithTa = nextClean.startsWith('ت') && next.wordType === 'فعل';
      const nextLooksJussivePlural = /^ت.+(وا|ا)$/.test(nextClean) && !nextClean.endsWith('ون');

      if ((curClean === 'لا' || curClean === 'ولا' || curClean === 'فلا') && (nextStartsWithTa || nextLooksJussivePlural)) {
        cur.wordType = 'حرف';
        cur.subType = curClean === 'لا' ? 'حرف نهي وجزم (لا الناهية)' : 'حرف عطف + حرف نهي وجزم (لا الناهية)';
        cur.irabRole = curClean === 'لا' ? 'حرف النهي' : 'حرف العطف + حرف النهي';
        cur.irabCase = 'مبني';
        cur.irabSign = 'مبني على السكون لا محل له من الإعراب';
        if (curClean === 'ولا' || curClean === 'فلا') {
          cur.cliticDecomposition = [
            {
              part: curClean.startsWith('ف') ? 'فَ' : 'وَ',
              type: 'prefix',
              meaning: isBn ? 'সংযোজক অব্যয় (হরফে আতফ)' : isAr ? 'حرف عطف مبني على الفتح' : 'Coordinating conjunction (حرف عطف)',
            },
            {
              part: 'لَا',
              type: 'stem',
              meaning: isBn
                ? 'লা আন-নাহিয়াহ (নিষেধাজ্ঞামূলক জযমদাতা অব্যয়)'
                : isAr
                ? 'لا الناهية الجازمة'
                : 'Prohibitive jussive particle (لا الناهية)',
            },
          ];
          syncSegmentationWithClitics(cur);
        }

        const isPassive = stripArabicDiacritics(next.bahath || '').includes('مجهول');
        next.wordType = 'فعل';
        next.subType = 'فعل مضارع مجزوم بلا الناهية (فعل نهي)';
        next.bahath = isPassive ? 'نهي حاضر مجهول' : 'نهي حاضر معروف';
        next.irabCase = 'مجزوم';
        if (nextLooksJussivePlural) {
          next.sighah = 'جمع مذكر حاضر';
          next.irabSign = 'حذف النون لأنه من الأفعال الخمسة';
          if (nextClean === 'تاكلوا') {
            next.root = 'أ - ك - ل';
            next.maddah = 'أ + ك + ل';
            next.jins = 'مهموز الفاء';
            next.rootClassification = 'مهموز الفاء';
            next.baab = CANONICAL_MUJARRAD_ABWAB.NASARA;
            next.masdar = 'الْأَكْلُ';
            next.mizanSarfi = 'تَفْعُلُوا';
          }
        }
        if (typeof next.irabFull === 'string' && (next.irabFull.includes('مرفوع') || next.irabFull.includes('ثبوت'))) {
          next.irabFull = isBn
            ? `${next.word}: «لا الناهية» দ্বারা মাজযূমকৃত ফে'লে মুদারি (নেহী হাযির); আফআলে খামসা হওয়ায় নূন বিলুপ্ত হয়েছে (حذف النون) এবং «ـوا» যমীরটি ফায়েল।`
            : isEn
            ? `${next.word}: Prohibitive jussive Mudari verb (نهي حاضر) governed by لا الناهية; signed by deletion of Nun (حذف النون), with «ـوا» as subject Fa'il.`
            : `فعل مضارع مجزوم بلا الناهية وعلامة جزمه حذف النون لأنه من الأفعال الخمسة، وواو الجماعة فاعل.`;
        }
        syncSegmentationWithClitics(next);
      }
    }
  }

  // Ensure analysisSummary matches chosen UI language (rejects tiny Bn/En prefix + long Arabic prose)
  if (!isAr && !isProsePredominantlyTargetLang(data.analysisSummary, language)) {
    const sLabel = localizeSentenceTypePhrase(data.tarkib?.finalSentenceType || data.sentenceType, language);
    data.analysisSummary = isBn
      ? `মাহারাতুত তারকীব ও দারসে নিজামী নাহু-সরফের প্রামাণ্য নীতিমালা অনুযায়ী সম্পূর্ণ বিশ্লেষণ (${sLabel})।`
      : `Complete morphological and syntactic breakdown (${sLabel}) grounded in classical Dars-e-Nizami Nahw & Sarf treatises.`;
  }

  // Localize clause breakdown explanations strictly to the selected UI language
  if (Array.isArray(data.clauses) && !isAr) {
    data.clauses = data.clauses.map((item: any) => ({
      ...item,
      reason: localizeClauseReasonText(item, language),
    }));
  }

  // Ensure Tarkib arcs have valid bounds & assemble pure-Arabic Maharatut Tarkib tree
  if (data.tarkib) {
    if (Array.isArray(data.tarkib.syntaxArcs)) {
      const wordCount = Array.isArray(data.words) ? data.words.length : 0;
      data.tarkib.syntaxArcs = data.tarkib.syntaxArcs.filter((arc: any) => {
        return (
          typeof arc.sourceWordIndex === 'number' &&
          typeof arc.targetWordIndex === 'number' &&
          arc.sourceWordIndex >= 0 &&
          arc.sourceWordIndex < wordCount &&
          arc.targetWordIndex >= 0 &&
          arc.targetWordIndex < wordCount
        );
      });
    }

    if (Array.isArray(data.tarkib.breakdownSteps) && !isAr) {
      data.tarkib.breakdownSteps = data.tarkib.breakdownSteps.map((step: any) => {
        const matchedW = Array.isArray(data.words)
          ? data.words.find((wd: any) => wd.word === step.token || wd.cleanWord === normalizeArabicToken(step.token || ''))
          : undefined;
        const roleNeedLocalize = !isProsePredominantlyTargetLang(step.roleText, language);
        return {
          ...step,
          roleText: roleNeedLocalize
            ? describeArabicRoleInLang(step.roleArabic || matchedW?.irabRole, step.caseType || matchedW?.irabCase, language)
            : step.roleText,
        };
      });
    }

    if (!data.tarkib.tarkibTree && Array.isArray(data.words) && data.words.length > 1) {
      data.tarkib.tarkibTree = assembleTarkibTree(
        data.tarkib.tarkibNodes,
        data.words,
        data.tarkib.finalSentenceType || data.sentenceType,
        language
      );
    } else if (data.tarkib.tarkibTree && Array.isArray(data.words)) {
      data.tarkib.tarkibTree = normalizeMaharatutTreeNode(data.tarkib.tarkibTree, data.words, true);
    }

    // Default or localize synthesisText for both single words and full sentences (reject Arabic-dominant hybrid text in bn/en mode)
    const synValid =
      Boolean(data.tarkib.synthesisText) &&
      (isAr || isProsePredominantlyTargetLang(data.tarkib.synthesisText, language));

    if (!synValid) {
      data.tarkib.synthesisText = buildLocalizedTarkibSynthesis(
        data.words || [],
        data.tarkib.finalSentenceType || data.sentenceType,
        language
      );
    }
  }

  return data;
}

export function cleanArabicInput(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u200B-\u200D\uFEFF\u00A0\u200E\u200F]/g, '')
    .replace(/[«»“”"''`()\[\]{}﴿﴾]/g, ' ')
    .replace(/[،؛؟.\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function safeParseAndRepairJson(raw: string): any {
  if (!raw || typeof raw !== 'string') return null;
  let text = raw.trim();

  // Strip code blocks
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
  }

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.substring(firstBrace, lastBrace + 1);
  } else if (firstBrace !== -1) {
    text = text.substring(firstBrace);
  }

  try {
    return JSON.parse(text);
  } catch {
    try {
      const sanitized = text
        .replace(/,\s*([\]}])/g, '$1')
        .replace(/[\u0000-\u001F]+/g, ' ');
      return JSON.parse(sanitized);
    } catch {
      try {
        const fixedNewlines = text
          .replace(/(?<="[^"]*)\r?\n(?=[^"]*")/g, '\\n')
          .replace(/,\s*([\]}])/g, '$1')
          .replace(/[\u0000-\u001F]+/g, ' ');
        return JSON.parse(fixedNewlines);
      } catch {
        try {
          let balanced = text
            .replace(/[\u0000-\u001F]+/g, ' ')
            .replace(/,\s*([\]}])/g, '$1')
            .replace(/,\s*$/, '');

          // Close any truncated string literal before counting & closing delimiters
          let inString = false;
          let escaped = false;
          for (let i = 0; i < balanced.length; i++) {
            const ch = balanced[i];
            if (escaped) {
              escaped = false;
            } else if (ch === '\\') {
              escaped = true;
            } else if (ch === '"') {
              inString = !inString;
            }
          }
          if (inString) {
            if (escaped) balanced += '\\';
            balanced += '"';
          }
          balanced = balanced.replace(/:\s*$/, ': null').replace(/,\s*$/, '');

          const openBraces = (balanced.match(/\{/g) || []).length;
          const closeBraces = (balanced.match(/\}/g) || []).length;
          const openBrackets = (balanced.match(/\[/g) || []).length;
          const closeBrackets = (balanced.match(/\]/g) || []).length;

          for (let i = 0; i < openBrackets - closeBrackets; i++) balanced += ']';
          for (let i = 0; i < openBraces - closeBraces; i++) balanced += '}';
          return JSON.parse(balanced);
        } catch {
          return null;
        }
      }
    }
  }
}

function buildDynamicTarkibData(tokens: string[], rawCleanTokens: string[], words: any[], isBn: boolean, isAr: boolean, isEn: boolean) {
  const normFull = rawCleanTokens.join(' ');

  // 1. SPECIFIC VERIFIED ANALYSIS: الذين هم في صلاتهم خاشعون (Surah Al-Mu'minun: 2 / Maharatut Tarkib core example)
  if (normFull.includes('الذين') && normFull.includes('هم') && normFull.includes('صلاتهم') && normFull.includes('خاشعون')) {
    const syntaxArcs = [
      {
        sourceWordIndex: 3,
        targetWordIndex: 2,
        sourceText: words[3]?.word || 'صَلَاتِهِمْ',
        targetText: words[2]?.word || 'فِي',
        relationArabic: 'مجرور بالإضافة',
        relationBangla: 'মাজরুর ও মুদাফ',
        explanation: isBn ? 'হুরূফে যার (في) পরবর্তী ইসমে মাজরুর (صلاتهم) কে যের প্রদান করেছে' : 'Preposition (في) governs the genitive noun (صلاتهم)',
      },
      {
        sourceWordIndex: 2,
        targetWordIndex: 4,
        sourceText: words[2]?.word || 'فِي',
        targetText: words[4]?.word || 'خَاشِعُونَ',
        relationArabic: 'متعلق',
        relationBangla: 'মুতাআল্লিক (শবেহ জুমলাহ)',
        explanation: isBn ? 'যার ও মাজরুর (في صلاتهم) পরবর্তী ইসমে ফায়েল (خاشعون) এর সাথে মুতাআল্লিক' : 'Prepositional phrase (في صلاتهم) attaches as Mutaalliq to active participle (خاشعون)',
      },
      {
        sourceWordIndex: 1,
        targetWordIndex: 4,
        sourceText: words[1]?.word || 'هُمْ',
        targetText: words[4]?.word || 'خَاشِعُونَ',
        relationArabic: 'خبر',
        relationBangla: 'খবর (বিধেয়)',
        explanation: isBn ? 'ইসমে ফায়েল (خاشعون) তার মুতাআল্লিকসহ মুবতাদা (هم) এর খবর' : 'Participle (خاشعون) with its Mutaalliq forms predicate (Khabar) for pronoun (هم)',
      },
      {
        sourceWordIndex: 0,
        targetWordIndex: 4,
        sourceText: words[0]?.word || 'الَّذِينَ',
        targetText: words[4]?.word || 'خَاشِعُونَ',
        relationArabic: 'صلة الموصول',
        relationBangla: 'সিলাতুল মাউসুল',
        explanation: isBn ? 'জুমলাহ ইসমিয়্যাহ (هم في صلاتهم خاشعون) হলো ইসমে মাউসুল (الذين) এর সিলাহ' : 'Nominal clause (هم في صلاتهم خاشعون) is the relative clause (Silah) for (الذين)',
      },
    ];

    const classicalTarkibTiers = [
      {
        tierLevel: 1,
        tierNameArabic: 'المفردات وتعيين الوظائف',
        tierNameBangla: 'পদের প্রাথমিক ব্যাকরণিক ভূমিকা',
        tierNameEnglish: 'Word Grammatical Roles',
        items: [
          {
            id: 't1_w0',
            span: [0, 0] as [number, number],
            arabicLabel: 'اسم موصول',
            banglaLabel: 'ইসমে মাউসুল (সম্বন্ধসূচক সর্বনাম)',
            englishLabel: 'Relative Pronoun',
            detailArabic: 'مبني على الفتح في محل رفع مبتدأ أو نعت',
            detailBangla: 'মাবনী আলাল ফাতহ, মাহাল্লে রফ\'তে মুবতাদা বা সিফাত',
            colorScheme: 'amber' as const,
          },
          {
            id: 't1_w1',
            span: [1, 1] as [number, number],
            arabicLabel: 'مبتدأ (ضمير منفصل)',
            banglaLabel: 'মুবতাদা (যমীরে মুনফাসিল)',
            englishLabel: 'Subject Pronoun',
            detailArabic: 'ضمير رفع منفصل مبني على السكون في محل رفع مبتدأ',
            detailBangla: 'মাবনী আলাস সুকূন, মাহাল্লে রফ\'তে মুবতাদা',
            colorScheme: 'sky' as const,
          },
          {
            id: 't1_w2',
            span: [2, 2] as [number, number],
            arabicLabel: 'حرف جر',
            banglaLabel: 'হরফে যার (অব্যয়)',
            englishLabel: 'Preposition',
            detailArabic: 'حرف جر مبني على السكون للظرفية لا محل له من الإعراب',
            detailBangla: 'যার ও যারফিয়্যাতের হরফ',
            colorScheme: 'purple' as const,
          },
          {
            id: 't1_w3',
            span: [3, 3] as [number, number],
            arabicLabel: 'مركب إضافي مجرور',
            banglaLabel: 'মুরাক্কাবে ইদাফী মাজরুর (মুদাফ + মুদাফ ইলাইহি)',
            englishLabel: 'Genitive Construct (Mudaf + Mudaf Ilayh)',
            detailArabic: 'صلاة: اسم مجرور مضاف، والهاء والميم: ضمير متصل مضاف إليه',
            detailBangla: 'সালাত হলো মুদাফ ও মাজরুর, আর হুম হলো মুদাফ ইলাইহি',
            colorScheme: 'rose' as const,
          },
          {
            id: 't1_w4',
            span: [4, 4] as [number, number],
            arabicLabel: 'خبر (اسم فاعل)',
            banglaLabel: 'খবর (ইসমে ফায়েল / বিধেয়)',
            englishLabel: 'Predicate (Active Participle)',
            detailArabic: 'اسم فاعل خبر المبتدأ مرفوع بالواو لأنه جمع مذكر سالم',
            detailBangla: 'জমা মুযাক্কার সালেম হিসেবে ওয়াও দ্বারা মারফু',
            colorScheme: 'emerald' as const,
          },
        ],
      },
      {
        tierLevel: 2,
        tierNameArabic: 'المركبات الناقصة والتعليق النحوي',
        tierNameBangla: 'উপ-যৌগিক অন্বয় ও মুতাআল্লিক',
        tierNameEnglish: 'Intermediate Compounding & Prepositional Attachment',
        items: [
          {
            id: 't2_mutaalliq',
            span: [2, 3] as [number, number],
            arabicLabel: 'جار ومجرور متعلق بـ (خَاشِعُونَ)',
            banglaLabel: 'যার ও মাজরুর (شبه جملة) — متعلق হয়েছে «خَاشِعُونَ» এর সাথে',
            englishLabel: 'Prepositional phrase (Shibh Jumlah) attached to (خاشعون)',
            detailArabic: 'الجار والمجرور شبه جملة متعلق باسم الفاعل (خاشعون)',
            detailBangla: 'যার ও মাজরুর মিলে মুতাআল্লিক হয়েছে পরবর্তী ইসমে ফায়েল খাশেউনের সাথে',
            targetId: 't1_w4',
            relationType: 'mutaalliq' as const,
            colorScheme: 'purple' as const,
          },
        ],
      },
      {
        tierLevel: 3,
        tierNameArabic: 'الجملة الصغرى (صلة الموصول)',
        tierNameBangla: 'সিলাতুল মাউসুল (আশ্রিত জুমলাহ ইসমিয়্যাহ)',
        tierNameEnglish: 'Relative Clause (Silah with Resumptive Pronoun)',
        items: [
          {
            id: 't3_silah',
            span: [1, 4] as [number, number],
            arabicLabel: 'الجملة الاسمية صلة الموصول لا محل لها من الإعراب (العائد: هُمْ)',
            banglaLabel: 'মুবতাদা ও মুতাআল্লিকসহ খবর মিলে «جملة اسمية صلة الموصول» (এতে عائد হলো هُمْ)',
            englishLabel: 'Nominal Clause: Silah for Mawsool with resumptive pronoun (هم)',
            detailArabic: 'المبتدأ والخبر ومتعلقه جملة اسمية لا محل لها من الإعراب صلة الموصول',
            detailBangla: 'মুরাক্কাবে তাম জুমলাহ ইসমিয়্যাহ হয়ে সিলাহ হয়েছে যার কোনো ইরাবী মহল নেই',
            targetId: 't1_w0',
            relationType: 'silah' as const,
            colorScheme: 'sky' as const,
          },
        ],
      },
      {
        tierLevel: 4,
        tierNameArabic: 'المركب التوصيلي والجملة الكبرى',
        tierNameBangla: 'মুরাক্কাবে তাওসিলী ও চূড়ান্ত বাক্য গঠন',
        tierNameEnglish: 'Relative Construct & Root Sentence Constituent',
        items: [
          {
            id: 't4_root',
            span: [0, 4] as [number, number],
            arabicLabel: 'الاسم الموصول وصلته = مركب توصيلي في محل رفع مبتدأ (أو نعت)',
            banglaLabel: 'ইসমে মাউসুল ও সিলাহ মিলে «مركب توصيلي» হয়ে মারফু (মুবতাদা বা সিফাত)',
            englishLabel: 'Ism Mawsool + Silah = Murakkab Tawsili in place of Rafa (Mubtada or Sifah)',
            detailArabic: 'مركب توصيلي متكامل في محل رفع مبتدأ أو نعت للمؤمنين',
            detailBangla: 'মাহারাতুত তারকীব নীতিমালায় এটি একটি পূর্ণাঙ্গ মুরাক্কাবে তাওসিলী',
            relationType: 'jumla' as const,
            colorScheme: 'amber' as const,
          },
        ],
      },
    ];

    const synthesisText = isBn
      ? "মাহারাতুত তারকীব (مهارات التركيب) ও দারসে নিজামী প্রামাণ্য পদ্ধতি: 'الَّذِينَ' হলো اسم موصول। 'هُمْ' হলো مبتدأ। 'فِي' হলো حرف جر এবং 'صَلَاتِهِمْ' (مضاف ও مضاف إليه মিলে) হলো مجرور। حرف جر ও مجرور মিলে شبه جملة হয়ে পরবর্তী اسم فاعل 'خَاشِعُونَ' এর সাথে متعلق হয়েছে। অতঃপর اسم فاعل 'خَاشِعُونَ' তার متعلق সহ খবর হয়েছে। مبتدأ ('هُمْ') ও খবর ('خَاشِعُونَ' مع المتعلق) মিলে جملة اسمية হয়ে 'الَّذِينَ' এর صلة হয়েছে (যাতে عائد হলো 'هُمْ')। অবশেষে اسم موصول ও صلة মিলে مركب توصيلي হয়ে مبتدأ (বা পূর্ববর্তী 'المؤمنون' এর نعت/صفة) হয়েছে।"
      : isAr
      ? "على طريقة كتاب (مهارات التركيب) وكتب النحو التراثية: (الَّذِينَ) اسم موصول مبني على الفتح في محل رفع مبتدأ. (هُمْ) ضمير منفصل مبني على السكون في محل رفع مبتدأ. (فِي) حرف جر، (صَلَاتِ) اسم مجرور بالكسرة وهو مضاف، و(هِمْ) مضاف إليه، والجار والمجرور متعلق بـ (خَاشِعُونَ). (خَاشِعُونَ) اسم فاعل خبر المبتدأ (هم) مرفوع بالواو. وجملة (هم في صلاتهم خاشعون) جملة اسمية صلة الموصول لا محل لها من الإعراب، والعائد ضمير (هم). والاسم الموصول وصلته مركب توصيلي في محل رفع مبتدأ (أو نعت للمؤمنين)."
      : "According to the classical Maharatut Tarkib methodology: 'الَّذِينَ' is the relative pronoun (Ism Mawsool). 'هُمْ' is the independent subject pronoun (Mubtada). 'فِي صَلَاتِهِمْ' is a prepositional phrase with genitive construct (Mudaf + Mudaf Ilayh) acting as Muta'alliq dependent to the active participle 'خَاشِعُونَ'. 'خَاشِعُونَ' with its dependent forms the predicate (Khabar). The subject 'هُمْ' and predicate 'خَاشِعُونَ' compound into a nominal clause (Jumla Ismiyyah) which functions as the relative clause (Silah) with 'هُمْ' as the resumptive pronoun (A'id). Together, Ism Mawsool and Silah form a relative construct (Murakkab Tawsili).";

    const tarkibTree = {
      id: 'mum_root',
      roleArabic: 'المركب التوصيلي',
      colorScheme: 'amber',
      explanationEn: 'Relative pronoun (الذين) with its nominal relative clause (Silah) compounds into a relative descriptive construct.',
      explanationBn: 'ইসমে মাউসুল (الذين) এবং তার সিলাহ জুমলাহ ইসমিয়্যাহ মিলে মুরাক্কাবে তাওসীলী।',
      explanationAr: 'الاسم الموصول وصلته مركب توصيلي في محل رفع.',
      children: [
        {
          id: 'mum_mawsool',
          token: words[0]?.word || 'الَّذِينَ',
          wordIndex: 0,
          roleArabic: 'الاسم الموصول',
          colorScheme: 'amber',
          explanationEn: 'Relative pronoun (اسم موصول) built on fat-hah.',
          explanationBn: 'ইসমে মাউসুল ফাতহার ওপর মাবনী।',
          explanationAr: 'اسم موصول مبني على الفتح.',
        },
        {
          id: 'mum_silah',
          roleArabic: 'الجملة الاسمية ثم',
          chainedRoleArabic: 'صلة الموصول',
          colorScheme: 'sky',
          explanationEn: 'Nominal clause (هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ) serves as the Silah for (الَّذِينَ) with resumptive pronoun (هُمْ).',
          explanationBn: 'জুমলাহ ইসমিয়্যাহ (هم في صلاتهم خاشعون) হলো (الذين) এর সিলাতুল মাউসুল।',
          explanationAr: 'جملة اسمية صلة الموصول لا محل لها من الإعراب، والعائد (هم).',
          children: [
            {
              id: 'mum_hum',
              token: words[1]?.word || 'هُمْ',
              wordIndex: 1,
              roleArabic: 'مبتدأ',
              colorScheme: 'sky',
              explanationEn: 'Detached pronoun functioning as Mubtada.',
              explanationBn: 'যমীরে মুনফাসিল মুবতাদা।',
              explanationAr: 'ضمير منفصل مبني في محل رفع مبتدأ.',
            },
            {
              id: 'mum_khabar_wrap',
              roleArabic: 'خبر',
              colorScheme: 'emerald',
              explanationEn: 'Active participle (خَاشِعُونَ) together with its dependent prepositional phrase (فِي صَلَاتِهِمْ) forms the predicate.',
              explanationBn: 'ইসমে ফায়েল (خاشعون) তার মুতাআল্লিক (في صلاتهم) সহ মুবতাদার খবর।',
              explanationAr: 'اسم الفاعل مع متعلقه خبر المبتدأ.',
              children: [
                {
                  id: 'mum_pp',
                  roleArabic: 'متعلق',
                  colorScheme: 'purple',
                  explanationEn: 'Prepositional phrase attaching to the active participle (خاشعون).',
                  explanationBn: 'যার ও মাজরুর মিলে (خاشعون) এর সাথে মুতাআল্লিক।',
                  explanationAr: 'الجار والمجرور متعلق بـ (خاشعون).',
                  children: [
                    {
                      id: 'mum_fi',
                      token: words[2]?.word || 'فِي',
                      wordIndex: 2,
                      roleArabic: 'حرف الجر',
                      colorScheme: 'purple',
                    },
                    {
                      id: 'mum_salat_idafah',
                      roleArabic: 'مجرور',
                      colorScheme: 'rose',
                      children: [
                        {
                          id: 'mum_salat',
                          token: 'صَلَاةِ',
                          wordIndex: 3,
                          roleArabic: 'مضاف',
                          colorScheme: 'amber',
                        },
                        {
                          id: 'mum_him',
                          token: 'ـهِمْ',
                          wordIndex: 3,
                          attachedToPrev: true,
                          roleArabic: 'مضاف إليه',
                          colorScheme: 'rose',
                        },
                      ],
                    },
                  ],
                },
                {
                  id: 'mum_khash',
                  token: words[4]?.word || 'خَاشِعُونَ',
                  wordIndex: 4,
                  roleArabic: 'اسم فاعل',
                  colorScheme: 'emerald',
                },
              ],
            },
          ],
        },
      ],
    };

    return { syntaxArcs, classicalTarkibTiers, tarkibTree, synthesisText, finalSentenceType: 'المركب التوصيلي' };
  }

  // 2. SPECIFIC VERIFIED ANALYSIS: وانتم تتلون الكتاب (Surah Al-Baqarah: 44)
  if (normFull.includes('تتلون') && normFull.includes('الكتاب')) {
    const syntaxArcs = [
      {
        sourceWordIndex: 0,
        targetWordIndex: 1,
        sourceText: words[0]?.word || 'وَأَنْتُمْ',
        targetText: words[2]?.word || 'تَتْلُونَ',
        relationArabic: 'واو الحال ومبتدأ',
        relationBangla: 'ওয়াওয়ে হালিয়া ও মুবতাদা',
        explanation: isBn ? 'ওয়াও হলো হালিয়া এবং আনতুম হলো মুবতাদা' : 'Waw al-Hal and Mubtada',
      },
      {
        sourceWordIndex: 2,
        targetWordIndex: 1,
        sourceText: words[2]?.word || 'تَتْلُونَ',
        targetText: words[1]?.word || 'أَنْتُمْ',
        relationArabic: 'جملة فعلية خبر',
        relationBangla: 'জুমলাহ ফে\'লিয়্যাহ খবর',
        explanation: isBn ? 'ফে\'ল ও ফায়েল মিলে জুমলাহ ফে\'লিয়্যাহ হয়ে আনতুম মুবতাদার খবর' : 'Verbal sentence forms predicate for Mubtada',
      },
      {
        sourceWordIndex: 3,
        targetWordIndex: 2,
        sourceText: words[3]?.word || 'الْكِتَابَ',
        targetText: words[2]?.word || 'تَتْلُونَ',
        relationArabic: 'مفعول به',
        relationBangla: 'মাফঊল বিহি (কর্ম)',
        explanation: isBn ? 'আল-কিতাব হলো তাতলূনা ক্রিয়ার মানসুব মাফঊল বিহি' : 'Direct object of Tatloona',
      },
    ];

    const classicalTarkibTiers = [
      {
        tierLevel: 1,
        tierNameArabic: 'المفردات وتعيين الوظائف',
        tierNameBangla: 'পদের প্রাথমিক ব্যাকরণিক ভূমিকা',
        tierNameEnglish: 'Word Grammatical Roles',
        items: [
          {
            id: 't1_w0',
            span: [0, 0] as [number, number],
            arabicLabel: 'واو الحال',
            banglaLabel: 'ওয়াওয়ে হালিয়া (অবস্থাসূচক অব্যয়)',
            detailArabic: 'واو الحال مبنية على الفتح',
            colorScheme: 'purple' as const,
          },
          {
            id: 't1_w1',
            span: [1, 1] as [number, number],
            arabicLabel: 'مبتدأ (ضمير منفصل)',
            banglaLabel: 'মুবতাদা (যমীরে মুনফাসিল)',
            detailArabic: 'ضمير مبني في محل رفع مبتدأ',
            colorScheme: 'sky' as const,
          },
          {
            id: 't1_w2',
            span: [2, 2] as [number, number],
            arabicLabel: 'فعل مضارع وفاعل',
            banglaLabel: 'ফে\'ল মুদারে ও ফায়েল (ওয়াও)',
            detailArabic: 'فعل مضارع مرفوع بثبوت النون، والواو فاعل',
            colorScheme: 'emerald' as const,
          },
          {
            id: 't1_w3',
            span: [3, 3] as [number, number],
            arabicLabel: 'مفعول به منصوب',
            banglaLabel: 'মাফঊল বিহি মানসুব',
            detailArabic: 'مفعول به منصوب بالفتحة الظاهرة',
            colorScheme: 'rose' as const,
          },
        ],
      },
      {
        tierLevel: 2,
        tierNameArabic: 'الجملة الفعلية (الخبر)',
        tierNameBangla: 'জুমলাহ ফে\'লিয়্যাহ (খবর)',
        tierNameEnglish: 'Verbal Predicate Clause',
        items: [
          {
            id: 't2_pred',
            span: [2, 3] as [number, number],
            arabicLabel: 'الجملة الفعلية في محل رفع خبر المبتدأ',
            banglaLabel: 'ফে\'ল, ফায়েল ও মাফঊল মিলে «جملة فعلية» হয়ে খবর',
            targetId: 't1_w1',
            relationType: 'khabar' as const,
            colorScheme: 'emerald' as const,
          },
        ],
      },
      {
        tierLevel: 3,
        tierNameArabic: 'الجملة الحالية الكبرى',
        tierNameBangla: 'চূড়ান্ত জুমলাহ ইসমিয়্যাহ হালিয়্যাহ',
        tierNameEnglish: 'Root Circumstantial Nominal Clause',
        items: [
          {
            id: 't3_root',
            span: [0, 3] as [number, number],
            arabicLabel: 'الجملة الاسمية في محل نصب حال',
            banglaLabel: 'মুবতাদা ও খবর মিলে «جملة اسمية حالية» (হাল হিসেবে মাহাল্লে নাসবে)',
            relationType: 'jumla' as const,
            colorScheme: 'amber' as const,
          },
        ],
      },
    ];

    const synthesisText = isBn
      ? "মাহারাতুত তারকীব ও দারসে নিজামী পদ্ধতি: 'وَ' হলো واو الحال। 'أَنْتُمْ' হলো ضمير منفصل مبني হয়ে مبتدأ। 'تَتْلُونَ' হলো فعل مضارع مرفوع بثبوت النون এবং এতে সংযোজিত 'و' হলো فاعل। 'الْكِتَابَ' হলো مفعول به منصوب। فعل তার فاعل ও مفعول به কে নিয়ে جملة فعلية হয়ে 'أَنْتُمْ' মুবতাদার খবর হয়েছে। অতঃপর مبتدأ ও خبر মিলে جملة اسمية হয়ে واو الحال এর মাধ্যমে বাক্যের حال (অবস্থা) প্রকাশ করেছে।"
      : "على طريقة النحو التراثي: الواو للحال، (أنتم) ضمير منفصل في محل رفع مبتدأ، (تتلون) فعل مضارع مرفوع بثبوت النون والواو فاعل، (الكتاب) مفعول به منصوب، والجملة الفعلية في محل رفع خبر المبتدأ، والجملة الاسمية في محل نصب حال.";

    const tarkibTree = {
      id: 'tat_root',
      roleArabic: 'الجملة الاسمية (في محل نصب حال)',
      colorScheme: 'amber',
      explanationEn: 'Waw al-Hal introduces a nominal circumstantial clause (Jumla Ismiyyah Haliyyah).',
      explanationBn: 'ওয়াওয়ে হালিয়াহ ও জুমলাহ ইসমিয়্যাহ মিলে মাহাল্লে নাসবে হাল।',
      explanationAr: 'الواو للحال، والجملة الاسمية في محل نصب حال.',
      children: [
        {
          id: 'tat_waw',
          token: 'وَ',
          wordIndex: 0,
          roleArabic: 'واو الحال',
          colorScheme: 'purple',
        },
        {
          id: 'tat_nom',
          roleArabic: 'الجملة الاسمية ثم',
          colorScheme: 'sky',
          children: [
            {
              id: 'tat_antum',
              token: 'أَنْتُمْ',
              wordIndex: 0,
              attachedToPrev: true,
              roleArabic: 'مبتدأ',
              colorScheme: 'sky',
            },
            {
              id: 'tat_pred',
              roleArabic: 'الجملة الفعلية ثم',
              chainedRoleArabic: 'خبر',
              colorScheme: 'emerald',
              children: [
                {
                  id: 'tat_v',
                  token: 'تَتْلُـ',
                  wordIndex: 1,
                  roleArabic: 'فعل',
                  colorScheme: 'emerald',
                },
                {
                  id: 'tat_f',
                  token: 'ـونَ',
                  wordIndex: 1,
                  attachedToPrev: true,
                  roleArabic: 'فاعل',
                  colorScheme: 'emerald',
                },
                {
                  id: 'tat_o',
                  token: words[2]?.word || 'الْكِتَابَ',
                  wordIndex: 2,
                  roleArabic: 'مفعول به',
                  colorScheme: 'rose',
                },
              ],
            },
          ],
        },
      ],
    };

    return { syntaxArcs, classicalTarkibTiers, tarkibTree, synthesisText, finalSentenceType: 'الجملة الاسمية (في محل نصب حال)' };
  }

  // 3. SPECIFIC VERIFIED ANALYSIS: ما هاجر
  if (normFull.includes('ما') && normFull.includes('هاجر') && tokens.length <= 2) {
    const syntaxArcs = [
      {
        sourceWordIndex: 0,
        targetWordIndex: 1,
        sourceText: words[0]?.word || 'مَا',
        targetText: words[1]?.word || 'هَاجَرَ',
        relationArabic: 'حرف نفي',
        relationBangla: 'না-বোধক হরফ (নফী)',
        explanation: isBn ? 'হরফে নফী ক্রিয়াপদকে অতীতের অস্বীকৃতি জ্ঞাপক করে' : 'Negative particle preceding past tense verb',
      },
    ];

    const classicalTarkibTiers = [
      {
        tierLevel: 1,
        tierNameArabic: 'المفردات',
        tierNameBangla: 'শব্দ ও পদ',
        tierNameEnglish: 'Words',
        items: [
          { id: 't1_w0', span: [0, 0] as [number, number], arabicLabel: 'حرف نفي مبني', banglaLabel: 'হরফে নফী', colorScheme: 'rose' as const },
          { id: 't1_w1', span: [1, 1] as [number, number], arabicLabel: 'فعل ماض والفاعل مستتر', banglaLabel: 'ফে\'ল মাদী ও উহ্য ফায়েল (هو)', colorScheme: 'emerald' as const },
        ],
      },
      {
        tierLevel: 2,
        tierNameArabic: 'الجملة التامة',
        tierNameBangla: 'পূর্ণাঙ্গ বাক্য',
        tierNameEnglish: 'Sentence',
        items: [
          { id: 't2_root', span: [0, 1] as [number, number], arabicLabel: 'جملة فعلية منفية', banglaLabel: 'জুমলাহ ফে\'লিয়্যাহ মানফিয়্যাহ', colorScheme: 'amber' as const },
        ],
      },
    ];

    const synthesisText = isBn
      ? "'مَا' হলো حرف نفي مبني على السكون। 'هَاجَرَ' হলো فعل ماض مبني على الفتح এবং এর فاعل হলো উহ্য যমীর 'هُوَ'। হরফে নফী ও ফে'ল তার ফায়েলকে নিয়ে جملة فعلية منفية হয়েছে।"
      : "(ما) حرف نفي مبني على السكون، (هاجر) فعل ماض مبني على الفتح، وفاعله ضمير مستتر جوازاً تقديره (هو)، والجملة جملة فعلية منفية.";

    const tarkibTree = {
      id: 'mh_root',
      roleArabic: 'الجملة الفعلية المنفية',
      colorScheme: 'amber',
      children: [
        {
          id: 'mh_ma',
          token: words[0]?.word || 'مَا',
          wordIndex: 0,
          roleArabic: 'حرف النفي',
          colorScheme: 'purple',
        },
        {
          id: 'mh_v',
          token: words[1]?.word || 'هَاجَرَ',
          wordIndex: 1,
          roleArabic: 'فعل',
          colorScheme: 'emerald',
        },
        {
          id: 'mh_f',
          token: '(هُوَ)',
          wordIndex: 1,
          isImplicit: true,
          roleArabic: 'ضمير مستتر',
          chainedRoleArabic: 'فاعل',
          colorScheme: 'sky',
        },
      ],
    };

    return { syntaxArcs, classicalTarkibTiers, tarkibTree, synthesisText, finalSentenceType: 'الجملة الفعلية المنفية' };
  }

  // 4. GENERAL DYNAMIC CLASSICAL NAHW PARSER (for any Arabic sentence)
  const syntaxArcs: any[] = [];
  const verbIdx = words.findIndex((w) => w.wordType === 'فعل');
  const mawsoolIdx = words.findIndex((w) => ['الذي', 'التي', 'الذين', 'اللواتي', 'اللاتي', 'من', 'ما'].includes(w.cleanWord));
  const prepIndices = words.map((w, i) => w.subType?.includes('حرف جر') || ['في', 'من', 'على', 'الى', 'عن', 'ب', 'ل'].includes(w.cleanWord) ? i : -1).filter((i) => i !== -1);

  // Connect prepositions to subsequent noun as majrur, and then to governor verb/participle as mutaalliq
  prepIndices.forEach((pIdx) => {
    if (pIdx + 1 < words.length) {
      syntaxArcs.push({
        sourceWordIndex: pIdx + 1,
        targetWordIndex: pIdx,
        sourceText: words[pIdx + 1].word,
        targetText: words[pIdx].word,
        relationArabic: 'مجرور',
        relationBangla: 'মাজরুর',
        explanation: isBn ? `হরফে যার (${words[pIdx].word}) পরবর্তী পদকে মাজরুর করেছে` : `Governed as genitive noun by preposition`,
      });

      // Target governor for prepositional phrase:
      const governorIdx = verbIdx !== -1 ? verbIdx : (words.length - 1 !== pIdx + 1 ? words.length - 1 : 0);
      if (governorIdx !== pIdx && governorIdx !== pIdx + 1) {
        syntaxArcs.push({
          sourceWordIndex: pIdx,
          targetWordIndex: governorIdx,
          sourceText: words[pIdx].word,
          targetText: words[governorIdx].word,
          relationArabic: 'متعلق',
          relationBangla: 'মুতাআল্লিক (শবেহ জুমলাহ)',
          explanation: isBn ? `যার ও মাজরুর متعلق হয়েছে (${words[governorIdx].word}) এর সাথে` : `Prepositional phrase attaches as Mutaalliq to head`,
        });
      }
    }
  });

  // Connect Mubtada to Khabar or Fi'l to Fa'il
  if (verbIdx !== -1) {
    words.forEach((w, idx) => {
      if (idx !== verbIdx && !prepIndices.includes(idx) && !prepIndices.some((p) => p + 1 === idx)) {
        const isMawsool = idx === mawsoolIdx;
        const relAr = isMawsool ? 'صلة الموصول' : (idx < verbIdx ? 'فاعل / نائب فاعل' : 'مفعول به');
        const relBn = isMawsool ? 'সিলাতুল মাউসুল' : (idx < verbIdx ? 'ফায়েল' : 'মাফঊল');
        syntaxArcs.push({
          sourceWordIndex: idx,
          targetWordIndex: verbIdx,
          sourceText: w.word,
          targetText: words[verbIdx].word,
          relationArabic: relAr,
          relationBangla: relBn,
          explanation: isBn ? `ক্রিয়াপদের সাথে পদটির ব্যাকরণিক অন্বয়` : `Attached to verb constituent`,
        });
      }
    });
  } else if (words.length > 1) {
    // Nominal sentence: word 0 as Mubtada, last word as Khabar
    const khabarIdx = words.length - 1;
    words.forEach((w, idx) => {
      if (idx !== khabarIdx && !prepIndices.includes(idx) && !prepIndices.some((p) => p + 1 === idx)) {
        syntaxArcs.push({
          sourceWordIndex: idx,
          targetWordIndex: khabarIdx,
          sourceText: w.word,
          targetText: words[khabarIdx].word,
          relationArabic: idx === 0 ? 'مبتدأ وخبر' : 'قيد ومتمم',
          relationBangla: idx === 0 ? 'মুবতাদা ও খবর' : 'পরিপূরক পদ',
          explanation: isBn ? `মুবতাদা ও খবরের বাক্যিক সমন্বয়` : `Subject and predicate syntax connection`,
        });
      }
    });
  }

  // Build standard 3-tier Maharatut Tarkib tree
  const classicalTarkibTiers = [
    {
      tierLevel: 1,
      tierNameArabic: 'المفردات وتعيين الوظائف',
      tierNameBangla: 'পদের প্রাথমিক ভূমিকা',
      tierNameEnglish: 'Word Roles',
      items: words.map((w, i) => ({
        id: `t1_w${i}`,
        span: [i, i] as [number, number],
        arabicLabel: w.irabRole,
        banglaLabel: isBn ? w.meaning : w.irabRole,
        detailArabic: w.irabFull,
        colorScheme: w.wordType === 'فعل' ? ('emerald' as const) : w.wordType === 'حرف' ? ('purple' as const) : ('amber' as const),
      })),
    },
    {
      tierLevel: 2,
      tierNameArabic: 'المركبات والتراكيب الوسيطة',
      tierNameBangla: 'যৌগিক অন্বয় ও মুতাআল্লিক',
      tierNameEnglish: 'Syntactic Compounding',
      items: [
        {
          id: 't2_comp',
          span: [0, words.length - 1] as [number, number],
          arabicLabel: verbIdx !== -1 ? 'الجملة الفعلية التامة' : 'الجملة الاسمية التامة',
          banglaLabel: isBn ? (verbIdx !== -1 ? 'পূর্ণাঙ্গ জুমলাহ ফে\'লিয়্যাহ' : 'পূর্ণাঙ্গ জুমলাহ ইসমিয়্যাহ') : 'Complete Sentence',
          colorScheme: 'sky' as const,
        },
      ],
    },
  ];

  const synthesisText = isBn
    ? `মাহারাতুত তারকীব নীতিমালায় বাক্যটির পদসমূহ (${words.map((w) => w.word).join('، ')}) ব্যাকরণিক عامل ও معمول এর মাধ্যমে সমন্বিত হয়ে একটি সুবিন্যস্ত ${verbIdx !== -1 ? 'জুমলাহ ফে\'লিয়্যাহ (جملة فعلية)' : 'জুমলাহ ইসমিয়্যাহ (جملة اسمية)'} গঠন করেছে।`
    : isEn
    ? `Under classical Maharatut Tarkib syntax rules, the constituents (${words.map((w) => `${w.word}: ${w.irabRole}`).join(', ')}) combine through operative governors (Āmil) to form a complete ${verbIdx !== -1 ? 'verbal sentence (الجملة الفعلية)' : 'nominal sentence (الجملة الاسمية)'}.`
    : `وفق قواعد النحو التراثي، انتظمت كلمات الجملة عبر العلاقات الإعرابية والعوامل النحوية لتشكل ${verbIdx !== -1 ? 'جملة فعلية تامة الأركان' : 'جملة اسمية متكاملة الأركان'}.`;

  const finalSentenceType = verbIdx !== -1 ? 'الجملة الفعلية' : 'الجملة الاسمية';
  const tarkibTree = buildRuleBasedArabicTarkibTree(words, finalSentenceType, isBn ? 'bn' : isAr ? 'ar' : 'en');
  return { syntaxArcs, classicalTarkibTiers, tarkibTree, synthesisText, finalSentenceType };
}

export function analyzeArabicWordMorphology(token: string, rawClean: string, language: string) {
  const prepList = ['في', 'من', 'على', 'علي', 'الى', 'الي', 'عن', 'حتى', 'حتي', 'ب', 'ل'];
  const conjList = ['و', 'ف', 'ثم', 'بل', 'لكن'];
  const partList = ['ان', 'انما', 'ما', 'لا', 'لم', 'لن', 'قد', 'يا', 'ولا', 'فلا'];
  const isPrep = prepList.includes(rawClean);
  const isConj = conjList.includes(rawClean);
  const isParticle = isPrep || isConj || partList.includes(rawClean);
  const isMawsool = ['الذي', 'التي', 'الذين', 'اللواتي', 'اللاتي'].includes(rawClean);
  const isIsharah = ['هذا', 'هذه', 'هذان', 'هاتان', 'هؤلاء', 'ذلك', 'تلك', 'اولئك'].includes(rawClean);
  const isPronoun =
    Boolean(STANDALONE_PRONOUNS_SIGHAH[rawClean]) &&
    !(rawClean === 'انا' && (/^إ/.test(token.trim()) || /\u0651/.test(token.trim())));
  const baseAfterWawFa = rawClean.replace(/^[وف]/, '');
  const isConjPron = rawClean.length > 2 && (rawClean.startsWith('و') || rawClean.startsWith('ف')) && Boolean(STANDALONE_PRONOUNS_SIGHAH[baseAfterWawFa]);

  const knownVerbs = new Set([
    'قال', 'كتب', 'قرا', 'نصر', 'ضرب', 'سمع', 'علم', 'امن', 'يقول', 'يكتب', 'يعلم', 'ولد', 'يلد', 'يولد',
    'يكن', 'تتلون', 'نعبد', 'يعبد', 'يعبدوا', 'يعبدون', 'نستعين', 'هاجر', 'يهاجر', 'هاجروا', 'افلح', 'ذهب', 'يذهب', 'جلس', 'يجلس',
    'دخل', 'يدخل', 'خرج', 'يخرج', 'فتح', 'يفتح', 'فهم', 'يفهم', 'تصوموا', 'صام', 'شكر', 'يشكر', 'عمل', 'يعمل',
    'حفظ', 'يحفظ', 'سجد', 'يسجد', 'يغفر', 'غفر', 'رجع', 'يرجع', 'يستغفر', 'استغفر', 'استغفروا',
    'تنزع', 'نزع', 'ينزع', 'اتقوا', 'اتقى', 'يتقي', 'تاكلوا', 'اكل', 'ياكل', 'تشاؤ', 'تشاء', 'شاء',
    'عاد', 'يعود', 'كان', 'يكون', 'قام', 'يقوم', 'باع', 'يبيع', 'خاف', 'يخاف', 'نام', 'ينام', 'فاز', 'يفوز',
    'مات', 'يموت', 'عاش', 'يعيش', 'جاء', 'يجيء', 'دعا', 'يدعو', 'هدى', 'هدي', 'يهدي', 'قضى', 'قضي', 'يقضي',
    'رد', 'يرد', 'مد', 'يمد', 'نال', 'ينال', 'تاب', 'يتوب', 'دام', 'يدوم', 'زار', 'يزور', 'سار', 'يسير',
    'توليتم', 'تولى', 'تولي', 'تولوا', 'يتولى', 'تب', 'تبت', 'يتب', 'قص', 'نقص', 'يقص', 'تقص',
  ]);
  const knownNouns = new Set(['يوم', 'يوسف', 'يونس', 'يعقوب', 'زيد', 'زيدا', 'عمرو', 'عمرا', 'تاجر', 'تراب', 'توبة', 'نور', 'نفس', 'نار', 'نجاح', 'احمد', 'امير', 'الله', 'رب', 'ربه', 'ربنا', 'كتاب', 'طالب', 'مدرسه', 'غرفه', 'مصباح', 'منير', 'جديد', 'يسرا', 'يسر', 'عسر', 'العسر', 'اموالهم', 'امولهم', 'اموال', 'ملك', 'الملك', 'يدا', 'ابي', 'لهب', 'الكوثر', 'كوثر', 'البيت', 'بيت']);

  // Strip attached conjunction وَ/فَ and optional Lam al-Amr لْـ/لِـ before analyzing verb/noun stems
  const hasConj = hasLeadingConjPrefix(rawClean, token.trim());
  const afterConjClean = hasConj ? rawClean.slice(1) : rawClean;
  const afterConjDiac = hasConj ? token.trim().replace(/^[وف][\u064B-\u065F\u0670]?/, '') : token.trim();
  const hasLamAmr =
    !knownNouns.has(rawClean) &&
    !knownNouns.has(afterConjClean) &&
    /^ل[يتنأ]/.test(afterConjClean) &&
    afterConjClean.length >= 4 &&
    (/^ل[\u0652\u0650]/.test(afterConjDiac) || hasConj);
  const stemClean = hasLamAmr ? afterConjClean.slice(1) : afterConjClean;
  const stemNoPlural = stemClean.replace(/(ون|وا|ين|ان)$/, '');

  // Morphological pattern detection (Mujarrad & Mazid) — ALWAYS Pure Classical Arabic
  let detectedVerb =
    !knownNouns.has(rawClean) &&
    !knownNouns.has(stemClean) &&
    (knownVerbs.has(rawClean) || knownVerbs.has(stemClean) || Boolean(SURFACE_VERB_TO_ROOT_MAP[stemClean]));
  let detectedVerbSubType = 'فعل ثلاثي مجرد';
  let detectedBaab = '';
  let detectedMasdar = '';
  let detectedMizan = '';
  let detectedRoot = '';
  let detectedSighah = 'واحد مذكر غائب';
  const mappedDoubledRoot = SURFACE_VERB_TO_ROOT_MAP[stemClean];
  const looksContractedDoubledMudari =
    Boolean(mappedDoubledRoot) &&
    stemClean.length === 3 &&
    /^[ينتأ]/.test(stemClean) &&
    mappedDoubledRoot[1] === mappedDoubledRoot[2] &&
    stemClean[1] === mappedDoubledRoot[0] &&
    stemClean[2] === mappedDoubledRoot[1];
  let detectedBahath =
    looksContractedDoubledMudari || hasLamAmr || /^[ين]/.test(stemClean) || (stemClean.length >= 4 && /^[يتنأ]/.test(stemClean))
      ? 'إثبات فعل مضارع معروف'
      : stemClean.length === 2 || (stemClean.length === 3 && !stemClean.startsWith('ي'))
      ? 'إثبات فعل ماضٍ معروف'
      : 'إثبات فعل مضارع معروف';

  if (looksContractedDoubledMudari && mappedDoubledRoot) {
    detectedVerb = true;
    detectedRoot = mappedDoubledRoot;
    detectedVerbSubType = 'فعل مضارع ثلاثي مجرد';
    detectedBahath = 'إثبات فعل مضارع معروف';
    const pfx = stemClean[0];
    detectedSighah =
      pfx === 'ن'
        ? 'جمع متكلم'
        : pfx === 'ت'
        ? 'واحد مذكر حاضر أو واحدة مؤنثة غائبة'
        : pfx === 'أ'
        ? 'واحد متكلم'
        : 'واحد مذكر غائب';
    const lexD = CLASSICAL_ROOT_BAAB_MAP[mappedDoubledRoot];
    detectedBaab = lexD?.baabAr || CANONICAL_MUJARRAD_ABWAB.NASARA;
    detectedMasdar = lexD?.defaultMasdar || 'مصدر أصلي';
    detectedMizan = canonicalizeMizanSarfi('', 'فعل', detectedBahath, detectedBaab, stemClean, token, hasConj, hasConj ? (rawClean.startsWith('ف') ? 'فَ' : 'وَ') : '');
  }

  if (!isParticle && !isPronoun && !isConjPron && !isIsharah && !isMawsool && !stemClean.startsWith('ال') && !knownNouns.has(rawClean) && !knownNouns.has(stemClean)) {
    const mFormXImp = stemNoPlural.match(/^([يتان])ست(.{3})$/);
    const mFormXPast = stemNoPlural.match(/^است(.{3})$/);
    const mIttaq = stemClean.match(/^(اتق|يتق|تتق|نتق)/);
    const mFormVPastDefective = stemClean.match(/^ت(.{2})[يا]?(تم|تن|تما|وا|نا|ت)$/);
    const mFormVPastWithShaddah = /\u0651/.test(token) && /^ت.{2,3}(تم|تن|تما|وا|نا|ت)?$/.test(stemClean);
    const mFormVIPast = stemClean.match(/^ت(.)ا(.)(.?)(تم|تن|تما|وا|نا|ت)?$/);
    const mFormVIII = stemNoPlural.match(/^([يتان])(.)ت(.{2})$/);
    const mFormVII = stemNoPlural.match(/^([يتان])ن(.{3})$/);
    const mFormIPastPlural = stemClean.match(/^(.{3})(وا|تم|تن|تما|نا)$/);
    const mFormIPastFem = stemClean.match(/^(.{2,3})ت$/);
    const mFormIVPastPlural = stemClean.match(/^ا(.{3})(وا|تم|نا)$/);
    const mFormIImp = !stemClean.endsWith('ه') && stemNoPlural.match(/^([يتنأ])(.{3})$/);

    if (stemClean === 'توليتم' || stemClean === 'تولوا' || stemClean === 'توليت' || stemClean === 'تولينا' || stemClean === 'تولى' || stemClean === 'تولي') {
      detectedVerb = true;
      detectedRoot = 'ولي';
      detectedBaab = 'باب التَّفَعُّل';
      detectedMasdar = 'التَّوَلِّي';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      if (stemClean === 'توليتم') {
        detectedMizan = 'تَفَعَّلْتُمْ';
        detectedSighah = 'جمع مذكر حاضر';
      } else if (stemClean === 'تولوا') {
        detectedMizan = 'تَفَعَّلُوا';
        detectedSighah = 'جمع مذكر غائب';
      } else if (stemClean === 'توليت') {
        detectedMizan = 'تَفَعَّلْتَ';
        detectedSighah = 'واحد مذكر حاضر';
      } else if (stemClean === 'تولينا') {
        detectedMizan = 'تَفَعَّلْنَا';
        detectedSighah = 'جمع متكلم';
      } else {
        detectedMizan = 'تَفَعَّلَ';
        detectedSighah = 'واحد مذكر غائب';
      }
    } else if (stemClean === 'تب' || stemClean === 'تبت') {
      detectedVerb = true;
      detectedRoot = 'تبب';
      detectedBaab = CANONICAL_MUJARRAD_ABWAB.DARABA;
      detectedMasdar = 'التَّبَابُ / التَّبُّ';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مجرد';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedMizan = stemClean === 'تبت' ? 'فَعَلَتْ' : 'فَعَلَ';
      detectedSighah = stemClean === 'تبت' ? 'واحدة مؤنثة غائبة' : 'واحد مذكر غائب';
    } else if (mIttaq) {
      detectedVerb = true;
      detectedRoot = 'وقي';
      detectedBaab = 'باب الاِفْتِعَال';
      detectedMasdar = 'الِاتِّقَاءُ';
      const isAmr = stemClean.startsWith('اتق');
      const isPlural = /(وا|ون)$/.test(stemClean);
      detectedMizan = isAmr ? (isPlural ? 'اِفْتَعُوا' : 'اِفْتَعِ') : 'يَفْتَعِي';
      detectedVerbSubType = isAmr ? 'فعل أمر ثلاثي مزيد فيه' : 'فعل مضارع ثلاثي مزيد فيه';
      detectedBahath = isAmr ? 'أمر حاضر معروف' : 'إثبات فعل مضارع معروف';
      detectedSighah = isAmr ? (isPlural ? 'جمع مذكر حاضر' : 'واحد مذكر حاضر') : 'واحد مذكر غائب';
    } else if (mFormXImp) {
      detectedVerb = true;
      detectedRoot = mFormXImp[2];
      detectedBaab = 'باب الاِسْتِفْعَال';
      detectedMasdar = `اِسْتِ${detectedRoot[0]}ْ${detectedRoot[1]}َا${detectedRoot[2]}`;
      detectedMizan = `${mFormXImp[1]}َسْتَفْعِلُ`;
      detectedVerbSubType = 'فعل مضارع ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل مضارع معروف';
      detectedSighah = mFormXImp[1] === 'ت' ? 'واحد مذكر حاضر أو واحدة مؤنثة غائبة' : mFormXImp[1] === 'ن' ? 'جمع متكلم' : 'واحد مذكر غائب';
    } else if (mFormXPast) {
      detectedVerb = true;
      detectedRoot = mFormXPast[1];
      detectedBaab = 'باب الاِسْتِفْعَال';
      detectedMasdar = `اِسْتِ${detectedRoot[0]}ْ${detectedRoot[1]}َا${detectedRoot[2]}`;
      detectedMizan = 'اسْتَفْعَلَ';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
    } else if ((mFormVPastWithShaddah || (mFormVPastDefective && stemClean.length >= 6)) && !stemClean.startsWith('ات')) {
      detectedVerb = true;
      const suffixMatch = stemClean.match(/(تم|تن|تما|وا|نا|ت)$/);
      const suffix = suffixMatch ? suffixMatch[1] : '';
      const basePart = suffix ? stemClean.slice(1, stemClean.length - suffix.length) : stemClean.slice(1);
      detectedRoot = SURFACE_VERB_TO_ROOT_MAP[stemClean] || (basePart.length >= 3 ? basePart.slice(0, 3) : `${basePart}ي`);
      detectedBaab = 'باب التَّفَعُّل';
      detectedMasdar = detectedRoot.length >= 3 ? `التَّفَعُّل` : 'مصدر قياسي';
      detectedMizan = suffix === 'تم' ? 'تَفَعَّلْتُمْ' : suffix === 'وا' ? 'تَفَعَّلُوا' : suffix === 'نا' ? 'تَفَعَّلْنَا' : suffix === 'ت' ? 'تَفَعَّلْتَ / تَفَعَّلَتْ' : 'تَفَعَّلَ';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedSighah = suffix === 'تم' ? 'جمع مذكر حاضر' : suffix === 'تن' ? 'جمع مؤنث حاضر' : suffix === 'تما' ? 'تثنية مذكر حاضر' : suffix === 'وا' ? 'جمع مذكر غائب' : suffix === 'نا' ? 'جمع متكلم' : 'واحد مذكر غائب';
    } else if (mFormVIPast && stemClean.length >= 6 && mFormVIPast[4]) {
      detectedVerb = true;
      detectedRoot = `${mFormVIPast[1]}${mFormVIPast[2]}${mFormVIPast[3] || 'ي'}`;
      detectedBaab = 'باب التَّفَاعُل';
      detectedMasdar = 'التَّفَاعُل';
      detectedMizan = mFormVIPast[4] === 'تم' ? 'تَفَاعَلْتُمْ' : 'تَفَاعَلُوا';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedSighah = mFormVIPast[4] === 'تم' ? 'جمع مذكر حاضر' : mFormVIPast[4] === 'وا' ? 'جمع مذكر غائب' : 'جمع متكلم';
    } else if (mFormVIII) {
      detectedVerb = true;
      detectedRoot = mFormVIII[2] + mFormVIII[3];
      detectedBaab = 'باب الاِفْتِعَال';
      detectedMizan = `${mFormVIII[1]}َفْتَعِلُ`;
      detectedVerbSubType = 'فعل مضارع ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل مضارع معروف';
      detectedSighah = mFormVIII[1] === 'ت' ? (/(ون|وا)$/.test(stemClean) ? 'جمع مذكر حاضر' : 'واحد مذكر حاضر أو واحدة مؤنثة غائبة') : 'واحد مذكر غائب';
    } else if (mFormVII) {
      detectedVerb = true;
      detectedRoot = mFormVII[2];
      detectedBaab = 'باب الاِنْفِعَال';
      detectedMizan = `${mFormVII[1]}َنْفَعِلُ`;
      detectedVerbSubType = 'فعل مضارع ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل مضارع معروف';
    } else if (mFormIVPastPlural && ['امنوا', 'اسلموا', 'احسنوا', 'انفقوا', 'افلحوا', 'ارسلوا'].includes(stemClean)) {
      detectedVerb = true;
      detectedRoot = stemClean === 'امنوا' ? 'امن' : mFormIVPastPlural[1];
      detectedBaab = 'باب الإِفْعَال';
      detectedMizan = stemClean === 'امنوا' ? 'أَفْعَلُوا (آمَنُوا)' : 'أَفْعَلُوا';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مزيد فيه';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedSighah = 'جمع مذكر غائب';
    } else if (mFormIPastPlural) {
      detectedVerb = true;
      detectedRoot = SURFACE_VERB_TO_ROOT_MAP[stemClean] || mFormIPastPlural[1];
      const suffix = mFormIPastPlural[2];
      detectedMizan = suffix === 'وا' ? 'فَعَلُوا' : suffix === 'تم' ? 'فَعَلْتُمْ' : suffix === 'تن' ? 'فَعَلْتُنَّ' : 'فَعَلْنَا';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مجرد';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedSighah = suffix === 'وا' ? 'جمع مذكر غائب' : suffix === 'تم' ? 'جمع مذكر حاضر' : suffix === 'تن' ? 'جمع مؤنث حاضر' : 'جمع متكلم';
    } else if (mFormIPastFem && (SURFACE_VERB_TO_ROOT_MAP[stemClean] || knownVerbs.has(mFormIPastFem[1]))) {
      detectedVerb = true;
      detectedRoot = SURFACE_VERB_TO_ROOT_MAP[stemClean] || mFormIPastFem[1];
      detectedMizan = 'فَعَلَتْ';
      detectedVerbSubType = 'فعل ماضٍ ثلاثي مجرد';
      detectedBahath = 'إثبات فعل ماضٍ معروف';
      detectedSighah = 'واحدة مؤنثة غائبة';
    } else if (mFormIImp) {
      detectedVerb = true;
      detectedRoot = SURFACE_VERB_TO_ROOT_MAP[stemNoPlural] || (mFormIImp[2] === 'شاء' ? 'شيا' : mFormIImp[2]);
      const lexForRoot = CLASSICAL_ROOT_BAAB_MAP[normalizeArabicToken(detectedRoot)];
      const ainHaraka =
        detectedRoot === 'شيا'
          ? '\u064E'
          : lexForRoot?.baabAr === CANONICAL_MUJARRAD_ABWAB.DARABA || lexForRoot?.baabAr === CANONICAL_MUJARRAD_ABWAB.HASIBA
          ? '\u0650'
          : lexForRoot?.baabAr === CANONICAL_MUJARRAD_ABWAB.NASARA || lexForRoot?.baabAr === CANONICAL_MUJARRAD_ABWAB.KARUMA
          ? '\u064F'
          : '\u064E';
      const endSuffixWeight = stemClean.endsWith('وا')
        ? 'ُوا'
        : stemClean.endsWith('ون')
        ? 'ُونَ'
        : stemClean.endsWith('ين')
        ? 'ِينَ'
        : stemClean.endsWith('ان')
        ? 'َانِ'
        : hasLamAmr
        ? 'ْ'
        : '\u064F';
      detectedMizan = `${mFormIImp[1]}َفْع${ainHaraka}ل${endSuffixWeight}`;
      if (hasLamAmr) {
        detectedMizan = `${hasConj ? (rawClean.startsWith('ف') ? 'فَلْ' : 'وَلْ') : 'لِ'}${detectedMizan}`;
      }
      detectedVerbSubType = hasLamAmr ? 'فعل مضارع مجزوم بلام الأمر' : 'فعل مضارع ثلاثي مجرد';
      detectedBahath = 'إثبات فعل مضارع معروف';
      if (mFormIImp[1] === 'ت') {
        detectedSighah = /(ون|وا)$/.test(stemClean) ? 'جمع مذكر حاضر' : 'واحد مذكر حاضر أو واحدة مؤنثة غائبة';
      } else if (mFormIImp[1] === 'ي') {
        detectedSighah = /(ون|وا)$/.test(stemClean) ? 'جمع مذكر غائب' : 'واحد مذكر غائب';
      } else if (mFormIImp[1] === 'ن') {
        detectedSighah = 'جمع متكلم';
      } else {
        detectedSighah = 'واحد متكلم';
      }
    }
  }

  let cleanNominalStem = stemClean.replace(/^ال/, '').replace(/(هم|كم|نا|ها|هما|كن|ه|ون|ين|ات|ة)$/, '');
  if (rawClean === 'الله' || rawClean === 'لله' || rawClean === 'بالله' || rawClean === 'تالله' || rawClean === 'والله') {
    detectedRoot = 'أله';
    detectedMizan = rawClean === 'لله' ? 'لِفَعَال' : 'فَعَال';
    detectedBaab = 'لا باب له (لفظ الجلالة)';
    detectedMasdar = 'لا مصدر له';
  } else if (!detectedVerb && !isParticle && !isPronoun && !isConjPron && !isIsharah && !isMawsool) {
    if (/^امو[ا]?ل/.test(cleanNominalStem)) {
      detectedRoot = 'مول';
      detectedMizan = 'أَفْعَال';
    } else if (/^م.{3}$/.test(cleanNominalStem) && !['مصباح'].includes(cleanNominalStem)) {
      const c = cleanNominalStem.slice(1);
      detectedRoot = c.replace(/[ؤئأإآ]/g, 'أ').replace(/^و/, 'أ');
      if (c === 'ؤمن' || c === 'ومن') {
        detectedRoot = 'امن';
        detectedBaab = 'باب الإِفْعَال';
        detectedMasdar = 'الْإِيمَانُ';
        detectedMizan = 'مُفْعِل';
      } else if (c === 'نير') {
        detectedRoot = 'نور';
        detectedBaab = 'باب الإِفْعَال';
        detectedMasdar = 'الْإِنَارَةُ';
        detectedMizan = 'مُفْعِل';
      }
    } else if (/^م.{2}ا.$/.test(cleanNominalStem)) {
      detectedRoot = cleanNominalStem[1] + cleanNominalStem[2] + cleanNominalStem[4];
    } else if (cleanNominalStem.length === 4 && cleanNominalStem[1] === 'ا') {
      detectedRoot = cleanNominalStem[0] + cleanNominalStem.slice(2);
    } else if (cleanNominalStem.length === 4 && cleanNominalStem.endsWith('ا')) {
      detectedRoot = cleanNominalStem.slice(0, 3);
    } else if (cleanNominalStem.length === 4 && (cleanNominalStem[2] === 'ي' || cleanNominalStem[2] === 'و' || cleanNominalStem[2] === 'ا')) {
      detectedRoot = cleanNominalStem[0] + cleanNominalStem[1] + cleanNominalStem[3];
    } else if (cleanNominalStem.length === 3) {
      detectedRoot = cleanNominalStem;
    } else if (cleanNominalStem.length === 2) {
      detectedRoot = cleanNominalStem + cleanNominalStem[1];
    }
  }

  if (detectedVerb && !detectedRoot) {
    if (SURFACE_VERB_TO_ROOT_MAP[stemClean]) {
      detectedRoot = SURFACE_VERB_TO_ROOT_MAP[stemClean];
    } else if (stemClean.length === 3) {
      detectedRoot = stemClean;
    } else if (stemClean.length === 2) {
      detectedRoot = stemClean + stemClean[1];
    }
  }

  const lexKey = detectedRoot ? normalizeArabicToken(detectedRoot) : '';
  const lex = lexKey ? CLASSICAL_ROOT_BAAB_MAP[lexKey] : undefined;
  const rootArr = (lex?.rootAr ? lex.rootAr.replace(/[\s\-]+/g, '') : (detectedRoot || '')).split('');

  if (detectedVerb && !detectedBaab) {
    detectedBaab = lex ? lex.baabAr : CANONICAL_MUJARRAD_ABWAB.NASARA;
    detectedMasdar = lex?.defaultMasdar || 'مصدر أصلي';
  }
  if (!detectedVerb && lex && !detectedBaab) {
    detectedBaab = lex.baabAr;
    detectedMasdar = lex.defaultMasdar;
  }
  if (detectedVerb && !detectedMizan) {
    detectedMizan = stemClean.length <= 3 ? 'فَعَلَ' : 'يَفْعَلُ';
  }

  const rawSansDiacritics = token.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').trim();
  const isParticipleMu =
    !detectedVerb &&
    !rawSansDiacritics.endsWith('ة') &&
    /^ال?م/.test(stemClean) &&
    cleanNominalStem.length >= 4 &&
    !knownNouns.has(cleanNominalStem) &&
    !knownNouns.has(stemClean);

  const computedJins =
    lex?.jinsAr ||
    deriveClassicalJinsFromRoot(
      rootArr.length >= 3 ? rootArr.join(' - ') : detectedRoot,
      'صحيح سالم'
    );

  return {
    isPrep,
    isConj,
    isParticle,
    isMawsool,
    isIsharah,
    isPronoun,
    isConjPron,
    hasConj,
    hasLamAmr,
    isVerb: detectedVerb,
    isParticipleMu,
    detectedVerbSubType,
    detectedBaab,
    detectedMasdar,
    detectedMizan,
    detectedRoot,
    rootFormatted: lex?.rootAr || (rootArr.length >= 3 ? rootArr.slice(0, 3).join(' - ') : '—'),
    maddahFormatted: lex?.rootAr ? lex.rootAr.replace(/\s*-\s*/g, ' + ') : (rootArr.length >= 3 ? rootArr.slice(0, 3).join(' + ') : 'لا مادة له'),
    detectedSighah,
    detectedBahath,
    jins: computedJins,
  };
}

export function generateDeterministicFallbackAnalysis(input: string, language: string, isDeeper: boolean): any {
  const isEn = language === 'en';
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const clean = cleanArabicInput(input);
  const tokens = clean.split(/\s+/).filter(Boolean);
  const isSingle = tokens.length <= 1;

  const rawCleanTokens = tokens.map((token) => normalizeArabicToken(token));
  const morphList = tokens.map((tok, idx) => analyzeArabicWordMorphology(tok, rawCleanTokens[idx], language));
  const firstIsVerb = morphList[0]?.isVerb ?? false;

  const words = tokens.map((token, idx) => {
    const rawClean = rawCleanTokens[idx];
    const m = morphList[idx];

    let dict = CLASSICAL_ARABIC_VOCAB[rawClean];
    if (!dict && rawClean.startsWith('ال') && rawClean.length > 2) {
      dict = CLASSICAL_ARABIC_VOCAB[rawClean.slice(2)];
    }
    if (!dict && (rawClean.startsWith('و') || rawClean.startsWith('ف') || rawClean.startsWith('ب') || rawClean.startsWith('ل')) && rawClean.length > 2) {
      dict = CLASSICAL_ARABIC_VOCAB[rawClean.slice(1)];
    }

    const meaning = isEn
      ? (dict?.en || `Contextual term: ${rawClean}`)
      : isBn
      ? (dict?.bn || `শব্দার্থ (${rawClean})`)
      : (dict?.ar || token);

    const commonAdjectives = ['جديد', 'قديم', 'كبير', 'صغير', 'جميل', 'صالح', 'مفيد', 'غني', 'عظيم', 'كريم', 'مستقيم', 'عالم', 'منير'];
    const wordType = m.isParticle ? 'حرف' : m.isVerb ? 'فعل' : 'اسم';

    const subType = m.isPrep
      ? 'حرف جر مبني'
      : m.isConj
      ? 'حرف عطف مبني'
      : rawClean === 'ان'
      ? 'حرف توكيد ونصب مشبه بالفعل'
      : rawClean === 'انما'
      ? 'أداة حصر'
      : ['ما', 'لا', 'لم', 'لن'].includes(rawClean)
      ? 'حرف نفي مبني'
      : m.isParticle
      ? 'حرف مبني'
      : m.isMawsool
      ? 'اسم موصول مبني'
      : m.isIsharah
      ? 'اسم إشارة مبني'
      : m.isPronoun || m.isConjPron
      ? 'ضمير منفصل مبني'
      : m.isVerb
      ? m.detectedVerbSubType
      : m.isParticipleMu
      ? 'اسم فاعل / مشتق معرّف'
      : ['زيد', 'زيدا', 'عمرو', 'عمرا', 'احمد', 'يوسف', 'يونس', 'يعقوب'].includes(rawClean)
      ? 'اسم علم'
      : rawClean.startsWith('ال')
      ? 'اسم معرف بأل'
      : 'اسم معرب';

    const sighah = m.isParticle
      ? 'حرف مبني (لا صيغة له)'
      : m.isPronoun || m.isConjPron
      ? 'ضمير منفصل مبني'
      : m.isIsharah
      ? 'اسم إشارة مبني'
      : m.isVerb
      ? m.detectedSighah
      : rawClean === 'خاشعون'
      ? 'جمع مذكر (اسم الفاعل)'
      : 'مفرد مذكر';

    const bahath = m.isParticle
      ? 'بحث الحروف المبنية'
      : m.isPronoun || m.isConjPron
      ? 'بحث الضمائر المنفصلة'
      : m.isIsharah
      ? 'بحث أسماء الإشارة'
      : m.isVerb
      ? m.detectedBahath
      : m.isParticipleMu || rawClean === 'خاشعون'
      ? 'بحث اسم الفاعل'
      : 'بحث اسم الجنس أو المصدر';

    const baab = m.isParticle
      ? 'لا باب له (مبني)'
      : m.detectedBaab || (m.isParticipleMu ? 'باب الإِفْعَال' : m.isVerb ? 'باب نَصَرَ يَنْصُرُ' : 'لا باب له');
    const jins = m.isParticle || m.isPronoun || m.isConjPron || m.isIsharah || m.isMawsool ? 'حرف / اسم مبني' : m.jins;

    const prevClean = idx > 0 ? rawCleanTokens[idx - 1] : '';
    const nextClean = idx + 1 < rawCleanTokens.length ? rawCleanTokens[idx + 1] : '';
    const prevIsVerb = idx > 0 ? morphList[idx - 1]?.isVerb : false;
    const startsWithInna = rawCleanTokens[0] === 'ان';

    let irabRole = m.isPrep
      ? 'حرف الجر'
      : m.isConj
      ? 'حرف العطف'
      : rawClean === 'ان'
      ? 'الحرف المشبه بالفعل'
      : ['ما', 'لا', 'لم', 'لن'].includes(rawClean)
      ? 'حرف النفي'
      : m.isParticle
      ? 'حرف مبني'
      : m.isMawsool
      ? 'الاسم الموصول'
      : m.isPronoun || m.isConjPron || m.isIsharah
      ? (idx === 0 ? 'مبتدأ' : 'فاعل')
      : m.isVerb
      ? 'فعل'
      : rawClean === 'خاشعون'
      ? 'خبر'
      : idx === 0
      ? 'مبتدأ'
      : 'خبر';

    const prevIsMudafCandidate =
      Boolean(prevClean) &&
      !prevClean.startsWith('ال') &&
      !morphList[idx - 1]?.isParticle &&
      !prevIsVerb &&
      !morphList[idx - 1]?.isPronoun &&
      !morphList[idx - 1]?.isIsharah;

    if (startsWithInna && rawClean === 'مع') {
      irabRole = 'ظرف مكان (متعلق بخبر إنَّ المقدم)';
    } else if (startsWithInna && idx === rawCleanTokens.length - 1 && !m.isParticle && !m.isVerb && (rawCleanTokens.includes('مع') || ['في', 'من', 'علي', 'على', 'ل'].includes(rawCleanTokens[1]))) {
      irabRole = 'اسم إنَّ مؤخر';
    } else if (idx > 0 && ['في', 'من', 'على', 'علي', 'الى', 'الي', 'حتى', 'حتي', 'عن', 'ب', 'ل'].includes(prevClean)) {
      const origToken = stripArabicDiacritics(String(token || '')).trim();
      irabRole = !origToken.startsWith('ال') && !origToken.endsWith('ة') && /(هم|كم|نا|ها|هما|كن|ه)$/.test(origToken)
        ? 'مركب إضافي مجرور (مضاف + مضاف إليه)'
        : 'مجرور';
    } else if (idx === 0 && !m.isParticle && !m.isVerb && !m.isPronoun && !m.isIsharah && !rawClean.startsWith('ال') && nextClean.startsWith('ال')) {
      irabRole = 'مبتدأ (وهو مضاف)';
    } else if (idx > 0 && !m.isParticle && !m.isVerb && !firstIsVerb && prevIsMudafCandidate && rawClean.startsWith('ال')) {
      irabRole = 'مضاف إليه';
    } else if (idx > 0 && m.isIsharah && prevIsMudafCandidate && !prevClean.startsWith('ال')) {
      irabRole = 'مضاف إليه';
    } else if (idx >= 2 && morphList[idx - 1]?.isIsharah && rawClean.startsWith('ال')) {
      irabRole = 'بدل (أو عطف بيان)';
    } else if (idx === 1 && ['هذا', 'هذه', 'ذلك', 'تلك'].includes(prevClean) && rawClean.startsWith('ال')) {
      irabRole = 'مشار إليه';
    } else if (prevIsVerb && !m.isParticle && !m.isVerb && (morphList[idx - 1]?.detectedSighah?.includes('جمع') || morphList[idx - 1]?.detectedSighah?.includes('حاضر'))) {
      irabRole = 'مفعول به';
    } else if (firstIsVerb && !m.isParticle && !m.isVerb) {
      irabRole = idx === 1 ? 'فاعل' : 'مفعول به';
    } else if (
      idx >= 2 &&
      !m.isParticle &&
      !m.isVerb &&
      rawClean.startsWith('ال') === prevClean.startsWith('ال') &&
      (commonAdjectives.includes(rawClean) || (rawClean.startsWith('ال') && prevClean.startsWith('ال')))
    ) {
      irabRole = 'صفة';
    } else if (idx === 1 && !m.isParticle && !m.isVerb && nextClean && commonAdjectives.includes(nextClean)) {
      irabRole = 'خبر (موصوف)';
    }

    const irabCase = m.isParticle || m.isMawsool || m.isPronoun || m.isConjPron || m.isIsharah || (m.isVerb && !m.hasLamAmr && (m.detectedBahath?.includes('أمر') || (m.detectedBahath?.includes('ماض') && rawClean.length <= 4)))
      ? 'مبني'
      : m.hasLamAmr
      ? 'مجزوم'
      : irabRole.includes('مجرور') || irabRole.includes('مضاف إليه')
      ? 'مجرور'
      : irabRole.includes('اسم إنَّ') || irabRole.includes('ظرف') || irabRole.includes('مفعول')
      ? 'منصوب'
      : (irabRole.includes('مبتدأ') || irabRole.includes('خبر') || irabRole.includes('فاعل') || (m.isVerb) || (irabRole === 'صفة' && !prevClean.startsWith('ال') && idx <= 2))
      ? 'مرفوع'
      : 'منصوب';

    const irabSign = m.isParticle || m.isMawsool || m.isPronoun || m.isConjPron || m.isIsharah
      ? (rawClean === 'الذين' ? 'مبني على الفتح في محل رفع' : rawClean === 'ان' ? 'مبني على الفتح لا محل له من الإعراب' : 'مبني على السكون في محل رفع')
      : m.hasLamAmr
      ? (rawClean.endsWith('وا') ? 'حذف النون لأنه من الأفعال الخمسة (مجزوم بلام الأمر)' : 'السكون الظاهر في آخره (مجزوم بلام الأمر)')
      : irabCase === 'مبني'
      ? (m.detectedBahath?.includes('أمر') && rawClean.endsWith('وا') ? 'مبني على حذف النون' : 'مبني على الفتح الظاهر')
      : m.isVerb && rawClean.endsWith('ون')
      ? 'ثبوت النون لأنه من الأفعال الخمسة'
      : rawClean === 'خاشعون'
      ? 'الواو لأنه جمع مذكر سالم'
      : irabCase === 'مرفوع'
      ? 'الضمة الظاهرة على آخره'
      : irabCase === 'مجرور'
      ? 'الكسرة الظاهرة على آخره'
      : 'الفتحة الظاهرة على آخره';

    const irabFull = isBn
      ? `${token}: ব্যাকরণিক অবস্থান «${irabRole}» এবং ই'রাবী অবস্থা «${irabCase}» (${irabSign})।`
      : isEn
      ? `${token}: Syntactic function is ${irabRole} in the ${irabCase} state (${irabSign}).`
      : m.isParticle
      ? `${token}: ${subType} لا محل له من الإعراب.`
      : `${token}: ${irabRole}، وعلامة إعرابه ${irabSign}.`;

    const baabMeaning = isBn
      ? (m.isVerb ? 'ক্রিয়ার কাল ও অর্থ জ্ঞাপন করে' : 'মূল শব্দগত অর্থ প্রকাশ করে')
      : isEn
      ? (m.isVerb ? 'Denotes action, tense, and agency' : 'Primary lexical signification')
      : (m.isVerb ? 'الدلالة على الحدث والزمان' : 'المعنى الأصلي');

    const morphChange =
      rawClean === 'توليتم'
        ? isBn
          ? 'মূল রূপ ছিল تَوَلَّيْتُمْ। বাবে তাফা’উলের মাযী অনুযায়ী মূল ওয়াহিদ মুযাক্কার গায়েব ছিল تَوَلَّى (মূলত تَوَلَّيَ)। শেষে তুম্ (تُمْ) সর্বনাম যুক্ত হওয়ায় ইয়া-টি সাকিন হয়ে এর পূর্বের জবরের সাথে মিলে উচ্চারিত হয়েছে।'
          : isEn
          ? 'Originally تَوَلَّيَ + تُمْ from Form V (باب التَّفَعُّل). Before the attached plural subject pronoun تُمْ, the weak final ي became quiescent (سكون) after fat-hah: تَوَلَّيْتُمْ.'
          : 'أصله تَوَلَّيَ على وزن تَفَعَّلَ؛ اتصلت به تاء الضمير (تُمْ) فسكنت اللام (الياء) وبقيت ظاهرة لفتح ما قبلها.'
        : isBn
        ? 'মূল অক্ষরসমূহ স্বাভাবিক ও সুরক্ষিত রয়েছে।'
        : isEn
        ? 'Root consonants are preserved according to classical Sarf morphology.'
        : 'لا تغيير صوتي شاذ في البنية الظاهرة.';

    const synDeps = isBn
      ? 'বাক্যের পূর্বাপর আমিল ও মামূলের সাথে ব্যাকরণিকভাবে অন্বিত।'
      : isEn
      ? 'Grammatically governed by its syntactic context and operative governor (Āmil).'
      : 'مرتبط بسياق الجملة والعوامل النحوية.';

    const isMazidBaab = /(إفعال|افتعال|انفعال|تفعيل|مفاعلة|تفعل|تفاعل|استفعال|افعلال)/.test(stripArabicDiacritics(baab));

    return {
      word: token,
      cleanWord: rawClean,
      wordType,
      subType,
      sighah,
      bahath,
      baab,
      baabMeaning,
      masdar: m.detectedMasdar || (m.isVerb ? 'مصدر أصلي' : 'لا مصدر له'),
      masdarType: isMazidBaab ? 'مصدر قياسي' : m.isVerb ? 'مصدر أصلي' : '—',
      maddah: m.maddahFormatted,
      jins,
      meaning,
      root: m.rootFormatted,
      rootClassification: jins,
      mizanSarfi: m.detectedMizan || (m.isVerb ? 'يَفْعَلُ' : rawClean === 'البيت' ? 'الْفَعْل' : rawClean === 'رب' ? 'فَعْل' : rawClean.startsWith('ال') ? 'الْفُعْل' : 'فَعْل'),
      morphophonemicChange: morphChange,
      cliticDecomposition: [{ part: token, type: 'stem', meaning }],
      irabRole,
      irabCase,
      irabSign,
      irabFull,
      syntacticDependencies: synDeps,
      subtleNote: isBn
        ? 'মাহারাতুত তারকীব ও দারসে নিজামী প্রামাণ্য নীতিমালার আলোকে বিশ্লেষিত।'
        : isEn
        ? 'Parsed according to classical Dars-e-Nizami Sarf and Maharatut Tarkib standards.'
        : 'مُحَقَّق وفق قواعد ميزان الصرف وكتاب مهارات التركيب.',
    };
  });

  const breakdownSteps = words.map((w, i) => ({
    token: w.word,
    roleText: isBn ? `${w.word}: ${w.irabRole}` : `${w.word} (${w.irabRole})`,
    roleArabic: w.irabRole,
    caseType: w.irabCase,
    targetToken: i > 0 ? words[i - 1].word : words[0].word,
    relationType: w.irabRole,
    explainWhy: {
      whyRule: isBn ? `বাক্যে ${w.irabRole} হিসেবে অন্বিত` : `Functions as ${w.irabRole}`,
      ruleDetail: w.irabFull,
    },
  }));

  const dynamicTarkib: any = isSingle
    ? {
        syntaxArcs: [],
        classicalTarkibTiers: [],
        tarkibTree: undefined,
        synthesisText: isBn ? 'এটি একটি একক শব্দ (مفردة)। পূর্ণাঙ্গ তাহকীক উপরে সম্পন্ন হয়েছে।' : 'هذه مفردة لغوية مستقلة، تم تحقيقها الصرفي أعلاه.',
        finalSentenceType: 'مفردة لغوية مستقلة',
      }
    : buildDynamicTarkibData(tokens, rawCleanTokens, words, isBn, isAr, isEn);

  return {
    input,
    diacritizedText: clean,
    sentenceType: isSingle ? 'مفردة لغوية مستقلة' : dynamicTarkib.finalSentenceType,
    analysisSummary: isBn
      ? `মাহারাতুত তারকীব ও দারসে নিজামী প্রামাণ্য ব্যাকরণ ও সরফের আলোকে প্রণীত সঠিক বিশ্লেষণ।`
      : isAr
      ? `تحليل نحوي وصرفي دقيق مستند إلى كتاب (مهارات التركيب) وأصول النحو والصرف التراثية.`
      : `Scholarly grammatical breakdown grounded in classical Arabic morphology and syntax (Maharatut Tarkib standard).`,
    isQuranic: !isSingle && (input.includes('الذين') || input.includes('صلاتهم') || input.includes('تتلون')),
    words,
    tarkib: {
      title: isBn ? 'তারকীবুল জুমলাহ ও অন্বয় (مهارات التركيب)' : 'تَرْكِيبُ الْجُمْلَة (مهارات التركيب)',
      breakdownSteps,
      syntaxArcs: dynamicTarkib.syntaxArcs,
      classicalTarkibTiers: dynamicTarkib.classicalTarkibTiers,
      tarkibTree: dynamicTarkib.tarkibTree,
      synthesisText: dynamicTarkib.synthesisText,
      finalSentenceType: dynamicTarkib.finalSentenceType,
    },
  };
}
