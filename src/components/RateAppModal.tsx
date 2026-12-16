/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Star, X, CheckCircle2, Mail, Copy, Check, ShieldCheck, AlertCircle, ExternalLink, Lock, Globe } from 'lucide-react';
import { dismissRatingPrompt } from '../utils/appRating';
import type { AppRatingSummary } from '../types/rating';
import { ExplanationLanguage } from '../types/grammar';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { useAuth } from '../contexts/AuthContext';
import { copyTextToClipboard } from '../utils/clipboard';

const GoogleGIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.04v3.14C3.05 21.18 7.21 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36s.14-1.62.39-2.36V6.18H1.04C.38 7.5 0 8.99 0 11.68s.38 4.18 1.04 5.5l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.79 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.04 6.18l3.99 3.14c.98-2.94 3.73-5.13 6.97-5.13z"
    />
  </svg>
);

interface RateAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRatingSubmitted: (updatedSummary: AppRatingSummary) => void;
  language?: ExplanationLanguage;
}

const CATEGORY_TAGS = [
  { id: 'Grammar & Sarf', en: 'Grammar & Sarf', bn: 'নাহু ও সরফ', ar: 'النحو والصرف' },
  { id: 'Quran & Hadith', en: 'Quran & Hadith', bn: 'কুরআন ও হাদিস', ar: 'القرآن والحديث' },
  { id: 'Prayer & Qibla', en: 'Prayer & Qibla', bn: 'নামাজ ও কিবলা', ar: 'الصلاة والقبلة' },
  { id: 'Translation', en: 'Translation', bn: 'আরবি অনুবাদ', ar: 'الترجمة اللغوية' },
  { id: 'Weather', en: 'Weather', bn: 'লাইভ আবহাওয়া', ar: 'الطقس المباشر' },
  { id: 'Speed & Design', en: 'Speed & Design', bn: 'গতি ও ডিজাইন', ar: 'السرعة والتصميم' },
];

