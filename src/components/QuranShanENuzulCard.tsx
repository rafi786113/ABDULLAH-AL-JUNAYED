/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Quote, ScrollText } from 'lucide-react';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { QuranReferenceInfo, ShanENuzulInfo, RelatedHadithsInfo, ExplanationLanguage } from '../types/grammar';

interface QuranShanENuzulCardProps {
  quranReference?: QuranReferenceInfo;
  shanENuzul?: ShanENuzulInfo;
  relatedHadiths?: RelatedHadithsInfo;
  language?: ExplanationLanguage;
}

export const QuranShanENuzulCard: React.FC<QuranShanENuzulCardProps> = React.memo(({
  quranReference,
  shanENuzul,
  relatedHadiths,
  language = 'en',
}) => {
  if (!quranReference && !shanENuzul && !relatedHadiths) return null;

  const hasHadiths = Boolean(relatedHadiths?.hadiths && relatedHadiths.hadiths.length > 0);

  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#F7E5B4]/45 via-[#FAF3E3] to-[#FFFDF8] border border-[#DFC075] p-5 sm:p-7 shadow-sm relative overflow-hidden">
      {/* Header Banner: Quranic Identification */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E6DAC0] relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D34] flex items-center justify-center text-white font-bold shadow-sm shrink-0">
            <UploadedBookOpenIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F3D34]" />
              <h3 className={`font-bold text-base sm:text-lg text-[#0F3D34] ${language === 'bn' ? 'font-bengali' : ''}`}>
                {language === 'bn'
                  ? 'পবিত্র কুরআনুল কারীমের আয়াত শনাক্তকরণ'
                  : language === 'ar'
                  ? 'تم التحقق: آية من القرآن الكريم'
                  : 'Holy Quran Verse Identification'}
              </h3>
            </div>
            {quranReference && (
              <p className="text-xs text-[#4F5D57] mt-0.5 flex items-center gap-2 flex-wrap">
                <span className="font-amiri text-sm font-semibold text-[#8C5D0F]" dir="rtl">
                  {quranReference.surahNameArabic}
                </span>
                <span className="text-[#8A948E]">•</span>
                <span className={`font-semibold text-[#14241F] ${language === 'bn' ? 'font-bengali' : ''}`}>
                  {language === 'en'
                    ? (quranReference.surahNameEnglish || quranReference.surahNameBangla)
                    : (quranReference.surahNameBangla || quranReference.surahNameEnglish)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#E8F4EF] border border-[#B6DEC9] text-[#0F3D34] font-mono text-[11px]">
                  {language === 'bn'
                    ? `সূরা নং ${quranReference.surahNumber}, আয়াত নং ${quranReference.ayahNumber}`
                    : language === 'ar'
                    ? `سورة رقم ${quranReference.surahNumber}، الآية ${quranReference.ayahNumber}`
                    : `Surah ${quranReference.surahNumber}, Ayah ${quranReference.ayahNumber}`}
                </span>
              </p>
            )}
          </div>
        </div>

        {quranReference && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#DFC075] text-[#0F3D34] text-xs font-amiri font-bold" dir="rtl">
            <span>﴿ {quranReference.surahNameArabic} : {quranReference.ayahNumber} ﴾</span>
          </div>
        )}
      </div>

      {/* Ayah Snippet if provided */}
      {quranReference?.ayahSnippetArabic && (
        <div className="mb-6 p-4 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-center">
          <p className="font-amiri text-xl sm:text-2xl text-[#14241F] leading-loose" dir="rtl">
            ﴿ {quranReference.ayahSnippetArabic} ﴾
          </p>
        </div>
      )}

      {/* শানে নুযূল (Shan-e-Nuzul / Occasion of Revelation) Section */}
      {shanENuzul && (shanENuzul.narrations?.length > 0 || shanENuzul.generalContext) && (
        <div className="space-y-3.5 relative z-10">
          <div className="flex items-center gap-2 text-[#8C5D0F] font-bold text-sm sm:text-base border-b border-[#E6DAC0] pb-2">
            <Quote className="w-4 h-4 text-[#B47D1E] rotate-180" />
            <h4 className={language === 'bn' ? 'font-bengali' : ''}>
              {shanENuzul.title ||
                (language === 'bn'
                  ? 'এ আয়াতের শানে নুযূল'
                  : language === 'ar'
                  ? 'سبب نزول الآية وسياقها'
                  : 'Occasion of Revelation (Asbab al-Nuzul)')}
            </h4>
            <span className={`text-[11px] px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#8C5D0F] border border-[#DFC075] ml-auto font-normal hidden sm:inline-block ${language === 'bn' ? 'font-bengali' : ''}`}>
              {language === 'bn'
                ? 'তাফসীরভিত্তিক ঐতিহাসিক প্রেক্ষাপট'
                : language === 'ar'
                ? 'السياق التاريخي من كتب التفسير'
                : 'Classical Tafsir Revelation Context'}
            </span>
          </div>

          {shanENuzul.narrations && shanENuzul.narrations.length > 0 ? (
            <div className="space-y-3">
              {shanENuzul.narrations.map((narration, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] hover:border-[#DFC075] transition-colors flex items-start gap-3.5 text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-[#0F3D34] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className={`text-[#2C3A34] text-sm sm:text-base leading-relaxed ${language === 'bn' ? 'font-bengali' : ''}`}>
                      {narration.text}
                    </p>
                    {narration.source && (
                      <span className={`inline-block text-xs font-semibold text-[#8C5D0F] bg-[#FDF3DC] px-2 py-0.5 rounded border border-[#DFC075] mt-1 ${language === 'bn' ? 'font-bengali' : ''}`}>
                        {language === 'bn' ? 'সূত্র: ' : language === 'ar' ? 'المصدر: ' : 'Source: '}
                        {narration.source}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : shanENuzul.generalContext ? (
            <div className={`p-4 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-[#2C3A34] text-sm leading-relaxed ${language === 'bn' ? 'font-bengali' : ''}`}>
              {shanENuzul.generalContext}
            </div>
          ) : null}
        </div>
      )}

      {/* এ আয়াত সম্পর্কিত সহীহ হাদীস (Authentic Related Hadiths) Section */}
      {hasHadiths && relatedHadiths && (
        <div className={`space-y-3.5 relative z-10 ${shanENuzul ? 'mt-6 pt-5 border-t border-[#E6DAC0]' : ''}`}>
          <div className="flex items-center gap-2 text-[#0F3D34] font-bold text-sm sm:text-base border-b border-[#D5E6DD] pb-2">
            <ScrollText className="w-4 h-4 text-[#0F3D34] shrink-0" />
            <h4 className={language === 'bn' ? 'font-bengali' : ''}>
              {relatedHadiths.title ||
                (language === 'bn'
                  ? 'এ আয়াত সম্পর্কিত সহীহ হাদীস'
                  : language === 'ar'
                  ? 'الأحاديث النبوية المتعلقة بالآية'
                  : 'Authentic Related Hadiths')}
            </h4>
            <span className={`text-[11px] px-2 py-0.5 rounded-full bg-[#E8F4EF] text-[#0F3D34] border border-[#B6DEC9] ml-auto font-normal hidden sm:inline-block ${language === 'bn' ? 'font-bengali' : ''}`}>
              {language === 'bn'
                ? 'প্রামাণ্য হাদীস ভাণ্ডার'
                : language === 'ar'
                ? 'من مصادر السنة المعتمدة'
                : 'Authentic Sunnah Narration'}
            </span>
          </div>

          <div className="space-y-3">
            {relatedHadiths.hadiths.map((hadith, index) => (
              <div
                key={index}
                className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D5E6DD] hover:border-[#0F3D34]/40 transition-colors flex items-start gap-3.5 text-left"
              >
                <div className="w-6 h-6 rounded-full bg-[#8C5D0F] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {index + 1}
                </div>
                <div className="flex-1 space-y-2">
                  {hadith.arabicText && (
                    <p
                      className="font-amiri text-base sm:text-lg text-[#14241F] leading-relaxed bg-[#F8FBF9] px-3 py-2 rounded-lg border border-[#E2EFE8]"
                      dir="rtl"
                    >
                      {hadith.arabicText}
                    </p>
                  )}
                  <p className={`text-[#2C3A34] text-sm sm:text-base leading-relaxed ${language === 'bn' ? 'font-bengali' : ''}`}>
                    {hadith.text}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {hadith.narrator && (
                      <span className={`inline-block text-xs font-medium text-[#0F3D34] bg-[#E8F4EF] px-2.5 py-0.5 rounded border border-[#B6DEC9] ${language === 'bn' ? 'font-bengali' : ''}`}>
                        {language === 'bn' ? 'বর্ণনাকারী: ' : language === 'ar' ? 'الراوي: ' : 'Narrator: '}
                        {hadith.narrator}
                      </span>
                    )}
                    {hadith.source && (
                      <span className={`inline-block text-xs font-semibold text-[#8C5D0F] bg-[#FDF3DC] px-2.5 py-0.5 rounded border border-[#DFC075] ${language === 'bn' ? 'font-bengali' : ''}`}>
                        {language === 'bn' ? 'সূত্র: ' : language === 'ar' ? 'المصدر: ' : 'Source: '}
                        {hadith.source}
                        {hadith.hadithNumber ? ` (${hadith.hadithNumber})` : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
});

