/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  CheckCircle2,
  List,
  Search,
  Clock,
} from 'lucide-react';
import { ASMA_UL_HUSNA, AsmaUlHusnaEntry } from '../data/asmaUlHusna';
import { ExplanationLanguage } from '../types/grammar';
import { speakArabic, stopArabicSpeech, preloadArabicSpeech } from '../utils/speech';

interface AsmaUlHusnaViewProps {
  language: ExplanationLanguage;
}

const STORAGE_KEY = 'noor_asma_99_progress_v1';
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const TOTAL_NAMES = ASMA_UL_HUSNA.length; // 99
const STEP_ANGLE_DEG = 360 / TOTAL_NAMES;

interface AsmaProgressState {
  currentIndex: number;
  recitedCount: number;
  completed: boolean;
  completedAt: number | null;
  lastActiveAt: number;
}

function createFreshState(now = Date.now()): AsmaProgressState {
  return {
    currentIndex: 0,
    recitedCount: 0,
    completed: false,
    completedAt: null,
    lastActiveAt: now,
  };
}

function loadAndReconcileProgress(): AsmaProgressState {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState(now);
    const parsed = JSON.parse(raw) as Partial<AsmaProgressState>;
    const currentIndex =
      typeof parsed.currentIndex === 'number' && parsed.currentIndex >= 0 && parsed.currentIndex < TOTAL_NAMES
        ? Math.floor(parsed.currentIndex)
        : 0;
    const recitedCount =
      typeof parsed.recitedCount === 'number' && parsed.recitedCount >= 0 && parsed.recitedCount <= TOTAL_NAMES
        ? Math.floor(parsed.recitedCount)
        : 0;
    const completed = Boolean(parsed.completed) || recitedCount >= TOTAL_NAMES;
    const completedAt = typeof parsed.completedAt === 'number' ? parsed.completedAt : null;
    const lastActiveAt = typeof parsed.lastActiveAt === 'number' ? parsed.lastActiveAt : now;

    if (completed) {
      // Finished: keep showing Finished status until 24 hours have elapsed, then auto-reset
      if (completedAt && now - completedAt >= TWENTY_FOUR_HOURS_MS) {
        return createFreshState(now);
      }
      return {
        currentIndex,
        recitedCount: TOTAL_NAMES,
        completed: true,
        completedAt: completedAt || lastActiveAt,
        lastActiveAt,
      };
    }

    // Unfinished: preserve exact left-off spot if within 24 hours; reset if inactive >= 24 hours
    if ((recitedCount > 0 || currentIndex > 0) && now - lastActiveAt >= TWENTY_FOUR_HOURS_MS) {
      return createFreshState(now);
    }

    return {
      currentIndex,
      recitedCount,
      completed: false,
      completedAt: null,
      lastActiveAt,
    };
  } catch {
    return createFreshState(now);
  }
}

