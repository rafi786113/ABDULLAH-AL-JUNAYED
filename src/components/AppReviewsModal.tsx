/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, X, PlusCircle, CheckCircle, MapPin, Clock, Filter } from 'lucide-react';
import type { AppRatingSummary } from '../types/rating';
import { ExplanationLanguage } from '../types/grammar';
import { useAuth } from '../contexts/AuthContext';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';

interface AppReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRateModal: () => void;
  summary: AppRatingSummary | null;
  language?: ExplanationLanguage;
}

export const AppReviewsModal: React.FC<AppReviewsModalProps> = ({
  isOpen,
  onClose,
  onOpenRateModal,
  summary,
  language = 'en',
}) => {
  const { myRating } = useAuth();
  const [starFilter, setStarFilter] = useState<number | null>(null);

  if (!isOpen) return null;

  const isEn = language === 'en';
  const isAr = language === 'ar';

  const alreadyRated = Boolean(myRating);
  const myReview = myRating;

  const reviews = summary?.reviews || [];
  const total = summary?.totalRatings ?? reviews.length;
  const avg = total > 0 ? (summary?.averageRating ?? 0) : 0;
  const distribution = summary?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  const filteredReviews = starFilter === null
    ? reviews
    : reviews.filter((r) => Math.round(r.rating) === starFilter);

  const formatTime = (ts: number) => {
    const diffMs = Math.max(0, Date.now() - ts);
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) {
      return isEn ? 'Just now' : isAr ? 'الآن' : 'এইমাত্র';
    }
    if (diffMins < 60) {
      return isEn ? `${diffMins}m ago` : isAr ? `منذ ${diffMins} دقيقة` : `${diffMins} মিনিট আগে`;
    }
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return isEn ? `${diffHours}h ago` : isAr ? `منذ ${diffHours} ساعة` : `${diffHours} ঘণ্টা আগে`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) {
      return isEn ? 'Yesterday' : isAr ? 'أمس' : 'গতকাল';
    }
    if (diffDays < 30) {
      return isEn ? `${diffDays} days ago` : isAr ? `منذ ${diffDays} يوم` : `${diffDays} দিন আগে`;
    }
    return isEn ? 'Recently' : isAr ? 'مؤخراً' : 'সম্প্রতি';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#14241F]/55 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#FCFBF4] border border-[#E6DAC0] shadow-2xl overflow-hidden text-[#14241F]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[#E6DAC0] flex items-center justify-between bg-[#FAF3E3]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#B47D1E]">
              <Star className="w-5 h-5 fill-[#B47D1E]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#14241F] tracking-tight flex items-center gap-2">
                <span>
                  {isEn ? 'Community Reviews & Ratings' : isAr ? 'تقييمات وآراء المستخدمين' : 'ব্যবহারকারীদের রেটিং ও রিভিউ'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#8C5D0F] font-semibold border border-[#DFC075]">
                  {total > 0 ? `⭐ ${avg.toFixed(1)}` : (isEn ? '0 Reviews' : isAr ? 'لا تقييمات' : '০ রিভিউ')}
                </span>
              </h2>
              <p className="text-xs text-[#5B6862]">
                {isEn
                  ? 'Genuine feedback from Arabic scholars, teachers, and students'
                  : isAr
                  ? 'آراء حقيقية من طلاب العلم والأساتذة ومستخدمي التطبيق'
                  : 'আরবি ব্যাকরণ ও কুরআন শিক্ষার্থী এবং শিক্ষকদের বাস্তব মতামত'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Rating Summary Scorecard */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Score Big Display */}
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left shrink-0">
              <div className="text-4xl font-extrabold text-[#B47D1E] font-mono tracking-tight flex items-baseline gap-1">
                <span>{total > 0 ? avg.toFixed(1) : '0.0'}</span>
                <span className="text-sm text-[#6B7872] font-normal">/ 5.0</span>
              </div>
              <div className="flex items-center gap-1 my-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      total > 0 && star <= Math.round(avg)
                        ? 'text-[#C48B28] fill-[#C48B28]'
                        : 'text-[#D5C9AD]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#5B6862] font-medium">
                {total > 0
                  ? (isEn
                      ? `Based on ${total} verified ratings`
                      : isAr
                      ? `بناءً على ${total} تقييماً حقيقياً`
                      : `সর্বমোট ${total} জন শিক্ষার্থীর রেটিং`)
                  : (isEn
                      ? 'No ratings yet • Be the first!'
                      : isAr
                      ? 'لا توجد تقييمات بعد • كن أول من يقيّم!'
                      : 'এখনো কোনো রেটিং নেই • আপনিই প্রথম দিন!')}
              </span>
            </div>

            {/* Distribution Bar Chart */}
            <div className="flex-1 w-full max-w-xs space-y-1.5 text-xs">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = (distribution as any)[stars] || 0;
                const percentage = total > 0 ? (count / total) * 100 : 0;
                return (
                  <button
                    key={stars}
                    type="button"
                    disabled={total === 0}
                    onClick={() => setStarFilter(starFilter === stars ? null : stars)}
                    className={`w-full flex items-center gap-2 text-left px-2 py-1 rounded-lg transition-colors ${
                      starFilter === stars
                        ? 'bg-[#FDF3DC] text-[#8C5D0F] font-semibold'
                        : total > 0
                        ? 'hover:bg-[#F0E6CE] text-[#4F5D57] cursor-pointer'
                        : 'text-[#8A948E] cursor-default'
                    }`}
                  >
                    <span className="w-5 font-mono text-[#2C3A34]">{stars}★</span>
                    <div className="flex-1 h-2 rounded-full bg-[#E6DAC0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C48B28] transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-6 text-right font-mono text-[11px] text-[#5B6862]">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Add Review Action */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRateModal();
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer ${
                  alreadyRated
                    ? 'bg-[#E8F4EF] hover:bg-[#D8EDE4] text-[#0F3D34] border border-[#B6DEC9]'
                    : 'bg-[#0F3D34] hover:bg-[#165347] text-white'
                }`}
              >
                {alreadyRated ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-[#0F5E54]" />
                    <span>
                      {isEn
                        ? `You Rated (${myReview ? `${myReview.rating}★` : '✓'})`
                        : isAr
                        ? `تقييمك (${myReview ? `${myReview.rating}★` : '✓'})`
                        : `আপনার রেটিং (${myReview ? `${myReview.rating}★` : '✓'})`}
                    </span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    <span>
                      {isEn ? 'Rate this App' : isAr ? 'أضف تقييمك' : 'রেটিং দিন'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filter Pills (only show if there are reviews) */}
          {total > 0 && (
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 text-[#5B6862]">
                <Filter className="w-3.5 h-3.5" />
                <span>{isEn ? 'Filter by:' : isAr ? 'تصفية حسب:' : 'ফিল্টার:'}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setStarFilter(null)}
                  className={`px-3 py-1 rounded-full border text-xs cursor-pointer transition-all ${
                    starFilter === null
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold'
                      : 'bg-[#FFFDF8] text-[#4F5D57] border-[#E6DAC0] hover:bg-[#FAF3E3]'
                  }`}
                >
                  {isEn ? 'All Reviews' : isAr ? 'جميع التقييمات' : 'সকল রিভিউ'} ({reviews.length})
                </button>
                {[5, 4, 3, 2, 1].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setStarFilter(star)}
                    className={`px-2.5 py-1 rounded-full border text-xs cursor-pointer transition-all ${
                      starFilter === star
                        ? 'bg-[#0F3D34] text-white border-[#0F3D34] font-bold'
                        : 'bg-[#FFFDF8] text-[#4F5D57] border-[#E6DAC0] hover:bg-[#FAF3E3]'
                    }`}
                  >
                    {star}★
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* List of User Reviews ("who is saying what and how much rating who gives") */}
          <div className="space-y-3">
            {total === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#B47D1E]">
                  <DynamicIdeaIcon className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[#14241F]">
                  {isEn
                    ? 'No ratings yet!'
                    : isAr
                    ? 'لم يقم أحد بتقييم التطبيق بعد!'
                    : 'এখনো কেউ রেটিং দেননি!'}
                </h4>
                <p className="text-xs text-[#5B6862] max-w-sm mx-auto">
                  {isEn
                    ? 'Be the first knowledge seeker to rate Noor and help improve it for everyone!'
                    : isAr
                    ? 'كن أول طالب علم يقيّم تطبيق نور وشاركنا رأيك لتطوير التطبيق لخدمة الجميع!'
                    : 'আপনিই প্রথম জ্ঞানপিপাসু হিসেবে নূর অ্যাপটিতে রেটিং ও মতামত দিয়ে অন্যদের উৎসাহিত করুন!'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRateModal();
                  }}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>
                    {alreadyRated
                      ? (isEn ? 'View Your Rating' : isAr ? 'عرض تقييمك' : 'আপনার রেটিং দেখুন')
                      : (isEn ? 'Be the first to rate' : isAr ? 'كن أول من يقيّم' : 'প্রথম রেটিং দিন')}
                  </span>
                </button>
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="p-8 text-center text-[#6B7872] text-xs">
                {isEn ? 'No reviews found for this rating.' : isAr ? 'لا توجد تقييمات مطابقة.' : 'এই তারকার কোনো রিভিউ পাওয়া যায়নি।'}
              </div>
            ) : (
              filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] hover:border-[#DFC075] transition-all space-y-2.5"
                >
                  {/* Reviewer Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-full bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#8C5D0F] font-bold text-xs uppercase">
                        {rev.name.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#14241F]">{rev.name}</span>
                          {rev.location && (
                            <span className="text-[10px] text-[#6B7872] flex items-center gap-0.5">
                              <MapPin className="w-2.5 h-2.5 text-[#6B7872]" />
                              {rev.location}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {/* Stars */}
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3 h-3 ${
                                  s <= rev.rating
                                    ? 'text-[#C48B28] fill-[#C48B28]'
                                    : 'text-[#D5C9AD]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-mono text-[#8C5D0F] font-semibold">
                            {rev.rating}.0
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Metadata & Tag */}
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-[#6B7872] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(rev.timestamp)}
                      </span>
                      {rev.categoryTag && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF3E3] text-[#4F5D57] border border-[#E6DAC0]">
                          {rev.categoryTag}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Review Comment ("what they are saying") */}
                  {rev.comment && (
                    <p className="text-xs text-[#2C3A34] leading-relaxed font-sans pl-2 border-l-2 border-[#DFC075]">
                      "{rev.comment}"
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between text-xs text-[#5B6862]">
          <div className="flex items-center gap-1.5 text-[#8C5D0F] font-mono text-[11px] font-semibold">
            {total > 0 ? (
              <>
                <span>⭐ {avg.toFixed(1)}</span>
                <span className="text-[#6B7872] font-normal">({total} {isEn ? 'reviews' : isAr ? 'تقييمات' : 'রিভিউ'})</span>
              </>
            ) : (
              <span className="text-[#6B7872] font-normal">{isEn ? '0 reviews recorded' : isAr ? 'لم تسجل أي تقييمات' : '০টি রিভিউ সংগৃহীত'}</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white transition-colors cursor-pointer text-xs font-semibold"
          >
            {isEn ? 'Close' : isAr ? 'إغلاق' : 'বন্ধ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
