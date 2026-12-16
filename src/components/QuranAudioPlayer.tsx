/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCw,
  Gauge,
  UserCheck,
  X,
  Volume2,
  VolumeX,
  Eye,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';

export interface ReciterInfo {
  id: string;
  nameEnglish: string;
  nameBangla: string;
  nameArabic: string;
  style: string;
  avatarUrl: string;
}

export const QURAN_RECITERS: ReciterInfo[] = [
  {
    id: 'alafasy',
    nameEnglish: 'Mishary Rashid Alafasy',
    nameBangla: 'মিশারি রাশিদ আল-আফাসি',
    nameArabic: 'مشاري راشد العفاسي',
    style: 'Murattal (مرتل)',
    avatarUrl: '/assets/reciters/alafasy.jpg',
  },
  {
    id: 'sudais',
    nameEnglish: 'Abdul Rahman As-Sudais',
    nameBangla: 'আব্দুর রহমান আস-সুদাইস',
    nameArabic: 'عبد الرحمن السديس',
    style: 'Imam of Masjid Al-Haram (إمام الحرم)',
    avatarUrl: '/assets/reciters/sudais.jpg',
  },
  {
    id: 'minshawi',
    nameEnglish: 'Muhammad Siddiq Al-Minshawi',
    nameBangla: 'মুহাম্মদ সিদ্দিক আল-মিনশাবি',
    nameArabic: 'محمد صديق المنشاوي',
    style: 'Classical Egyptian Tartil (ترتيل)',
    avatarUrl: '/assets/reciters/minshawi.jpg',
  },
  {
    id: 'ghamdi',
    nameEnglish: 'Saad Al-Ghamdi',
    nameBangla: 'সা\'দ আল-গামদি',
    nameArabic: 'سعد الغامدي',
    style: 'Warm Murattal (مرتل)',
    avatarUrl: '/assets/reciters/ghamdi.jpg',
  },
  {
    id: 'husary',
    nameEnglish: 'Mahmoud Khalil Al-Husary',
    nameBangla: 'মাহমুদ খলিল আল-হুসারি',
    nameArabic: 'محمود خليل الحصري',
    style: 'Master of Hafs Tajweed (شيخ المقارئ)',
    avatarUrl: '/assets/reciters/husary.jpg',
  },
  {
    id: 'abdulbasit',
    nameEnglish: 'Abdul Basit Abdus Samad',
    nameBangla: 'আব্দুল বাসিত আব্দুস সামাদ',
    nameArabic: 'عبد الباسط عبد الصمد',
    style: 'Legendary Murattal (مرتل)',
    avatarUrl: '/assets/reciters/abdulbasit.png',
  },
];

export type RepeatMode = 1 | 2 | 3 | 5 | 'infinite';

interface QuranAudioPlayerProps {
  surahNumber: number;
  currentAyahNumber: number;
  totalAyahs: number;
  surahNameArabic: string;
  surahNameBangla: string;
  surahNameEnglish: string;
  audioMap: Record<string, string>; // { alafasy: url, sudais: url, ... }
  isPlaying: boolean;
  onPlayToggle: () => void;
  onNextAyah: () => void;
  onPrevAyah: () => void;
  onSelectAyah: (ayahNum: number) => void;
  language?: ExplanationLanguage;
  autoScroll: boolean;
  onToggleAutoScroll: () => void;
  onClosePlayer: () => void;
}

