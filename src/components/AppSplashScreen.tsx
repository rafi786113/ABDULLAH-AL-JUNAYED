/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Heart } from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';

interface AppSplashScreenProps {
  isOpen: boolean;
  onFinish: () => void;
  language: ExplanationLanguage;
}

/**
 * Telegram-style Automatic App Intro / Splash Screen
 * Automatically displays the official "نور" logo and brand theme upon opening the app,
 * animates a smooth GPU progress indicator, and fades directly into the main app interface.
 */
export const AppSplashScreen: React.FC<AppSplashScreenProps> = ({
  isOpen,
  onFinish,
  language,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [runId, setRunId] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const hasFinishedRef = useRef(false);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isEn = language === 'en';
  const isAr = language === 'ar';

  const clearTimers = () => {
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (doneTimerRef.current) {
      clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimers();

    if (!isOpen) {
      hasFinishedRef.current = false;
      setIsFadingOut(false);
      return;
    }

    hasFinishedRef.current = false;
    setIsFadingOut(false);
    setImgFailed(false);
    setRunId((n) => n + 1);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const durationMs = prefersReducedMotion ? 550 : 1100;
    const fadeMs = prefersReducedMotion ? 180 : 260;

    fadeTimerRef.current = setTimeout(() => {
      setIsFadingOut(true);
      doneTimerRef.current = setTimeout(() => {
        if (!hasFinishedRef.current) {
          hasFinishedRef.current = true;
          onFinishRef.current();
        }
      }, fadeMs);
    }, durationMs);

    return clearTimers;
  }, [isOpen]);

  if (!isOpen) return null;

  // Immediate dismiss if user taps anywhere
  const handleImmediateSkip = () => {
    if (hasFinishedRef.current) return;
    clearTimers();
    setIsFadingOut(true);
    doneTimerRef.current = setTimeout(() => {
      if (!hasFinishedRef.current) {
        hasFinishedRef.current = true;
        onFinishRef.current();
      }
    }, 220);
  };

  return (
    <div
      onClick={handleImmediateSkip}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-between p-6 select-none cursor-pointer transition-[opacity,transform] ease-out ${
        isFadingOut
          ? 'opacity-0 scale-[1.015] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
      style={{
        transitionDuration: '220ms',
        willChange: 'opacity, transform',
        transform: isFadingOut ? 'translateZ(0) scale(1.015)' : 'translateZ(0) scale(1)',
        background: 'radial-gradient(ellipse at 50% 35%, #FFFDF8 0%, #FCFBF4 55%, #F4EBD4 100%)',
      }}
      aria-label="App Splash Screen"
      role="banner"
    >
      {/* Subtle sandstone geometric texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.055]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #0F3D34 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Soft warm sandstone radial glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(235,204,132,0.36) 0%, rgba(15,61,52,0.06) 48%, transparent 72%)',
        }}
      />

      {/* Top spacer / subtle Bismillah */}
      <div className="w-full pt-6 flex flex-col items-center text-center">
        <span className="font-amiri text-base sm:text-lg text-[#0F3D34]/85 tracking-wide">
          بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
        </span>
      </div>

      {/* Center Hero: Official "نور" Logo + Title */}
      <div className="flex flex-col items-center text-center space-y-4 my-auto">
        <div className="relative group">
          <div
            className="absolute -inset-6 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(212,162,67,0.28) 0%, rgba(15,61,52,0.08) 52%, transparent 72%)',
            }}
          />

          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 bg-gradient-to-tr from-[#C48B28] via-[#EED28C] to-[#0F3D34]/70 shadow-lg flex items-center justify-center">
            <div className="w-full h-full rounded-full p-0.5 bg-[#311D2B] border border-[#EED28C]/60 flex items-center justify-center overflow-hidden">
              {!imgFailed ? (
                <img
                  src="/assets/noor-logo-clean.png"
                  alt="نور Noor Logo"
                  className="w-full h-full object-cover rounded-full select-none"
                  loading="eager"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <span className="font-amiri text-3xl font-bold text-[#F1D69B] select-none">
                  نور
                </span>
              )}
            </div>
          </div>
        </div>

        {/* App Title */}
        <div className="space-y-1 pt-1">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide text-[#0F3D34] font-amiri">
            نُـــــور <span className="text-xl sm:text-2xl font-sans text-[#B47D1E] font-medium">| NOOR</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5D57] font-medium tracking-tight">
            {isEn
              ? 'Quran, Hadith & Classical Arabic Grammar'
              : isAr
              ? 'علوم القرآن والحديث النبوي والنحو والصرف'
              : 'পবিত্র কুরআন, হাদীস ও আরবি ব্যাকরণ প্ল্যাটফর্ম'}
          </p>
        </div>
      </div>

      {/* Bottom Area: Sleek GPU-composited Loading Line & Community Dedication */}
      <div className="w-full max-w-xs flex flex-col items-center pb-8 space-y-3">
        <div className="w-full h-1.5 bg-[#EFE6D2] rounded-full overflow-hidden border border-[#E4D7BA] relative">
          <div
            key={runId}
            className="h-full w-full bg-gradient-to-r from-[#0F3D34] via-[#1C6E5E] to-[#C48B28] rounded-full"
            style={{
              transformOrigin: isAr ? 'right center' : 'left center',
              willChange: 'transform',
              animation: 'noorSplashProgress 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#5B6862]">
          <Heart className="w-3 h-3 text-[#0F3D34] fill-[#0F3D34]/20" />
          <span>
            {isEn
              ? 'For knowledge seekers of Bangladesh'
              : isAr
              ? 'لطالبي العلم في بنغلاديش وأنحاء العالم'
              : 'বাংলাদেশের সকল জ্ঞানপিপাসুদের জন্য'}
          </span>
        </div>
      </div>
    </div>
  );
};