function formatRemainingDuration(ms: number, lang: ExplanationLanguage): string {
  const clamped = Math.max(0, ms);
  const totalMinutes = Math.ceil(clamped / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (lang === 'bn') {
    return `${hours} ঘণ্টা ${minutes} মিনিট`;
  }
  if (lang === 'ar') {
    return `${hours} ساعة و ${minutes} دقيقة`;
  }
  return `${hours}h ${minutes}m`;
}

export const AsmaUlHusnaView: React.FC<AsmaUlHusnaViewProps> = ({ language }) => {
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const [progress, setProgress] = useState<AsmaProgressState>(() => loadAndReconcileProgress());
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showDirectory, setShowDirectory] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [logoPulse, setLogoPulse] = useState<boolean>(false);

  const pulseTimerRef = useRef<number | null>(null);
  const progressRef = useRef<AsmaProgressState>(progress);
  progressRef.current = progress;

  // Persist every progress update cleanly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota failures
    }
  }, [progress]);

  // Periodically check the 24-hour auto-reset boundary while open
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentNow = Date.now();
      setNowTs(currentNow);
      setProgress((prev) => {
        if (prev.completed && prev.completedAt && currentNow - prev.completedAt >= TWENTY_FOUR_HOURS_MS) {
          return createFreshState(currentNow);
        }
        if (
          !prev.completed &&
          (prev.recitedCount > 0 || prev.currentIndex > 0) &&
          currentNow - prev.lastActiveAt >= TWENTY_FOUR_HOURS_MS
        ) {
          return createFreshState(currentNow);
        }
        return prev;
      });
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const triggerSpeak = useCallback((arabicText: string, force = false) => {
    if (!force && !voiceEnabled) return;
    speakArabic(
      arabicText,
      () => setIsSpeaking(false),
      () => setIsSpeaking(true)
    );
  }, [voiceEnabled]);

  useEffect(() => {
    if (!voiceEnabled) return;
    const next1 = ASMA_UL_HUSNA[(progress.currentIndex + 1) % TOTAL_NAMES];
    if (next1) preloadArabicSpeech(next1.arabic);
  }, [progress.currentIndex, voiceEnabled]);

  useEffect(() => {
    return () => {
      stopArabicSpeech();
      if (pulseTimerRef.current) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const triggerLogoPulse = useCallback(() => {
    setLogoPulse(true);
    if (pulseTimerRef.current) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => setLogoPulse(false), 260);
  }, []);

  const handleReciteNext = useCallback(() => {
    const now = Date.now();
    setNowTs(now);
    triggerLogoPulse();

    const prev = progressRef.current;
    if (prev.completed) {
      if (prev.completedAt && now - prev.completedAt >= TWENTY_FOUR_HOURS_MS) {
        const fresh = createFreshState(now);
        setProgress(fresh);
        triggerSpeak(ASMA_UL_HUSNA[0].arabic);
      }
      return;
    }

    const nextRecited = Math.min(TOTAL_NAMES, prev.recitedCount + 1);
    if (nextRecited >= TOTAL_NAMES) {
      setProgress({
        currentIndex: TOTAL_NAMES - 1,
        recitedCount: TOTAL_NAMES,
        completed: true,
        completedAt: now,
        lastActiveAt: now,
      });
      return;
    }

    const nextIdx = (prev.currentIndex + 1) % TOTAL_NAMES;
    setProgress({
      currentIndex: nextIdx,
      recitedCount: nextRecited,
      completed: false,
      completedAt: null,
      lastActiveAt: now,
    });
    triggerSpeak(ASMA_UL_HUSNA[nextIdx].arabic);
  }, [triggerSpeak, triggerLogoPulse]);

  const handleStepPrev = useCallback(() => {
    const now = Date.now();
    setNowTs(now);
    const prev = progressRef.current;
    if (prev.completed) return;
    const prevIdx = (prev.currentIndex - 1 + TOTAL_NAMES) % TOTAL_NAMES;
    setProgress({
      ...prev,
      currentIndex: prevIdx,
      lastActiveAt: now,
    });
    triggerSpeak(ASMA_UL_HUSNA[prevIdx].arabic);
  }, [triggerSpeak]);

  const handleJumpToIndex = useCallback(
    (idx: number) => {
      const now = Date.now();
      setNowTs(now);
      const bounded = Math.max(0, Math.min(TOTAL_NAMES - 1, idx));
      const prev = progressRef.current;
      if (!prev.completed) {
        setProgress({
          ...prev,
          currentIndex: bounded,
          lastActiveAt: now,
        });
      }
      triggerSpeak(ASMA_UL_HUSNA[bounded].arabic, true);
    },
    [triggerSpeak]
  );

  const handleManualReset = useCallback(() => {
    const now = Date.now();
    setNowTs(now);
    setIsAutoPlaying(false);
    stopArabicSpeech();
    setIsSpeaking(false);
    setProgress(createFreshState(now));
  }, []);

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (next) {
        const currentEntry = ASMA_UL_HUSNA[progressRef.current.currentIndex] || ASMA_UL_HUSNA[0];
        speakArabic(
          currentEntry.arabic,
          () => setIsSpeaking(false),
          () => setIsSpeaking(true)
        );
      } else {
        stopArabicSpeech();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  // Auto-play progression every 3.4s (and stop cleanly when all 99 names complete)
  useEffect(() => {
    if (progress.completed && isAutoPlaying) {
      setIsAutoPlaying(false);
      return;
    }
    if (!isAutoPlaying || progress.completed) return;
    const id = window.setInterval(() => {
      handleReciteNext();
    }, 3400);
    return () => window.clearInterval(id);
  }, [isAutoPlaying, progress.completed, handleReciteNext]);

  const activeName: AsmaUlHusnaEntry = ASMA_UL_HUSNA[progress.currentIndex] || ASMA_UL_HUSNA[0];
  const remainingCount = Math.max(0, TOTAL_NAMES - progress.recitedCount);

  // Segment count out of 10 blocks: tracks completion progress (0..10)
  const completedSegments = progress.completed
    ? 10
    : Math.min(10, Math.floor((progress.recitedCount / TOTAL_NAMES) * 10) + (progress.recitedCount > 0 ? 1 : 0));

  // Color progression for segmented bar: warm red-orange early -> amber mid -> emerald near/at completion
  const activeSegmentColor =
    progress.completed || completedSegments >= 9
      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
      : completedSegments >= 6
      ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.45)]'
      : 'bg-[#FF5533] shadow-[0_0_8px_rgba(255,85,51,0.5)]';

  // Rotation angle keeps activeName aligned straight up at 12 o'clock (-90deg)
  const dialRotationDeg = -(progress.currentIndex * STEP_ANGLE_DEG);

  const resetCountdownText = useMemo(() => {
    if (progress.completed && progress.completedAt) {
      const leftMs = progress.completedAt + TWENTY_FOUR_HOURS_MS - nowTs;
      return formatRemainingDuration(leftMs, language);
    }
    if (!progress.completed && (progress.recitedCount > 0 || progress.currentIndex > 0)) {
      const leftMs = progress.lastActiveAt + TWENTY_FOUR_HOURS_MS - nowTs;
      return formatRemainingDuration(leftMs, language);
    }
    return null;
  }, [progress, nowTs, language]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ASMA_UL_HUSNA;
    return ASMA_UL_HUSNA.filter(
      (entry) =>
        entry.arabic.includes(searchQuery.trim()) ||
        entry.transliteration.toLowerCase().includes(q) ||
        entry.meaning.en.toLowerCase().includes(q) ||
        entry.meaning.bn.toLowerCase().includes(q) ||
        entry.meaning.ar.includes(searchQuery.trim()) ||
        String(entry.number) === q
    );
  }, [searchQuery]);

  // Localized copy
  const headerTitle = isBn
    ? 'আল্লাহর ৯৯টি গুণবাচক নাম'
    : isAr
    ? 'أسماء الله الحسنى'
    : '99 NAMES OF ALLAH';

  const barLabel = progress.completed
    ? isBn
      ? 'সমাপ্ত (৯৯/৯৯)'
      : isAr
      ? 'مكتمل (٩٩/٩٩)'
      : 'FINISHED'
    : isBn
    ? 'বাকি আছে'
    : isAr
    ? 'المتبقي'
    : 'REMAINING';

  const heartPrompt = isBn
    ? 'অন্তর থেকে বিনয়ের সাথে জপুন'
    : isAr
    ? 'ردّدها في قلبك بخشوع'
    : 'SAY IT IN YOUR HEART';

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-20 animate-in fade-in duration-300">
      {/* Main Dark Radial Dial Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#101216] via-[#090A0D] to-[#060709] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.45)] px-4 sm:px-8 py-6 sm:py-8 text-white">
        {/* Subtle ambient red/gold backlight behind dial (smooth radial gradient, no heavy blur filter) */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full opacity-25"
          style={{
            background: progress.completed
              ? 'radial-gradient(circle, rgba(16,185,129,0.5) 0%, rgba(16,185,129,0) 68%)'
              : 'radial-gradient(circle, rgba(255,82,50,0.42) 0%, rgba(255,82,50,0) 68%)',
          }}
        />

        {/* ANNOTATION 1: Language-reactive Top Header Title */}
        <div className="relative z-10 text-center space-y-4 max-w-md mx-auto">
          <h1
            className={`text-xl sm:text-2xl font-bold text-white ${
              isAr ? 'font-amiri text-3xl sm:text-4xl' : isBn ? 'font-bengali' : 'tracking-[0.16em] uppercase'
            }`}
          >
            {headerTitle}
          </h1>

          {/* ANNOTATION 2: Segmented Progress Bar + Remaining / Finished Counter + 24h Window Rule */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs px-0.5">
              <span
                className={`font-semibold tracking-[0.14em] ${
                  progress.completed ? 'text-emerald-400' : 'text-[#A6ADB8]'
                } ${isBn ? 'font-bengali tracking-normal' : ''}`}
              >
                {barLabel}
              </span>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="text-[11px] text-[#7D8590]">
                  {progress.recitedCount}/{TOTAL_NAMES}
                </span>
                <span
                  className={`text-base font-bold ${
                    progress.completed ? 'text-emerald-400' : 'text-[#FF5533]'
                  }`}
                >
                  {remainingCount}
                </span>
              </div>
            </div>

            {/* 10-Block Segmented Capsule Bar */}
            <div className="rounded-xl bg-[#14171D] border border-white/15 p-1.5 shadow-inner">
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: 10 }).map((_, segIdx) => {
                  const isLit = segIdx < completedSegments;
                  return (
                    <div
                      key={segIdx}
                      className={`h-3.5 sm:h-4 rounded-[4px] transition-all duration-300 ${
                        isLit ? activeSegmentColor : 'bg-[#222630]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* 24-Hour Persistence Status Note */}
            {resetCountdownText && (
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8E96A4] pt-0.5">
                <Clock className="w-3 h-3 text-[#D4A243] shrink-0" />
                <span className={isBn ? 'font-bengali' : ''}>
                  {progress.completed
                    ? isBn
                      ? `সম্পন্ন হয়েছে — ${resetCountdownText} পর স্বয়ংক্রিয়ভাবে রিসেট হবে`
                      : isAr
                      ? `اكتمل الذكر — يُعاد التعيين تلقائياً بعد ${resetCountdownText}`
                      : `Finished — auto-resets in ${resetCountdownText}`
                    : isBn
                    ? `আপনার শেষ অবস্থান সংরক্ষিত (${resetCountdownText} পর্যন্ত)`
                    : isAr
                    ? `تم حفظ موضعك (يبقى محفوظاً لمدة ${resetCountdownText})`
                    : `Progress saved from where you left off (${resetCountdownText} left)`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Finished State Banner (Active for 24h after all 99 Names completed) */}
        {progress.completed && (
          <div className="relative z-10 max-w-md mx-auto mt-5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 p-4 text-center space-y-2.5 animate-in zoom-in-95 duration-300">
            <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm sm:text-base">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span className={isBn ? 'font-bengali' : isAr ? 'font-amiri text-lg' : ''}>
                {isBn
                  ? 'মাশাআল্লাহ! ৯৯টি আসমাউল হুসনা পাঠ সম্পন্ন হয়েছে'
                  : isAr
                  ? 'ما شاء الله! أتممت ذكر جميع أسماء الله الحسنى التسعة والتسعين'
                  : 'MashaAllah! All 99 Names Recitation Finished'}
              </span>
            </div>
            <p className={`text-xs text-emerald-100/80 ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? `২৪ ঘণ্টা পর এটি স্বয়ংক্রিয়ভাবে শূন্য থেকে শুরু হবে (${resetCountdownText || '২৪ ঘণ্টা'} বাকি)।`
                : isAr
                ? `سيُعاد البدء تلقائياً من جديد بعد ٢٤ ساعة (المتبقي ${resetCountdownText || '٢٤ ساعة'}).`
                : `Your completed record will remain shown and automatically reset after 24 hours (${resetCountdownText || '24h'} remaining).`}
            </p>
            <button
              type="button"
              onClick={handleManualReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-semibold transition-colors cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {isBn ? 'নতুন করে শুরু করুন' : isAr ? 'ابدأ من جديد الآن' : 'Recite Again Now'}
              </span>
            </button>
          </div>
        )}

        {/* ROTATING 99-NAME RADIAL DIAL */}
        <div className="relative z-10 mx-auto mt-6 mb-4 w-[320px] h-[320px] sm:w-[410px] sm:h-[410px] select-none">
          {/* Outer Dark Metallic Dial Rim */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-b from-[#1A1D24] via-[#111318] to-[#0A0B0E] border border-white/10 shadow-[inset_0_2px_18px_rgba(255,255,255,0.06),0_18px_45px_rgba(0,0,0,0.8)]" />

          {/* Static Top 12-o'clock Red Pointer Needle */}
          <div
            className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
            aria-hidden="true"
          >
            <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[9px] border-l-transparent border-r-transparent border-t-[#FF4828] drop-shadow-[0_0_6px_rgba(255,72,40,0.85)]" />
            <div className="w-[2px] h-[94px] sm:h-[124px] bg-gradient-to-b from-[#FF4828] via-[#FF4828]/70 to-transparent" />
          </div>

          {/* Rotating SVG Wheel containing ALL 99 Names in ARABIC (Annotation 4) */}
          <svg
            viewBox="0 0 640 640"
            className="w-full h-full will-change-transform"
            style={{
              transform: `rotate(${dialRotationDeg}deg)`,
              transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            aria-label="99 Names of Allah Interactive Dial"
          >
            {/* Subtle concentric inner grooves */}
            <circle cx="320" cy="320" r="302" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <circle cx="320" cy="320" r="168" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

            {ASMA_UL_HUSNA.map((entry, idx) => {
              const spokeAngle = idx * STEP_ANGLE_DEG - 90;
              const isActive = idx === progress.currentIndex;
              const isMajorTick = idx % 3 === 0;

              return (
                <g
                  key={entry.number}
                  transform={`translate(320, 320) rotate(${spokeAngle})`}
                  onClick={() => handleJumpToIndex(idx)}
                  className="cursor-pointer"
                >
                  {/* Perimeter Tick Mark */}
                  <line
                    x1={isActive ? 286 : isMajorTick ? 289 : 293}
                    y1={0}
                    x2={301}
                    y2={0}
                    stroke={isActive ? '#FF4D2E' : isMajorTick ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.14)'}
                    strokeWidth={isActive ? 2.4 : isMajorTick ? 1.4 : 0.8}
                    strokeLinecap="round"
                  />

                  {/* ANNOTATION 4: Name on the dial strictly in Arabic script */}
                  <text
                    x={280}
                    y={3}
                    textAnchor="end"
                    fill={isActive ? '#FFFFFF' : '#7D8490'}
                    fontSize={isActive ? '10.6' : '8.7'}
                    fontWeight={isActive ? '700' : '500'}
                    fontFamily="'Amiri', 'Scheherazade New', serif"
                    style={{ userSelect: 'none' }}
                  >
                    {entry.arabic}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* ANNOTATION 3: Centered Circular 3D App Logo Medallion (Tap to Recite Next) */}
          <button
            type="button"
            onClick={handleReciteNext}
            disabled={progress.completed}
            aria-label={isBn ? 'পরবর্তী নাম জপুন' : isAr ? 'الاسم التالي' : 'Recite Next Name'}
            className={`group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] rounded-full flex items-center justify-center transition-transform duration-200 cursor-pointer focus:outline-none ${
              logoPulse ? 'scale-95' : 'hover:scale-[1.03] active:scale-95'
            } disabled:cursor-default disabled:hover:scale-100`}
          >
            {/* Glowing Crimson / Emerald Halo Ring */}
            <div
              className={`absolute inset-0 rounded-full p-[3.5px] transition-colors duration-300 ${
                progress.completed
                  ? 'bg-gradient-to-tr from-emerald-500 via-emerald-300 to-emerald-600 shadow-[0_0_28px_rgba(16,185,129,0.55)]'
                  : 'bg-gradient-to-tr from-[#E6391C] via-[#FF6E4A] to-[#D4A243] shadow-[0_0_28px_rgba(255,75,45,0.55)]'
              }`}
            >
              <div className="w-full h-full rounded-full bg-[#150E14] p-1.5 shadow-[inset_0_4px_12px_rgba(0,0,0,0.85)]">
                {/* 3D Sculpted Circular App Emblem */}
                <div className="relative w-full h-full rounded-full overflow-hidden border border-[#DFBE73]/60 bg-[#311D2B] shadow-[0_8px_18px_rgba(0,0,0,0.75)]">
                  <img
                    src="/assets/noor-logo-clean.png"
                    alt="Noor 3D Emblem"
                    className="w-full h-full object-cover rounded-full select-none"
                    decoding="async"
                  />
                  {/* 3D Glass Bevel & Specular Highlight Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 36%, rgba(0,0,0,0.36) 100%)',
                    }}
                  />
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* ANNOTATION 5 & 6: Heroic Arabic Name (ALWAYS Arabic) + Language-Dependent Meaning */}
        <div className="relative z-10 text-center max-w-lg mx-auto space-y-2 pt-1">
          <div className="text-[11px] font-medium text-[#8C94A2] tabular-nums">
            #{activeName.number} / {TOTAL_NAMES}
            {!isAr && <span className="ml-1.5 text-[#A7B0BE]">· {activeName.transliteration}</span>}
          </div>

          {/* ANNOTATION 5: Always in Arabic (tap to pronounce directly) */}
          <button
            type="button"
            onClick={() => triggerSpeak(activeName.arabic, true)}
            className="group inline-flex items-center justify-center gap-2.5 px-4 py-1 rounded-2xl hover:bg-white/5 active:scale-[0.98] transition-all cursor-pointer"
            title={isBn ? 'উচ্চারণ শুনুন' : isAr ? 'استمع للنطق' : 'Tap to listen'}
            aria-label={`Listen to ${activeName.transliteration}`}
          >
            <h2
              className="font-amiri text-4xl sm:text-5xl font-bold text-white leading-snug drop-shadow-[0_2px_12px_rgba(255,255,255,0.12)]"
              dir="rtl"
            >
              {activeName.arabic}
            </h2>
            <Volume2
              className={`w-5 h-5 shrink-0 transition-colors ${
                isSpeaking
                  ? 'text-[#F3DFB0] animate-pulse'
                  : 'text-white/45 group-hover:text-[#F3DFB0]'
              }`}
            />
          </button>

          {/* ANNOTATION 6: Meaning depends on selected language */}
          <p
            className={`text-base sm:text-xl font-medium text-[#E8EBEF] leading-relaxed ${
              isBn ? 'font-bengali' : isAr ? 'font-amiri text-xl sm:text-2xl' : ''
            }`}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {activeName.meaning[language]}
          </p>

          <p
            className={`text-[11px] sm:text-xs text-[#88909C] pt-0.5 ${
              isBn ? 'font-bengali' : isAr ? 'font-amiri text-sm' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {heartPrompt}
          </p>
        </div>

        {/* Thumb-Zone Interactive Controls */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleStepPrev}
            disabled={progress.completed}
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/85 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            title={isBn ? 'পূর্ববর্তী নাম' : isAr ? 'الاسم السابق' : 'Previous Name'}
            aria-label="Previous Name"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleReciteNext}
            disabled={progress.completed}
            className="min-h-[46px] px-5 sm:px-6 rounded-xl bg-gradient-to-r from-[#E6391C] to-[#FF6238] hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-[0_6px_20px_rgba(230,57,28,0.4)] flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <span className={isBn ? 'font-bengali' : isAr ? 'font-amiri text-base' : ''}>
              {progress.completed
                ? isBn
                  ? '৯৯টি সম্পন্ন হয়েছে'
                  : isAr
                  ? 'تمّت الأسماء الـ ٩٩'
                  : 'All 99 Completed'
                : isBn
                ? 'পাঠ সম্পন্ন ও পরবর্তী নাম'
                : isAr
                ? 'التالي ←'
                : 'Recite & Next'}
            </span>
            {!progress.completed && <ChevronRight className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            disabled={progress.completed}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 ${
              isAutoPlaying
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/85'
            }`}
            title={isBn ? 'অটো তাসবীহ প্লে/পজ' : 'Auto-Play'}
          >
            {isAutoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span className={isBn ? 'font-bengali' : ''}>
              {isAutoPlaying
                ? isBn
                  ? 'বিরতি'
                  : isAr
                  ? 'إيقاف'
                  : 'Pause'
                : isBn
                ? 'অটো জপ'
                : isAr
                ? 'تلقائي'
                : 'Auto'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleVoice}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              voiceEnabled
                ? isSpeaking
                  ? 'bg-[#D4A243]/30 border-[#F3DFB0] text-[#FFF3D1]'
                  : 'bg-[#D4A243]/20 border-[#D4A243]/60 text-[#F3DFB0]'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/75'
            }`}
            title={isBn ? 'আরবি উচ্চারণ চালু/বন্ধ' : isAr ? 'النطق الصوتي' : 'Arabic Voice Pronunciation'}
            aria-label="Toggle Arabic voice pronunciation"
          >
            {voiceEnabled ? (
              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowDirectory((prev) => !prev)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showDirectory
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/85'
            }`}
          >
            <List className="w-4 h-4" />
            <span className={isBn ? 'font-bengali' : ''}>
              {isBn ? 'সব ৯৯টি নাম' : isAr ? 'كل الأسماء' : 'All 99'}
            </span>
          </button>
        </div>
      </section>

      {/* Expandable Searchable 99 Names Reference Grid */}
      {showDirectory && (
        <section className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-4 sm:p-6 space-y-4 shadow-sm animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className={`text-base sm:text-lg font-bold text-[#0F3D34] ${isBn ? 'font-bengali' : ''}`}>
              {isBn
                ? 'আসমাউল হুসনার পূর্ণ তালিকা (১ - ৯৯)'
                : isAr
                ? 'قائمة أسماء الله الحسنى كاملة'
                : 'Complete 99 Names Directory'}
            </h3>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#5B6862] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn ? 'নাম বা অর্থ খুঁজুন...' : isAr ? 'ابحث بالاسم أو المعنى...' : 'Search name or meaning...'
                }
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FCFBF4] border border-[#DFD2B6] text-xs text-[#182420] placeholder:text-[#8A948F] focus:outline-none focus:border-[#0F3D34]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredDirectory.map((entry) => {
              const isCurrent = entry.number - 1 === progress.currentIndex;
              return (
                <button
                  key={entry.number}
                  type="button"
                  onClick={() => handleJumpToIndex(entry.number - 1)}
                  className={`text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] shadow-sm'
                      : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#182420] border-[#E6DAC0]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isCurrent ? 'text-[#F3DFB0]' : 'text-[#0F3D34]'
                        }`}
                      >
                        {entry.number}.
                      </span>
                      <span
                        className={`text-xs font-bold truncate ${
                          isCurrent ? 'text-white' : 'text-[#14241F]'
                        }`}
                      >
                        {entry.transliteration}
                      </span>
                    </div>
                    <p
                      className={`text-xs line-clamp-2 ${
                        isCurrent ? 'text-white/85' : 'text-[#5B6862]'
                      } ${isBn ? 'font-bengali' : ''}`}
                    >
                      {entry.meaning[language]}
                    </p>
                  </div>
                  <span
                    className={`font-amiri text-2xl font-bold shrink-0 ${
                      isCurrent ? 'text-[#F3DFB0]' : 'text-[#0F3D34]'
                    }`}
                    dir="rtl"
                  >
                    {entry.arabic}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