export const QuranAudioPlayer: React.FC<QuranAudioPlayerProps> = ({
  surahNumber,
  currentAyahNumber,
  totalAyahs,
  surahNameArabic,
  surahNameBangla,
  surahNameEnglish,
  audioMap,
  isPlaying,
  onPlayToggle,
  onNextAyah,
  onPrevAyah,
  language = 'bn',
  autoScroll,
  onToggleAutoScroll,
  onClosePlayer,
}) => {
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const [selectedReciterId, setSelectedReciterId] = useState<string>('alafasy');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>(1);
  const [repeatCountRemaining, setRepeatCountRemaining] = useState<number>(0);
  const [showReciterModal, setShowReciterModal] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeReciter =
    QURAN_RECITERS.find((r) => r.id === selectedReciterId) || QURAN_RECITERS[0];

  // Current audio URL for the selected reciter
  const currentAudioUrl =
    audioMap[selectedReciterId] || audioMap['alafasy'] || '';

  // Clear error state whenever switching reciter or audio track URL
  useEffect(() => {
    setAudioError(null);
  }, [currentAudioUrl]);

  // Synchronize audio element playback state
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = playbackSpeed;

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.error('Audio play error:', err);
        setAudioError(isBn ? 'অডিও চালু হয়নি' : isAr ? 'تعذر التشغيل' : 'Playback failed');
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentAudioUrl, playbackSpeed, isBn, isAr]);

  // Reset repeat counter whenever Ayah changes
  useEffect(() => {
    if (repeatMode === 'infinite') {
      setRepeatCountRemaining(9999);
    } else {
      setRepeatCountRemaining(repeatMode - 1);
    }
    setAudioError(null);
  }, [currentAyahNumber, repeatMode]);

  const handleAudioEnded = () => {
    if (repeatCountRemaining > 0) {
      // Repeat the current verse
      setRepeatCountRemaining((prev) => prev - 1);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((err) => {
          console.error('Audio repeat play error:', err);
          setAudioError(isBn ? 'অডিও চালু হয়নি' : isAr ? 'تعذر التشغيل' : 'Playback failed');
        });
      }
    } else {
      // Move to next verse
      if (currentAyahNumber < totalAyahs) {
        onNextAyah();
      } else {
        // End of Surah
        onPlayToggle();
      }
    }
  };

  const handleSeekBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = rect.width > 0 ? clickX / rect.width : 0;
    const nextTime = ratio * duration;
    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const cycleRepeatMode = () => {
    const modes: RepeatMode[] = [1, 2, 3, 5, 'infinite'];
    const nextIdx = (modes.indexOf(repeatMode) + 1) % modes.length;
    setRepeatMode(modes[nextIdx]);
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
    const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIdx]);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      <audio
        ref={audioRef}
        src={currentAudioUrl}
        preload="auto"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
            setDuration(audioRef.current.duration || 0);
          }
        }}
        onEnded={handleAudioEnded}
        onError={() => setAudioError('Audio stream unavailable')}
      />

      {/* Floating Sticky Bottom Audio Bar */}
      <div className="fixed bottom-16 sm:bottom-0 left-0 right-0 z-40 bg-[#FFFEFA]/98 border-t border-[#DFC075] shadow-[0_-6px_24px_rgba(20,36,31,0.12)] p-2.5 sm:p-4 text-[#14241F] animate-slideUp">
        {/* Progress Bar Header */}
        <div
          onClick={handleSeekBarClick}
          role="slider"
          aria-label="Audio seek progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 0)}
          aria-valuenow={Math.round(currentTime)}
          className="w-full bg-[#EFE6D2] h-2 rounded-full overflow-hidden mb-2.5 relative group cursor-pointer"
        >
          <div
            className="bg-[#0F3D34] h-full rounded-full transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Reciter and Surah / Ayah Info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setShowReciterModal(true)}
              className="relative shrink-0 group cursor-pointer"
              title={isBn ? 'কারী পরিবর্তন করুন' : 'Change Reciter'}
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#DFC075] to-[#B47D1E] p-0.5 shadow-sm">
                <img
                  src={activeReciter.avatarUrl}
                  alt={activeReciter.nameEnglish}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-[#0F3D34] text-white shadow-sm">
                <UserCheck className="w-2.5 h-2.5" />
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs sm:text-sm text-[#14241F] truncate">
                  {isBn ? activeReciter.nameBangla : activeReciter.nameEnglish}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF3E3] border border-[#E6DAC0] text-[#0F3D34] shrink-0 font-mono font-bold">
                  {surahNumber}:{currentAyahNumber}
                </span>
              </div>
              <p className="text-[11px] text-[#5B6862] truncate flex items-center gap-1.5">
                <span>{isBn ? surahNameBangla : surahNameEnglish}</span>
                <span className="text-[#9AA59F]">•</span>
                {audioError ? (
                  <span className="text-rose-700 font-semibold">{audioError}</span>
                ) : (
                  <span className="font-mono text-[#6B7872]">{formatTime(currentTime)} / {formatTime(duration)}</span>
                )}
              </p>
            </div>
          </div>

          {/* Center: Playback Controls */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Prev Ayah */}
            <button
              type="button"
              onClick={onPrevAyah}
              disabled={currentAyahNumber <= 1}
              className="p-2 sm:p-2.5 rounded-full text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              title={isBn ? 'পূর্ববর্তী আয়াত' : 'Previous Ayah'}
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Play/Pause Main Button */}
            <button
              type="button"
              onClick={onPlayToggle}
              className="p-3 sm:p-3.5 rounded-full bg-[#0F3D34] hover:bg-[#165347] text-white font-bold shadow-md active:scale-95 transition-all cursor-pointer"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white" />
              ) : (
                <Play className="w-5 h-5 fill-white ml-0.5" />
              )}
            </button>

            {/* Next Ayah */}
            <button
              type="button"
              onClick={onNextAyah}
              disabled={currentAyahNumber >= totalAyahs}
              className="p-2 sm:p-2.5 rounded-full text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              title={isBn ? 'পরবর্তী আয়াত' : 'Next Ayah'}
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Right: Repeat, Speed, AutoScroll, Close */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Repeat Mode Pill */}
            <button
              type="button"
              onClick={cycleRepeatMode}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                repeatMode !== 1
                  ? 'bg-[#0F3D34] border-[#0F3D34] text-white'
                  : 'bg-[#FAF3E3] border-[#E6DAC0] text-[#5B6862] hover:text-[#14241F]'
              }`}
              title={isBn ? 'আয়াত পুনরাবৃত্তি (হিফজ সহায়ক)' : 'Repeat Verse (Hifz memorization)'}
            >
              <RotateCw className={`w-3.5 h-3.5 ${repeatMode !== 1 ? 'animate-spin-slow' : ''}`} />
              <span className="font-mono text-[11px]">
                {repeatMode === 'infinite' ? '∞' : `${repeatMode}x`}
              </span>
            </button>

            {/* Playback Speed Pill */}
            <button
              type="button"
              onClick={cycleSpeed}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#C9B997] text-xs text-[#14241F] font-mono transition-all cursor-pointer"
              title={isBn ? 'তিলাওয়াতের গতি' : 'Playback Speed'}
            >
              <Gauge className="w-3.5 h-3.5 text-[#0F3D34]" />
              <span>{playbackSpeed}x</span>
            </button>

            {/* Auto-Scroll Toggle */}
            <button
              type="button"
              onClick={onToggleAutoScroll}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                autoScroll
                  ? 'bg-[#0F3D34]/15 border-[#0F3D34]/40 text-[#0F3D34]'
                  : 'bg-[#FAF3E3] border-[#E6DAC0] text-[#6B7872] hover:text-[#14241F]'
              }`}
              title={isBn ? 'তিলাওয়াতের সাথে স্বয়ংক্রিয় স্ক্রোল' : 'Auto-scroll with recitation'}
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Close Player */}
            <button
              type="button"
              onClick={onClosePlayer}
              className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#FAF3E3] transition-colors cursor-pointer"
              title="Close player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Reciter Selector Modal */}
      {showReciterModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14241F]/55 animate-fadeIn"
          onClick={() => setShowReciterModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#FCFBF4] border border-[#E6DAC0] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3]">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#14241F] font-serif">
                  {isBn ? 'বিশ্বখ্যাত কারী নির্বাচন করুন' : isAr ? 'اختر القارئ المفضل' : 'Choose Famous Reciter'}
                </h3>
                <p className="text-xs text-[#5B6862]">
                  {isBn ? 'উচ্চমানের অডিও তিলাওয়াত ও তারতীল' : 'High quality audio recitation with Tartil'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReciterModal(false)}
                className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#EFE6D2] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5">
              {QURAN_RECITERS.map((reciter) => {
                const isSelected = selectedReciterId === reciter.id;

                return (
                  <div
                    key={reciter.id}
                    onClick={() => {
                      setSelectedReciterId(reciter.id);
                      setShowReciterModal(false);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#F5E0A9] border-[#C99B3B] shadow-xs'
                        : 'bg-[#FAF3E3] border-[#E6DAC0] hover:border-[#0F3D34]/40 hover:bg-[#F4EBD4]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#EFE6D2] border border-[#D8CBAF] shrink-0">
                        <img
                          src={reciter.avatarUrl}
                          alt={reciter.nameEnglish}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-[#14241F] truncate">
                            {isBn ? reciter.nameBangla : reciter.nameEnglish}
                          </h4>
                          <span className="font-amiri text-xs text-[#0F3D34] font-semibold" dir="rtl">{reciter.nameArabic}</span>
                        </div>
                        <p className="text-xs text-[#5B6862] truncate">{reciter.style}</p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <span className="px-3 py-1 rounded-full bg-[#0F3D34] text-white text-xs font-bold shadow-xs">
                          {isBn ? 'সক্রিয়' : 'In Use'}
                        </span>
                      ) : (
                        <span className="text-xs text-[#0F3D34] font-semibold px-2 py-1 rounded hover:bg-[#EFE6D2]">
                          {isBn ? 'বাছাই করুন' : 'Select'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
