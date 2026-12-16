/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bookmark, X, Trash2, ArrowRight, Clock, Compass } from 'lucide-react';
import { QuranBookmark, LastReadPosition, removeQuranBookmark } from '../utils/quranBookmarks';
import { ExplanationLanguage } from '../types/grammar';

interface QuranBookmarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarks: QuranBookmark[];
  lastRead: LastReadPosition | null;
  language?: ExplanationLanguage;
  onSelectBookmark: (surahNumber: number, ayahNumber: number) => void;
  onBookmarksUpdated: (updated: QuranBookmark[]) => void;
}

export const QuranBookmarksModal: React.FC<QuranBookmarksModalProps> = ({
  isOpen,
  onClose,
  bookmarks,
  lastRead,
  language = 'bn',
  onSelectBookmark,
  onBookmarksUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'lastRead'>('bookmarks');

  if (!isOpen) return null;

  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const handleDelete = (surahNumber: number, ayahNumber: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removeQuranBookmark(surahNumber, ayahNumber);
    onBookmarksUpdated(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14241F]/55 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FCFBF4] border border-[#E6DAC0] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 flex items-center justify-center text-[#0F3D34]">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#14241F] font-serif">
                {isBn ? 'সংরক্ষিত বুকমার্ক ও শেষ পঠন' : isAr ? 'العلامات المرجعية وآخر قراءة' : 'Quran Bookmarks & Last Read'}
              </h3>
              <p className="text-xs text-[#5B6862]">
                {isBn
                  ? 'আপনার প্রিয় আয়াতসমূহ এবং যেখানে তিলাওয়াত শেষ করেছিলেন'
                  : isAr
                  ? 'آياتك المحفوظة ومتابعة موضع التلاوة الأخير'
                  : 'Saved verses and your current reading progression'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#EFE6D2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="p-3 bg-[#FAF3E3]/60 border-b border-[#E6DAC0] flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'bookmarks'
                ? 'bg-[#0F3D34] text-white font-bold shadow-xs'
                : 'text-[#5B6862] hover:text-[#14241F] hover:bg-[#EFE6D2]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isBn ? 'বুকমার্কসমূহ' : isAr ? 'المحفوظات' : 'Bookmarks'} ({bookmarks.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lastRead')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'lastRead'
                ? 'bg-[#0F3D34] text-white font-bold shadow-xs'
                : 'text-[#5B6862] hover:text-[#14241F] hover:bg-[#EFE6D2]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{isBn ? 'সর্বশেষ পঠিত স্থান' : isAr ? 'آخر موضع قراءة' : 'Last Read Position'}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          {activeTab === 'bookmarks' && (
            <>
              {bookmarks.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-2">
                  <Bookmark className="w-10 h-10 text-[#9AA59F] mx-auto" />
                  <p className="text-sm font-semibold text-[#14241F]">
                    {isBn ? 'এখনো কোনো আয়াত বুকমার্ক করা হয়নি' : 'No bookmarks saved yet'}
                  </p>
                  <p className="text-xs text-[#5B6862] max-w-xs mx-auto">
                    {isBn
                      ? 'কুরআন পড়ার সময় যে কোনো আয়াতের বুকমার্ক আইকনে ট্যাপ করে সংরক্ষণ করুন।'
                      : 'Tap the bookmark ribbon icon on any verse while reading to save it here.'}
                  </p>
                </div>
              ) : (
                bookmarks.map((bm, idx) => (
                  <div
                    key={`${bm.surahNumber}-${bm.ayahNumber}-${idx}`}
                    onClick={() => {
                      onSelectBookmark(bm.surahNumber, bm.ayahNumber);
                      onClose();
                    }}
                    className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#0F3D34]/50 hover:bg-[#F4EBD4] transition-all flex items-center justify-between gap-3 cursor-pointer group shadow-xs"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#0F3D34] text-white font-mono text-xs font-bold">
                          {bm.surahNumber}:{bm.ayahNumber}
                        </span>
                        <h4 className="text-sm font-bold text-[#14241F] group-hover:text-[#0F3D34] transition-colors truncate">
                          {isBn ? bm.surahNameBangla : bm.surahNameEnglish}
                        </h4>
                        <span className="font-amiri text-xs text-[#5B6862]" dir="rtl">{bm.surahNameArabic}</span>
                      </div>
                      <p className="font-amiri text-base text-[#14241F] truncate" dir="rtl">
                        {bm.ayahSnippet}
                      </p>
                      <p className="text-[10px] text-[#6B7872] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(bm.timestamp).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleDelete(bm.surahNumber, bm.ayahNumber, e)}
                        className="p-2 rounded-xl text-[#6B7872] hover:text-rose-600 hover:bg-[#EFE6D2] transition-colors cursor-pointer"
                        title={isBn ? 'বুকমার্কটি মুছুন' : 'Delete bookmark'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="w-7 h-7 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0] flex items-center justify-center text-[#5B6862] group-hover:text-[#0F3D34] group-hover:border-[#0F3D34]/40 transition-all">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {activeTab === 'lastRead' && (
            <div className="space-y-3">
              {lastRead ? (
                <div
                  onClick={() => {
                    onSelectBookmark(lastRead.surahNumber, lastRead.ayahNumber);
                    onClose();
                  }}
                  className="p-5 rounded-2xl bg-gradient-to-br from-[#F7E5B4] to-[#FAF3E3] border border-[#DFC075] transition-all flex flex-col justify-between gap-3 cursor-pointer group shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#0F3D34] text-white text-xs font-bold">
                      {isBn ? 'শেষ পঠিত চিহ্ন' : 'Last Read Point'}
                    </span>
                    <span className="text-xs text-[#4F5D57] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(lastRead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-bold text-[#14241F] flex items-center gap-2">
                      <span>{isBn ? lastRead.surahNameBangla : lastRead.surahNameEnglish}</span>
                      <span className="font-amiri text-base text-[#0F3D34]" dir="rtl">{lastRead.surahNameArabic}</span>
                    </h4>
                    <p className="text-sm font-semibold text-[#4F5D57] mt-1">
                      {isBn ? `আয়াত নম্বর ${lastRead.ayahNumber}` : `Ayah ${lastRead.ayahNumber}`}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#DFC075]/60 flex items-center justify-between text-xs text-[#0F3D34] font-bold">
                    <span>{isBn ? 'তিলাওয়াত এগিয়ে নিতে ক্লিক করুন' : 'Tap to resume recitation'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-2">
                  <Compass className="w-10 h-10 text-[#9AA59F] mx-auto" />
                  <p className="text-sm font-semibold text-[#14241F]">
                    {isBn ? 'কোনো পূর্ববর্তী পঠন চিহ্নিত নেই' : 'No last read position recorded'}
                  </p>
                  <p className="text-xs text-[#5B6862] max-w-xs mx-auto">
                    {isBn
                      ? 'কুরআনের যে কোনো সূরা পড়া শুরু করলেই স্বয়ংক্রিয়ভাবে অবস্থান সংরক্ষিত হবে।'
                      : 'As soon as you begin reading any verse in the Quran, your position is automatically bookmarked here.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold text-xs transition-all cursor-pointer"
          >
            {isBn ? 'বন্ধ করুন' : isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