export const RateAppModal: React.FC<RateAppModalProps> = ({
  isOpen,
  onClose,
  onRatingSubmitted,
  language = 'en',
}) => {
  const {
    user,
    authReady,
    authLoading,
    authError,
    popupBlocked,
    isEmbeddedFrame,
    isOfflineApk,
    getStandaloneSignInUrl,
    reconnectAndSignIn,
    clearAuthError,
    signInWithGoogle,
    myRating,
    submitVerifiedRating,
  } = useAuth();

  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('Grammar & Sarf');
  const [name, setName] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [comment, setComment] = useState<string>('');
  const [location, setLocation] = useState<string>('Khulna, Bangladesh');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [submittedData, setSubmittedData] = useState<{
    name: string;
    rating: number;
    comment: string;
    categoryTag: string;
    location: string;
  } | null>(null);
  const [copiedReview, setCopiedReview] = useState(false);
  const [copiedSignInLink, setCopiedSignInLink] = useState(false);

  useEffect(() => {
    if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [user, name]);

  const alreadyRated = Boolean(myRating);
  const myExistingReview = myRating;

  if (!isOpen) return null;

  const isEn = language === 'en';
  const isAr = language === 'ar';

  const activeRating = hoverRating !== null ? hoverRating : selectedRating;

  const getSentimentLabel = (rating: number) => {
    switch (rating) {
      case 5:
        return isEn ? 'Excellent!' : isAr ? 'ممتاز جداً!' : 'অসাধারণ!';
      case 4:
        return isEn ? 'Great!' : isAr ? 'رائع!' : 'খুব ভালো!';
      case 3:
        return isEn ? 'Good' : isAr ? 'جيد' : 'ভালো';
      case 2:
        return isEn ? 'Fair' : isAr ? 'مقبول' : 'সাধারণ';
      case 1:
      default:
        return isEn ? 'Needs Improvement' : isAr ? 'يحتاج إلى تحسين' : 'উন্নতির প্রয়োজন';
    }
  };

  const getPromptQuestion = (rating: number) => {
    if (rating >= 4) {
      return isEn
        ? 'What do you love most?'
        : isAr
        ? 'ما أكثر ما نال إعجابك؟'
        : 'অ্যাপের কোন বিষয়টি আপনার বেশি ভালো লেগেছে?';
    }
    return isEn
      ? 'Where can we improve?'
      : isAr
      ? 'أين يمكننا تحسين التطبيق؟'
      : 'আমরা কীভাবে আরও উন্নত করতে পারি?';
  };

  const handleSkip = () => {
    clearAuthError();
    dismissRatingPrompt();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!user || !user.emailVerified) {
      setNameError(
        isEn
          ? 'Please sign in with your Google/Gmail account first.'
          : isAr
          ? 'يرجى تسجيل الدخول بحساب جوجل أولاً.'
          : 'প্রথমে আপনার Google / Gmail অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
      );
      return;
    }

    if (alreadyRated) {
      setNameError(
        isEn
          ? 'You have already rated the app. Every user can rate only once.'
          : isAr
          ? 'لقد قمت بالتقييم مسبقاً. يمكن لكل مستخدم التقييم مرة واحدة فقط.'
          : 'আপনি ইতিমধ্যে রেটিং দিয়েছেন। প্রতিটি অ্যাকাউন্ট থেকে কেবল একবারই রেটিং দেওয়া যায়।'
      );
      return;
    }

    const trimmedName = (name.trim() || user.displayName || '').trim();
    if (!trimmedName) {
      setNameError(
        isEn
          ? 'Name is required to submit a review.'
          : isAr
          ? 'الاسم مطلوب لإرسال التقييم.'
          : 'রিভিউ জমা দেওয়ার জন্য নাম লেখা বাধ্যতামূলক।'
      );
      return;
    }

    setNameError(null);
    setIsSubmitting(true);
    try {
      const summary = await submitVerifiedRating({
        name: trimmedName,
        rating: selectedRating,
        comment: comment.trim(),
        categoryTag: selectedTag,
        location: location.trim() || 'Bangladesh',
      });

      setSubmittedData({
        name: trimmedName,
        rating: selectedRating,
        comment: comment.trim(),
        categoryTag: selectedTag,
        location: location.trim() || 'Bangladesh',
      });

      setIsSuccess(true);
      onRatingSubmitted(summary);
    } catch (err: any) {
      setNameError(err?.message || 'Could not submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14241F]/55 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FCFBF4] border border-[#E6DAC0] shadow-2xl text-[#14241F]">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            if (isSuccess) setIsSuccess(false);
            handleSkip();
          }}
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {!user ? (
          <div className="p-6 sm:p-7 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#8C5D0F]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-[#14241F] font-serif">
                {isEn
                  ? '1-Tap Sign In to Rate Noor'
                  : isAr
                  ? 'سجّل الدخول بنقرة واحدة لتقييم نور'
                  : 'রেটিং দিতে ১ ক্লিকে সাইন-ইন করুন'}
              </h3>
              <p className="text-xs text-[#5B6862] max-w-sm mx-auto leading-relaxed">
                {isEn
                  ? 'Use your Google / Gmail account once to keep community feedback genuine and strictly prevent duplicate ratings.'
                  : isAr
                  ? 'لضمان مصداقية التقييمات ومنع تكرار التقييم من نفس المستخدم، يرجى تسجيل الدخول بحساب جوجل.'
                  : 'একই ব্যবহারকারীর একাধিকবার রেটিং দেওয়া রোধ করতে এবং সবার জন্য বিশ্বস্ত রিভিউ নিশ্চিত করতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-[10px] sm:text-[11px] text-[#0F3D34] font-medium">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9]">
                <ShieldCheck className="w-3 h-3 text-[#0F5E54]" />
                <span>{isEn ? 'Verified Google OAuth' : isAr ? 'موثق من جوجل' : 'Google OAuth'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9]">
                <Lock className="w-3 h-3 text-[#0F5E54]" />
                <span>{isEn ? 'No Password Needed' : isAr ? 'بدون كلمة سر' : 'পাসওয়ার্ড ছাড়াই'}</span>
              </span>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-[#FCECEE] border border-[#EFC2C8] text-[#9F2433] text-xs flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-[#9F2433] shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2.5">
                  <p className="leading-relaxed break-words">{authError}</p>
                  {(popupBlocked || isEmbeddedFrame || isOfflineApk) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {isOfflineApk ? (
                        <button
                          type="button"
                          onClick={() => reconnectAndSignIn('rate')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>
                            {isEn
                              ? 'Connect Live Server & Sign In'
                              : isAr
                              ? 'الاتصال بالخادم المباشر وتسجيل الدخول'
                              : 'লাইভ সার্ভারে যুক্ত হয়ে সাইন-ইন করুন'}
                          </span>
                        </button>
                      ) : (
                        <a
                          href={getStandaloneSignInUrl('rate')}
                          target="_top"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs shadow-xs transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>
                            {isEn
                              ? 'Open Full Page & Sign In'
                              : isAr
                              ? 'فتح الصفحة كاملة لتسجيل الدخول'
                              : 'ফুল পেজে খুলে সাইন-ইন করুন'}
                          </span>
                        </a>
                      )}
                      <a
                        href={getStandaloneSignInUrl('rate')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF3E3] text-[#0F3D34] border border-[#C6B792] font-semibold text-xs transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{isEn ? 'Open in Browser' : isAr ? 'فتح في المتصفح' : 'ব্রাউজারে খুলুন'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          void copyTextToClipboard(getStandaloneSignInUrl('rate'));
                          setCopiedSignInLink(true);
                          setTimeout(() => setCopiedSignInLink(false), 2500);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF3E3] text-[#14241F] border border-[#C6B792] font-semibold text-xs transition-colors cursor-pointer"
                      >
                        {copiedSignInLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#0F5E54]" />
                            <span className="text-[#0F5E54]">
                              {isEn ? 'Copied! Paste in Chrome' : isAr ? 'تم النسخ!' : 'কপি হয়েছে! ব্রাউজারে খুলুন'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Copy Sign-In Link' : isAr ? 'نسخ الرابط' : 'লিংক কপি করুন'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="text-[#9F2433] hover:text-[#14241F] text-[10px] underline cursor-pointer shrink-0"
                >
                  {isEn ? 'Dismiss' : isAr ? 'إخفاء' : 'বন্ধ'}
                </button>
              </div>
            )}

            {isOfflineApk ? (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F] text-[11px] leading-relaxed">
                  {isEn
                    ? 'App is in offline mode. Tap below to connect to the live Noor server and sign in.'
                    : isAr
                    ? 'التطبيق في الوضع المحلي. اضغط أدناه للاتصال بالخادم المباشر وتسجيل الدخول.'
                    : 'অ্যাপটি বর্তমানে অফলাইন মোডে আছে। সাইন-ইন করতে লাইভ সার্ভারে যুক্ত হোন।'}
                </div>
                <button
                  type="button"
                  onClick={() => reconnectAndSignIn('rate')}
                  className="w-full py-3 px-4 rounded-2xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-sm shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Globe className="w-4 h-4" />
                  <span>
                    {isEn
                      ? 'Connect Live Server & Sign In'
                      : isAr
                      ? 'الاتصال بالخادم المباشر وتسجيل الدخول'
                      : 'লাইভ সার্ভারে যুক্ত হয়ে সাইন-ইন করুন'}
                  </span>
                </button>
                <div className="flex items-center justify-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      const url = getStandaloneSignInUrl('rate');
                      const bridge = (
                        window as Window & {
                          NoorCompass?: { openExternalBrowser?: (u: string) => void };
                        }
                      ).NoorCompass;
                      if (bridge?.openExternalBrowser) {
                        bridge.openExternalBrowser(url);
                      } else {
                        window.location.href = url;
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F7EEDB] text-[#0F5E54] border border-[#E6DAC0] font-semibold cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{isEn ? 'Sign In via Chrome' : isAr ? 'عبر المتصفح' : 'Chrome-এ সাইন-ইন'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void copyTextToClipboard(getStandaloneSignInUrl('rate'));
                      setCopiedSignInLink(true);
                      setTimeout(() => setCopiedSignInLink(false), 2500);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F7EEDB] text-[#14241F] border border-[#E6DAC0] font-semibold cursor-pointer"
                  >
                    {copiedSignInLink ? (
                      <>
                        <Check className="w-3 h-3 text-[#0F5E54]" />
                        <span className="text-[#0F5E54]">{isEn ? 'Copied!' : isAr ? 'تم النسخ!' : 'কপি হয়েছে!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{isEn ? 'Copy Link' : isAr ? 'نسخ الرابط' : 'লিংক কপি'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading || !authReady}
                onClick={() => void signInWithGoogle()}
                className="w-full py-3 px-4 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF3E3] text-[#14241F] border border-[#E6DAC0] font-bold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2.5"
              >
                <GoogleGIcon />
                <span>
                  {!authReady
                    ? isEn
                      ? 'Preparing Google Sign-In...'
                      : isAr
                      ? 'جاري تجهيز تسجيل الدخول...'
                      : 'সাইন-ইন প্রস্তুত হচ্ছে...'
                    : authLoading
                    ? isEn
                      ? 'Signing in...'
                      : isAr
                      ? 'جاري تسجيل الدخول...'
                      : 'সাইন-ইন হচ্ছে...'
                    : isEn
                    ? 'Continue with Google / Gmail'
                    : isAr
                    ? 'المتابعة بحساب جوجل'
                    : 'Google / Gmail দিয়ে চালিয়ে যান'}
                </span>
              </button>
            )}

            {isEmbeddedFrame && !isOfflineApk && !authError && (
              <div className="pt-1 flex flex-col items-center gap-1.5 text-[11px] text-[#5B6862]">
                <span>
                  {isEn
                    ? 'Inside embedded preview? Sign in directly in Chrome:'
                    : isAr
                    ? 'هل تواجه مشكلة في المعاينة؟ افتح التطبيق في المتصفح:'
                    : 'প্রিভিউতে সমস্যা হলে সরাসরি ব্রাউজারে সাইন-ইন করুন:'}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={getStandaloneSignInUrl('rate')}
                    target="_top"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F4EF] hover:bg-[#D5ECE3] text-[#0F3D34] border border-[#B6DEC9] font-semibold transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{isEn ? 'Open Full Page' : isAr ? 'فتح صفحة كاملة' : 'ফুল পেজে খুলুন'}</span>
                  </a>
                  <a
                    href={getStandaloneSignInUrl('rate')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFDF8] hover:bg-[#F7EEDB] text-[#0F5E54] border border-[#E6DAC0] font-semibold transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{isEn ? 'New Tab' : isAr ? 'نافذة جديدة' : 'নতুন ট্যাব'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      void copyTextToClipboard(getStandaloneSignInUrl('rate'));
                      setCopiedSignInLink(true);
                      setTimeout(() => setCopiedSignInLink(false), 2500);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFDF8] hover:bg-[#F7EEDB] text-[#14241F] border border-[#E6DAC0] font-semibold transition-colors cursor-pointer"
                  >
                    {copiedSignInLink ? (
                      <>
                        <Check className="w-3 h-3 text-[#0F5E54]" />
                        <span className="text-[#0F5E54]">{isEn ? 'Copied!' : isAr ? 'تم النسخ!' : 'কপি হয়েছে!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{isEn ? 'Copy Link' : isAr ? 'نسخ الرابط' : 'লিংক কপি'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleSkip}
              className="w-full py-2 text-xs text-[#5B6862] hover:text-[#14241F] transition-colors text-center cursor-pointer"
            >
              {isEn ? 'Cancel' : isAr ? 'إلغاء' : 'বাতিল করুন'}
            </button>
          </div>
        ) : alreadyRated && myExistingReview && !isSuccess ? (
          <div className="p-6 sm:p-7 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#B47D1E] shadow-sm">
              <Star className="w-8 h-8 fill-[#B47D1E]" />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F4EF] border border-[#B6DEC9] text-[#0F3D34] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Verified Account Rating Recorded' : isAr ? 'تم تسجيل تقييم حسابك' : 'অ্যাকাউন্ট রেটিং সংরক্ষিত আছে'}</span>
              </div>
              <h3 className="text-xl font-bold text-[#14241F] font-serif">
                {isEn ? 'You Have Already Rated Noor' : isAr ? 'لقد قمت بتقييم التطبيق مسبقاً' : 'আপনি ইতিমধ্যে নূর অ্যাপে রেটিং দিয়েছেন'}
              </h3>
              <p className="text-xs text-[#5B6862] max-w-sm mx-auto leading-relaxed">
                {isEn
                  ? 'Each verified Gmail account can rate the app only one time across website and mobile app. Thank you for your support!'
                  : isAr
                  ? 'يمكن لكل حساب تقييم التطبيق لمرة واحدة فقط. شكراً لدعمكم الكريم!'
                  : 'প্রতিটি ভেরিফায়েড Gmail অ্যাকাউন্ট থেকে কেবল একবারই রেটিং দেওয়া যায়। আপনার মূল্যায়নের জন্য আন্তরিক ধন্যবাদ!'}
              </p>
            </div>

            {/* Rating Summary Card */}
            <div className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] text-left space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#14241F]">{myExistingReview.name}</span>
                <span className="text-[#8C5D0F] font-bold font-mono">
                  {'★'.repeat(myExistingReview.rating)} {myExistingReview.rating}.0
                </span>
              </div>
              {myExistingReview.comment ? (
                <p className="text-[#2C3A34] italic border-l-2 border-[#DFC075] pl-2 py-0.5">
                  "{myExistingReview.comment}"
                </p>
              ) : (
                <p className="text-[#6B7872] text-[11px] italic">
                  (No written description provided)
                </p>
              )}
              <div className="text-[10px] text-[#6B7872] flex items-center justify-between pt-1 border-t border-[#E6DAC0]">
                <span>{myExistingReview.categoryTag || 'Overall App'}</span>
                <span className="text-[#0F5E54] font-mono">✓ Verified Account Lock</span>
              </div>
            </div>

            {/* Close Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 px-4 rounded-2xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs transition-all cursor-pointer"
              >
                {isEn ? 'Close' : isAr ? 'إغلاق' : 'বন্ধ করুন'}
              </button>
            </div>
          </div>
        ) : isSuccess && submittedData ? (
          <div className="p-6 sm:p-7 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#E8F4EF] border border-[#B6DEC9] flex items-center justify-center text-[#0F5E54] shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#0F3D34] font-serif">
                {isEn ? 'Rating Submitted Successfully!' : isAr ? 'تم إرسال التقييم بنجاح!' : 'রেটিং সফলভাবে সম্পন্ন হয়েছে!'}
              </h3>
              <p className="text-xs text-[#4F5D57] max-w-sm mx-auto leading-relaxed">
                {isEn
                  ? 'Jazakallahu Khayran! Your feedback and rating have been dispatched to rafi786113@gmail.com.'
                  : isAr
                  ? 'جزاكم الله خيراً! تم إرسال تقييمكم وملاحظاتكم إلى rafi786113@gmail.com.'
                  : 'জাযাকাল্লাহু খাইরান! আপনার রেটিং ও মূল্যবান মতামত rafi786113@gmail.com এ পাঠানো হয়েছে।'}
              </p>
            </div>

            {/* Rating Summary Card */}
            <div className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] text-left space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#14241F]">{submittedData.name}</span>
                <span className="text-[#8C5D0F] font-bold font-mono">
                  {'★'.repeat(submittedData.rating)} {submittedData.rating}.0
                </span>
              </div>
              {submittedData.comment ? (
                <p className="text-[#2C3A34] italic border-l-2 border-[#DFC075] pl-2 py-0.5">
                  "{submittedData.comment}"
                </p>
              ) : (
                <p className="text-[#6B7872] text-[11px] italic">
                  (No written description provided)
                </p>
              )}
              <div className="text-[10px] text-[#6B7872] flex items-center justify-between pt-1 border-t border-[#E6DAC0]">
                <span>{submittedData.categoryTag}</span>
                <span className="text-[#0F5E54] font-mono">✓ Sent to rafi786113@gmail.com</span>
              </div>
            </div>

            {/* Primary Action Button */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsSuccess(false);
                  onClose();
                }}
                className="w-full py-3 px-4 rounded-2xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-98"
              >
                {isEn ? 'Done' : isAr ? 'تم' : 'সম্পন্ন (Done)'}
              </button>

              <div className="flex items-center justify-center gap-4 pt-1">
                <a
                  href={`mailto:rafi786113@gmail.com?subject=${encodeURIComponent(`[Noor App Rating] ${submittedData.rating}★ from ${submittedData.name}`)}&body=${encodeURIComponent(
                    `✨ New Noor App Rating Received ✨\n\n` +
                    `👤 Rater Name: ${submittedData.name}\n` +
                    `⭐ Rating Value: ${submittedData.rating} / 5 (${'★'.repeat(submittedData.rating)}${'☆'.repeat(5 - submittedData.rating)})\n` +
                    `🏷️ Category: ${submittedData.categoryTag}\n` +
                    `📍 Location: ${submittedData.location}\n\n` +
                    `💬 Description / User Feedback:\n` +
                    `${submittedData.comment || '(No description provided)'}\n\n` +
                    `-----------------------------------------\n` +
                    `Delivered to: rafi786113@gmail.com`
                  )}`}
                  className="flex items-center gap-1.5 text-[11px] text-[#8C5D0F] hover:text-[#B47D1E] font-medium transition-colors cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Send via Email App' : isAr ? 'إرسال عبر البريد' : 'ইমেইল অ্যাপ খুলুন'}</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const text = `To: rafi786113@gmail.com\nSubject: [Noor App Rating] ${submittedData.rating}★ from ${submittedData.name}\n\nRater Name: ${submittedData.name}\nRating: ${submittedData.rating}/5\nCategory: ${submittedData.categoryTag}\nLocation: ${submittedData.location}\nDescription: ${submittedData.comment}`;
                    void copyTextToClipboard(text);
                    setCopiedReview(true);
                    setTimeout(() => setCopiedReview(false), 2000);
                  }}
                  className="flex items-center gap-1 text-[11px] text-[#5B6862] hover:text-[#14241F] transition-colors cursor-pointer"
                >
                  {copiedReview ? (
                    <>
                      <Check className="w-3 h-3 text-[#0F5E54]" />
                      <span className="text-[#0F5E54] font-medium">{isEn ? 'Copied' : 'কপি হয়েছে'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#6B7872]" />
                      <span>{isEn ? 'Copy Details' : 'তথ্য কপি'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
            {/* Visual Graphic Header matching user reference image */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="relative w-28 h-24 mb-2 flex items-center justify-center">
                {/* Decorative glowing background */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#DFC075]/35 via-[#FAF3E3] to-transparent rounded-full blur-xl" />
                
                {/* Smartphone illustration mockup */}
                <div className="relative w-20 h-24 rounded-2xl bg-[#FFFDF8] border-2 border-[#DFC075] shadow-md flex flex-col items-center justify-center p-1.5">
                  <div className="w-6 h-1 rounded-full bg-[#E6DAC0] mb-1" />
                  <div className="w-full h-14 rounded-lg bg-[#FDF3DC] border border-[#E6DAC0] flex items-center justify-center">
                    <Star className="w-8 h-8 text-[#B47D1E] fill-[#B47D1E] animate-pulse" />
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#E6DAC0] mt-1" />
                </div>

                {/* Floating dynamic idea badge */}
                <div className="absolute -top-1 -right-2 p-1 rounded-full bg-[#FFFDF8] border border-[#DFC075] shadow-sm">
                  <DynamicIdeaIcon className="w-4 h-4" />
                </div>
              </div>

              <h2 className="text-xl font-bold text-[#14241F] tracking-tight font-serif">
                {isEn ? 'Rate your experience with us!' : isAr ? 'قيّم تجربتك معنا' : 'আপনার অভিজ্ঞতা রেটিং দিন!'}
              </h2>
              <p className="text-xs text-[#5B6862] mt-1 max-w-xs">
                {isEn
                  ? 'How is your journey with Noor Quran & Arabic Grammar?'
                  : isAr
                  ? 'كيف كانت تجربتك مع نور في دراسة القرآن وقواعد النحو؟'
                  : 'নূর অ্যাপে কুরআন ও আরবি ব্যাকরণ চর্চায় আপনার অভিজ্ঞতা কেমন?'}
              </p>
            </div>

            {/* Interactive Stars */}
            <div className="flex flex-col items-center space-y-2">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSelectedRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-1 rounded-xl transition-transform hover:scale-115 active:scale-95 focus:outline-none cursor-pointer"
                      aria-label={`${star} star`}
                    >
                      <Star
                        className={`w-9 h-9 transition-colors ${
                          isFilled
                            ? 'text-[#C48B28] fill-[#C48B28] drop-shadow-[0_2px_6px_rgba(196,139,40,0.3)]'
                            : 'text-[#D5C9AD] hover:text-[#B47D1E]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Sentiment Label */}
              <div className="text-sm font-bold text-[#8C5D0F] tracking-wide transition-all">
                {getSentimentLabel(activeRating)}
              </div>
            </div>

            {/* Aspect / Category Tags */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#2C3A34] block text-center">
                {getPromptQuestion(activeRating)}
              </label>
              <div className="flex flex-wrap justify-center gap-1.5">
                {CATEGORY_TAGS.map((cat) => {
                  const isSelected = selectedTag === cat.id;
                  const label = isEn ? cat.en : isAr ? cat.ar : cat.bn;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedTag(cat.id)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer font-medium ${
                        isSelected
                          ? 'bg-[#0F3D34] text-white border-[#0F3D34] shadow-xs font-semibold'
                          : 'bg-[#FFFDF8] text-[#4F5D57] border-[#E6DAC0] hover:bg-[#FAF3E3] hover:text-[#14241F]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* User Feedback Comment Input */}
            <div className="space-y-2">
              <div className="relative">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Any other suggestions or thoughts?'
                      : isAr
                      ? 'أي اقتراحات أو ملاحظات أخرى؟'
                      : 'আপনার কোনো মূল্যবান পরামর্শ বা মতামত লিখুন...'
                  }
                  rows={2}
                  className="w-full text-xs px-3.5 py-2.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#14241F] placeholder:text-[#8A948E] resize-none transition-all"
                />
              </div>

              {/* Name (Strictly Required) & Location Fields */}
              <div className="space-y-2">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label className="font-semibold text-[#14241F] flex items-center gap-1">
                      <span>{isEn ? 'Your Name' : isAr ? 'اسمك الكريم' : 'আপনার নাম'}</span>
                      <span className="text-[#C93B4B] font-bold">*</span>
                      <span className="text-[10px] text-[#8C5D0F] font-medium">
                        ({isEn ? 'Required' : isAr ? 'مطلوب' : 'বাধ্যতামূলক'})
                      </span>
                    </label>
                    {nameError && (
                      <span className="text-[11px] text-[#9F2433] font-semibold animate-in fade-in">
                        {nameError}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError && e.target.value.trim()) {
                        setNameError(null);
                      }
                    }}
                    placeholder={isEn ? 'Enter your full name *' : isAr ? 'أدخل اسمك الكامل *' : 'আপনার পুরো নাম লিখুন *'}
                    className={`w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border transition-all text-[#14241F] placeholder:text-[#8A948E] focus:outline-none ${
                      nameError
                        ? 'border-[#C93B4B] ring-2 ring-[#C93B4B]/20'
                        : 'border-[#E6DAC0] focus:border-[#0F3D34]'
                    }`}
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={isEn ? 'City / Location (e.g. Khulna)' : isAr ? 'المدينة (مثل: مكة المكرمة)' : 'শহর / অবস্থান (যেমন: খুলনা)'}
                    className="w-full text-xs px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#14241F] placeholder:text-[#8A948E]"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons: Submit & Skip */}
            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-2xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-sm shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                {isSubmitting
                  ? (isEn ? 'Submitting...' : isAr ? 'جارِ الإرسال...' : 'জমা দেওয়া হচ্ছে...')
                  : (isEn ? 'Submit' : isAr ? 'إرسال التقييم' : 'জমা দিন')}
              </button>

              <button
                type="button"
                onClick={handleSkip}
                className="w-full py-2 text-xs text-[#5B6862] hover:text-[#14241F] transition-colors text-center cursor-pointer font-medium"
              >
                {isEn ? 'Skip for now' : isAr ? 'تخطي الآن' : 'পরে করবো (Skip)'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
