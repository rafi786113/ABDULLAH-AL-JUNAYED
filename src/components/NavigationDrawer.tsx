/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  X,
  BookMarked,
  Languages,
  Layers,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Table,
  Compass,
  Clock,
  CloudSun,
  MessageSquare,
  History,
  Trash2,
  Star,
  GitBranch,
  FileText,
  Volume2,
  ArrowRight,
  HelpCircle,
  BookmarkCheck,
  Check,
  Wifi,
  Globe,
  UserCircle2,
  ShieldCheck,
  Users,
  Crown,
  RefreshCw,
  Image as ImageIcon,
  LayoutGrid,
  Bell,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import type { AppRatingSummary } from '../types/rating';
import { AppLogoIcon } from './AppLogo';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { useAuth } from '../contexts/AuthContext';
import {
  isApkEnvironment,
  getConfiguredServerBase,
  setConfiguredServerBase,
  DEFAULT_CLOUD_APP_URL,
} from '../utils/apkFetchBridge';
import {
  getAnalysisHistory,
  deleteHistoryItem,
  clearAnalysisHistory,
  AnalysisHistoryItem,
} from '../utils/analysisHistory';

export type AppFeatureMode =
  | 'home'
  | 'grammar'
  | 'quran'
  | 'bukhari'
  | 'muslim'
  | 'translate'
  | 'names99'
  | 'wallpapers'
  | 'salat'
  | 'compass'
  | 'weather'
  | 'notifications'
  | 'contact';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeMode: AppFeatureMode;
  onSelectFeature: (mode: AppFeatureMode) => void;
  language: ExplanationLanguage;
  onLanguageChange: (lang: ExplanationLanguage) => void;
  onOpenAbwabModal: () => void;
  onOpenTasreefModal?: () => void;
  hasTasreef: boolean;
  onSelectHistoryItem?: (item: AnalysisHistoryItem) => void;
  onOpenIntroModal?: () => void;
  ratingsSummary?: AppRatingSummary | null;
  onOpenReviewsModal?: () => void;
  onOpenAccountModal?: () => void;
  onOpenWidgetModal?: () => void;
}

const BookEmojiIcon: React.FC<{ className?: string }> = () => (
  <span className="text-base select-none leading-none">📚</span>
);

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
  activeMode,
  onSelectFeature,
  language,
  onLanguageChange,
  onOpenAbwabModal,
  onOpenTasreefModal,
  hasTasreef,
  onSelectHistoryItem,
  ratingsSummary,
  onOpenReviewsModal,
  onOpenAccountModal,
  onOpenWidgetModal,
}) => {
  const {
    user: authUser,
    profile: authProfile,
    isOwnerAccount,
    ownerAccountStats,
    ownerStatsLoading,
    ownerStatsError,
    fetchOwnerAccountStats,
  } = useAuth();
  const isEn = language === 'en';
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [stripHoveredKey, setStripHoveredKey] = useState<string | null>(null);
  const [showOwnerAccountsList, setShowOwnerAccountsList] = useState<boolean>(false);

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    grammar: true,
    quran: true,
    hadith: true,
    tools: false,
    history: false,
    settings: false,
  });

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const isApk = isApkEnvironment();
  const [serverUrlInput, setServerUrlInput] = useState<string>(() => getConfiguredServerBase());
  const [serverSavedFeedback, setServerSavedFeedback] = useState<boolean>(false);

  useEffect(() => {
    const refresh = () => setHistoryItems(getAnalysisHistory());
    if (isOpen) {
      refresh();
      setIsExpanded(false);
      setStripHoveredKey(null);
      if (isOwnerAccount) {
        void fetchOwnerAccountStats();
      }
    }
    window.addEventListener('noor_history_updated', refresh);
    return () => window.removeEventListener('noor_history_updated', refresh);
  }, [isOpen, isOwnerAccount, fetchOwnerAccountStats]);

  const handleDeleteHistory = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = deleteHistoryItem(id);
    setHistoryItems(updated);
  };

  const handleClearAllHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearAnalysisHistory();
    setHistoryItems([]);
  };

  const handleSelectHistory = (item: AnalysisHistoryItem) => {
    if (onSelectHistoryItem) {
      onSelectHistoryItem(item);
    }
    onClose();
  };

  const formatTimeAgo = (timestamp: number) => {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return isEn ? 'Just now' : isAr ? 'الآن' : 'এইমাত্র';
    if (diff < 3600) {
      const mins = Math.floor(diff / 60);
      return isEn ? `${mins}m ago` : isAr ? `منذ ${mins} د` : `${mins} মি. আগে`;
    }
    if (diff < 86400) {
      const hours = Math.floor(diff / 3600);
      return isEn ? `${hours}h ago` : isAr ? `منذ ${hours} س` : `${hours} ঘণ্টা আগে`;
    }
    const days = Math.floor(diff / 86400);
    return isEn ? `${days}d ago` : isAr ? `منذ ${days} ي` : `${days} দিন আগে`;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Clean Dim Backdrop (avoids GPU-heavy full-screen blur over WebGL canvas) */}
      <div
        className="fixed inset-0 bg-[#14241F]/50 transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* STAGE 1: FIRST STRIP VIEW */}
      {!isExpanded && (
        <aside
          role="navigation"
          aria-label="Navigation Strip"
          className="relative ml-0 mr-auto w-[72px] sm:w-[76px] bg-[#FAF3E3] border-r border-[#E6DAC0] shadow-xl flex flex-col items-center justify-between py-4 h-full z-10 select-none animate-in slide-in-from-left duration-200"
        >
          {/* Top Section: Logo + ( > ) Expand */}
          <div className="flex flex-col items-center gap-3 w-full px-2 shrink-0">
            <div
              className="p-1 rounded-xl bg-[#FCFBF4] border border-[#E6DAC0] shadow-sm cursor-pointer hover:border-[#0F3D34]/40 transition-colors"
              onClick={() => setIsExpanded(true)}
              title={isEn ? 'Noor App' : 'নূর অ্যাপ'}
            >
              <AppLogoIcon size="sm" />
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="w-8 h-8 rounded-full bg-[#FCFBF4] hover:bg-[#0F3D34] text-[#0F3D34] hover:text-white border border-[#E0D2B4] flex items-center justify-center transition-all cursor-pointer shadow-sm group active:scale-95"
              title={isEn ? 'Expand Full Navigation' : isAr ? 'توسيع القائمة' : 'পূর্ণ নেভিগেশন ভিউ খুলুন (>)'}
              aria-label="Expand navigation view"
            >
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <div className="w-8 h-[1px] bg-[#E4D7BC] my-0.5" />
          </div>

          {/* Middle Section: Icon Rail */}
          <div className="flex-1 flex flex-col items-center gap-2.5 w-full px-2 py-2 overflow-y-auto no-scrollbar">
            {/* Grammar & Morphology */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setStripHoveredKey('grammar')}
              onMouseLeave={() => setStripHoveredKey(null)}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('grammar');
                  onClose();
                }}
                className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeMode === 'grammar'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#182420] border border-[#E6DAC0]'
                }`}
                title={isBn ? 'নাহু ও সরফ ব্যাকরণ' : 'Sarf & Nahw Grammar'}
              >
                <BookEmojiIcon />
              </button>

              {stripHoveredKey === 'grammar' && (
                <div className="absolute left-full ml-3 top-0 z-50 min-w-[220px] bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl p-3 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                  <span className="text-[10px] uppercase font-bold text-[#0F3D34] tracking-wider font-bengali block mb-2 px-1">
                    {isBn ? 'নাহু ও সরফ ব্যাকরণ' : 'Sarf & Nahw Grammar'}
                  </span>
                  <div className="relative pl-3 border-l-2 border-[#E0D3B7] space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('grammar');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'ঐতিহ্যবাহী তারকীব বৃক্ষ' : 'Classical Tarkib Tree'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('grammar');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'শব্দভিত্তিক তাহকীক ও ইরাব' : 'Word Morphology & Irab'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAbwabModal();
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? '৩৯টি আবওয়াব বিশ্বকোষ' : '39 Abwab Encyclopedia'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Holy Quran */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setStripHoveredKey('quran')}
              onMouseLeave={() => setStripHoveredKey(null)}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('quran');
                  onClose();
                }}
                className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeMode === 'quran'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#0F3D34] border border-[#E6DAC0]'
                }`}
                title={isBn ? 'পবিত্র কুরআনুল কারীম' : 'The Holy Quran'}
              >
                <UploadedBookOpenIcon className="w-7 h-7" />
              </button>

              {stripHoveredKey === 'quran' && (
                <div className="absolute left-full ml-3 top-0 z-50 min-w-[210px] bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl p-3 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                  <span className="text-[10px] uppercase font-bold text-[#0F3D34] tracking-wider font-bengali block mb-2 px-1">
                    {isBn ? 'পবিত্র কুরআনুল কারীম' : 'The Holy Quran'}
                  </span>
                  <div className="relative pl-3 border-l-2 border-[#E0D3B7] space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('quran');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? '১১৪টি পূর্ণাঙ্গ সূরা ও অনুবাদ' : '114 Surahs Explorer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('quran');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'প্রখ্যাত কারীগণের তিলাওয়াত' : 'Audio Recitations'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sahih Hadiths */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setStripHoveredKey('hadith')}
              onMouseLeave={() => setStripHoveredKey(null)}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('bukhari');
                  onClose();
                }}
                className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeMode === 'bukhari' || activeMode === 'muslim'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#0F3D34] border border-[#E6DAC0]'
                }`}
                title={isBn ? 'সহীহ হাদিস ভাণ্ডার' : 'Hadith Collections'}
              >
                <BookMarked className="w-5 h-5" />
              </button>

              {stripHoveredKey === 'hadith' && (
                <div className="absolute left-full ml-3 top-0 z-50 min-w-[200px] bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl p-3 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                  <span className="text-[10px] uppercase font-bold text-[#0F3D34] tracking-wider font-bengali block mb-2 px-1">
                    {isBn ? 'সহীহ হাদিস ভাণ্ডার' : 'Hadith Collections'}
                  </span>
                  <div className="relative pl-3 border-l-2 border-[#E0D3B7] space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('bukhari');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'সহীহ আল-বুখারী (৯৭ কিতাব)' : 'Sahih al-Bukhari'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('muslim');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'সহীহ মুসলিম (৫৬ কিতাব)' : 'Sahih Muslim'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Daily Tools */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setStripHoveredKey('tools')}
              onMouseLeave={() => setStripHoveredKey(null)}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('salat');
                  onClose();
                }}
                className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  activeMode === 'salat' || activeMode === 'compass' || activeMode === 'weather' || activeMode === 'notifications'
                    ? 'bg-[#0F3D34] text-white shadow-sm'
                    : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#B47D1E] border border-[#E6DAC0]'
                }`}
                title={isBn ? 'দৈনন্দিন আমল ও কিবলা' : 'Daily Worship & Tools'}
              >
                <Compass className="w-5 h-5" />
              </button>

              {stripHoveredKey === 'tools' && (
                <div className="absolute left-full ml-3 top-0 z-50 min-w-[200px] bg-[#FCFBF4] border border-[#E6DAC0] rounded-2xl p-3 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                  <span className="text-[10px] uppercase font-bold text-[#0F3D34] tracking-wider font-bengali block mb-2 px-1">
                    {isBn ? 'দৈনন্দিন আমল ও কিবলা' : 'Daily Tools'}
                  </span>
                  <div className="relative pl-3 border-l-2 border-[#E0D3B7] space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('salat');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'সালাতের সময়সূচি' : 'Salat Times'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('compass');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'কিবলা কম্পাস' : 'Qibla Compass'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('weather');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'আবহাওয়া বার্তা' : 'Weather'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenWidgetModal?.();
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'হোম স্ক্রিন উইজেট' : isAr ? 'أداة الشاشة' : 'Home Screen Widget'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('notifications');
                        onClose();
                      }}
                      className="relative block text-left text-[#2A3934] hover:text-[#0F3D34] font-medium py-0.5 cursor-pointer"
                    >
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-[1px] bg-[#D5C6A5]" />
                      {isBn ? 'আযান ও কুরআন অ্যালার্ট' : isAr ? 'تنبيهات الأذان والقرآن' : 'Adhan & Quran Alerts'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Home Screen Widget Button */}
            <button
              type="button"
              onClick={() => {
                onOpenWidgetModal?.();
                onClose();
              }}
              className="w-11 h-11 shrink-0 rounded-xl bg-[#FCFBF4] hover:bg-[#F3E9D2] text-[#0F3D34] border border-[#E6DAC0] flex items-center justify-center transition-all cursor-pointer"
              title={isBn ? 'হোম স্ক্রিন উইজেট' : isAr ? 'أداة الشاشة الرئيسية' : 'Home Screen Widget'}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Section: Owner Slot (rafi786113@gmail.com only) + Account + نور */}
          <div className="flex flex-col items-center gap-2 w-full px-2 pt-2 border-t border-[#E6DAC0] shrink-0">
            {isOwnerAccount && (
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(true);
                  setShowOwnerAccountsList(true);
                  void fetchOwnerAccountStats();
                }}
                className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBF1DA] to-[#E6F1EC] hover:from-[#F6E6BF] hover:to-[#D8EAE2] border border-[#DFC075] text-[#0F3D34] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                title={
                  isBn
                    ? `অ্যাপ ওনার স্লট • মোট অ্যাকাউন্ট: ${ownerAccountStats ? ownerAccountStats.totalAccounts : '...'}`
                    : isAr
                    ? `لوحة المالك • الحسابات المسجلة: ${ownerAccountStats ? ownerAccountStats.totalAccounts : '...'}`
                    : `Owner Slot • Registered Accounts: ${ownerAccountStats ? ownerAccountStats.totalAccounts : '...'}`
                }
                aria-label="Open owner registered accounts slot"
              >
                <Users className="w-4 h-4 text-[#0F3D34]" />
                {ownerAccountStats && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F3D34] text-white border border-[#FAF3E3] text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                    {ownerAccountStats.totalAccounts > 999 ? '999+' : ownerAccountStats.totalAccounts}
                  </span>
                )}
              </button>
            )}
            {onOpenAccountModal && (
              <button
                type="button"
                onClick={() => {
                  onOpenAccountModal();
                  onClose();
                }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                  authUser
                    ? 'bg-[#0F3D34]/10 border-[#0F3D34]/30 text-[#0F3D34]'
                    : 'bg-[#FCFBF4] hover:bg-[#F3E9D2] border-[#E6DAC0] text-[#0F3D34]'
                }`}
                title={
                  authUser
                    ? authProfile?.displayName || authUser.displayName || 'My Account'
                    : isEn
                    ? 'Sign in with Gmail'
                    : isAr
                    ? 'تسجيل الدخول'
                    : 'অ্যাকাউন্ট / লগইন'
                }
              >
                {authUser?.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authProfile?.displayName || authUser.displayName || 'User'}
                    className="w-7 h-7 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <UserCircle2 className="w-5 h-5" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="w-10 h-10 rounded-full bg-[#FCFBF4] hover:bg-[#0F3D34] border border-[#D4A243] text-[#0F3D34] hover:text-white font-amiri font-bold text-lg flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
              title={isEn ? 'Click ( > ) or نور to expand full navigation' : 'পূর্ণ নেভিগেশন দেখতে ক্লিক করুন'}
            >
              نور
            </button>
          </div>
        </aside>
      )}

      {/* STAGE 2: FULL EXPANDED TREE VIEW */}
      {isExpanded && (
        <aside
          role="navigation"
          aria-label="Full Navigation Menu"
          className="relative ml-0 mr-auto w-full max-w-[340px] sm:max-w-[360px] bg-[#FCFBF4] border-r border-[#E6DAC0] shadow-2xl flex flex-col h-full z-10 overflow-hidden select-none animate-in slide-in-from-left duration-250"
        >
          {/* TOP HEADER */}
          <div className="p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <AppLogoIcon size="md" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-amiri text-2xl font-bold tracking-wide text-[#0F3D34]" dir="rtl">
                    نور
                  </span>
                  <span className="text-[11px] text-[#B47D1E] font-medium">
                    · {isEn ? 'Feature Hub' : isAr ? 'مركز الميزات' : 'ফিচার হাব'}
                  </span>
                </div>
                <p className="text-[11px] text-[#5B6862] leading-tight mt-0.5">
                  {isEn
                    ? 'Quran, Hadith, Arabic Grammar & Translation Platform'
                    : isAr
                    ? 'منصة القرآن الكريم والحديث النبوي وعلوم العربية'
                    : 'কুরআন, হাদিস, আরবি ব্যাকরণ ও অনুবাদ কেন্দ্র'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#0F3D34] hover:bg-[#EDE3CE] transition-colors cursor-pointer"
                title={isEn ? 'Collapse to Strip' : 'স্ট্রিপে সংকুচিত করুন (<)'}
                aria-label="Collapse to strip"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#182420] hover:bg-[#EDE3CE] transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ORGANIZED TREE NAVIGATION */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {/* USER ACCOUNT CARD */}
            {onOpenAccountModal && (
              <button
                type="button"
                onClick={() => {
                  onOpenAccountModal();
                  onClose();
                }}
                className={`w-full p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-left ${
                  authUser
                    ? 'bg-[#EAF3EF] hover:bg-[#E1EDE8] border-[#C6DDD4]'
                    : 'bg-[#FAF3E3] hover:bg-[#F3E9D2] border-[#E6DAC0]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {authUser?.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={authProfile?.displayName || authUser.displayName || 'User'}
                      className="w-9 h-9 rounded-full object-cover border border-[#0F3D34]/40 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 flex items-center justify-center text-[#0F3D34] shrink-0">
                      <UserCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#14241F] truncate">
                        {authUser
                          ? authProfile?.displayName || authUser.displayName || 'Noor Account'
                          : isBn
                          ? 'Gmail অ্যাকাউন্টে সাইন-ইন করুন'
                          : isAr
                          ? 'تسجيل الدخول بحساب جوجل'
                          : 'Sign in with Gmail'}
                      </span>
                      {authUser?.emailVerified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0F3D34] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-[#5B6862] block truncate">
                      {authUser?.email || (
                        isBn
                          ? 'সিঙ্ক করা নোট, বুকমার্ক ও রেটিং সুরক্ষা'
                          : isAr
                          ? 'مزامنة الملاحظات والعلامات والتقييم'
                          : 'Cloud bookmarks, study notes & 1-time rating'
                      )}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5B6862] shrink-0" />
              </button>
            )}

            {/* EXCLUSIVE APP OWNER SLOT (Visible strictly to verified rafi786113@gmail.com) */}
            {isOwnerAccount && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FBF4E2] via-[#FAF6EA] to-[#ECF4F0] border border-[#DFC075] shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#0F3D34] text-[#F3DFB0] flex items-center justify-center shrink-0 shadow-xs">
                      <Crown className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#0F3D34] block truncate font-bengali">
                        {isBn
                          ? 'অ্যাপ ওনার স্লট • নিবন্ধিত অ্যাকাউন্ট'
                          : isAr
                          ? 'لوحة مالك التطبيق • الحسابات المسجلة'
                          : 'App Owner Slot • Registered Users'}
                      </span>
                      <span className="text-[10px] text-[#6B5A32] font-mono block truncate">
                        {authUser?.email}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void fetchOwnerAccountStats()}
                    disabled={ownerStatsLoading}
                    className="p-1.5 rounded-lg bg-[#FCFBF4] hover:bg-[#F3E9D2] border border-[#E0D2B4] text-[#0F3D34] transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                    title={isBn ? 'সংখ্যা রিফ্রেশ করুন' : isAr ? 'تحديث العدد' : 'Refresh count'}
                    aria-label="Refresh registered accounts count"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ownerStatsLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <div className="flex items-end justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#FCFBF4]/90 border border-[#E6DAC0]">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#5B6862] block font-bengali">
                      {isBn
                        ? 'মোট অ্যাকাউন্ট তৈরি হয়েছে'
                        : isAr
                        ? 'إجمالي الحسابات المنشأة'
                        : 'Total Accounts Created'}
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-2xl font-bold text-[#0F3D34] tabular-nums leading-none">
                        {ownerStatsLoading && !ownerAccountStats
                          ? '…'
                          : ownerAccountStats
                          ? ownerAccountStats.totalAccounts.toLocaleString()
                          : '0'}
                      </span>
                      <span className="text-[11px] text-[#5B6862] font-bengali">
                        {isBn ? 'জন ব্যবহারকারী' : isAr ? 'مستخدم' : 'people'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowOwnerAccountsList((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAF3EF] hover:bg-[#DCECE5] border border-[#C6DDD4] text-[#0F3D34] text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      {showOwnerAccountsList
                        ? isBn
                          ? 'লুকান'
                          : isAr
                          ? 'إخفاء'
                          : 'Hide'
                        : isBn
                        ? 'তালিকা'
                        : isAr
                        ? 'القائمة'
                        : 'Details'}
                    </span>
                  </button>
                </div>

                {ownerStatsError && (
                  <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                    {ownerStatsError}
                  </p>
                )}

                {showOwnerAccountsList && ownerAccountStats && (
                  <div className="space-y-1.5 pt-1 border-t border-[#E6DAC0]">
                    <div className="flex items-center justify-between text-[10px] text-[#5B6862] px-1">
                      <span>
                        {isBn
                          ? `ক্লাউড: ${ownerAccountStats.firestoreCount} • সার্ভার: ${ownerAccountStats.serverCount}`
                          : isAr
                          ? `السحابة: ${ownerAccountStats.firestoreCount} • الخادم: ${ownerAccountStats.serverCount}`
                          : `Cloud: ${ownerAccountStats.firestoreCount} • Server: ${ownerAccountStats.serverCount}`}
                      </span>
                      <span>
                        {ownerAccountStats.accounts.length}{' '}
                        {isBn ? 'জন' : isAr ? 'حساب' : 'listed'}
                      </span>
                    </div>

                    {ownerAccountStats.accounts.length === 0 ? (
                      <p className="text-[11px] text-[#6B7872] px-2 py-2 text-center">
                        {isBn
                          ? 'এখনও কোনো নিবন্ধিত অ্যাকাউন্ট পাওয়া যায়নি।'
                          : isAr
                          ? 'لا توجد حسابات مسجلة بعد.'
                          : 'No registered accounts found yet.'}
                      </p>
                    ) : (
                      <div className="max-h-44 overflow-y-auto space-y-1 pr-0.5">
                        {ownerAccountStats.accounts.map((acc) => (
                          <div
                            key={acc.uid}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FCFBF4] border border-[#EAE0CA] text-[11px]"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[#14241F] truncate">
                                {acc.displayName}
                              </div>
                              {(acc.email || acc.phone) && (
                                <div className="text-[10px] text-[#5B6862] truncate font-mono">
                                  {acc.email || acc.phone}
                                </div>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <span className="block text-[9px] uppercase font-bold text-[#0F3D34]">
                                {acc.authMethod}
                              </span>
                              {acc.createdAt && (
                                <span className="text-[9px] text-[#6B7872]">
                                  {new Date(acc.createdAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </div>
            )}

            {/* TREE SECTION 1: SARF & NAHW GRAMMAR */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleCategory('grammar')}
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <BookEmojiIcon />
                  <span className="font-bengali text-xs">
                    {isBn ? 'নাহু ও সরফ ব্যাকরণ' : isAr ? 'تحليل النحو والصرف والتركيب' : 'Sarf & Nahw Grammar'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#63706A] font-medium">Classical</span>
                  {openCategories.grammar ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#63706A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#63706A]" />
                  )}
                </div>
              </button>

              {openCategories.grammar && (
                <div className="ml-5 pl-3.5 space-y-1 py-1 relative">
                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('grammar');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'grammar'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <GitBranch className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'ঐতিহ্যবাহী তারকীব বৃক্ষ' : 'Classical Tarkib Tree'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">Tarkib</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('grammar');
                        onClose();
                      }}
                      className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'শব্দভিত্তিক তাহকীক ও ইরাব' : 'Word Morphology & Irab'}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#63706A]">Tahqiq</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    {hasTasreef && onOpenTasreefModal ? (
                      <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAbwabModal();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <BookMarked className="w-3.5 h-3.5 shrink-0 text-[#B47D1E]" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? '৩৯টি আবওয়াব বিশ্বকোষ' : '39 Abwab Encyclopedia'}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#63706A]">39 Doors</span>
                    </button>
                  </div>

                  {hasTasreef && onOpenTasreefModal && (
                    <div className="relative flex items-center group">
                      <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => {
                          onOpenTasreefModal();
                          onClose();
                        }}
                        className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3] transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Table className="w-3.5 h-3.5 shrink-0 text-[#0F3D34]" />
                          <span className="truncate font-bengali text-xs">
                            {isBn ? 'তাসরীফে সগীর ছক' : 'Tasreef Saghir'}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#63706A]">Matrix</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* TREE SECTION 2: THE HOLY QURAN EXPLORER */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleCategory('quran')}
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <UploadedBookOpenIcon className="w-4 h-4" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'পবিত্র কুরআনুল কারীম' : isAr ? 'القرآن الكريم والتفسير' : 'The Holy Quran Explorer'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#63706A] font-medium">114 Surahs</span>
                  {openCategories.quran ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#63706A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#63706A]" />
                  )}
                </div>
              </button>

              {openCategories.quran && (
                <div className="ml-5 pl-3.5 space-y-1 py-1 relative">
                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('quran');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'quran'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <UploadedBookOpenIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? '১১৪টি পূর্ণাঙ্গ সূরা পাঠ ও অর্থ' : '114 Surahs & Ayahs'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">30 Juz</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('quran');
                        onClose();
                      }}
                      className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'প্রখ্যাত ৬ জন কারীর তিলাওয়াত' : 'Audio Recitations (6 Qaris)'}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#63706A]">Audio</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* TREE SECTION 3: HADITH LIBRARIES */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleCategory('hadith')}
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <BookMarked className="w-4 h-4 text-[#0F3D34]" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'সহীহ হাদিস ভাণ্ডার' : isAr ? 'كتب الحديث الشريف' : 'Hadith Collections'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#63706A] font-medium">Bukhari & Muslim</span>
                  {openCategories.hadith ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#63706A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#63706A]" />
                  )}
                </div>
              </button>

              {openCategories.hadith && (
                <div className="ml-5 pl-3.5 space-y-1 py-1 relative">
                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('bukhari');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'bukhari'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <BookMarked className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'সহীহ আল-বুখারী' : 'Sahih al-Bukhari'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">97 Books</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('muslim');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'muslim'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'সহীহ মুসলিম' : 'Sahih Muslim'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">56 Books</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* TREE SECTION 4: TRANSLATION STUDIO */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('translate');
                  onClose();
                }}
                className={`w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer group ${
                  activeMode === 'translate'
                    ? 'bg-[#0F3D34] text-white'
                    : 'text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Languages className="w-4 h-4" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'দ্বিমুখী অনুবাদ স্টুডিও' : 'Dual Translation Studio'}
                  </span>
                </div>
                <span className="text-[10px] opacity-75">AR ⇄ BN</span>
              </button>
            </div>

            {/* TREE SECTION 4B: 99 NAMES OF ALLAH */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('names99');
                  onClose();
                }}
                className={`w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer group ${
                  activeMode === 'names99'
                    ? 'bg-[#0F3D34] text-white'
                    : 'text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-4 text-center font-amiri text-sm font-bold leading-none">الله</span>
                  <span className="font-bengali text-xs">
                    {isBn ? 'আল্লাহর ৯৯টি গুণবাচক নাম' : isAr ? 'أسماء الله الحسنى' : '99 Names of Allah'}
                  </span>
                </div>
                <span className="text-[10px] opacity-75">99 Names</span>
              </button>
            </div>

            {/* TREE SECTION 4C: ISLAMIC WALLPAPERS */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectFeature('wallpapers');
                  onClose();
                }}
                className={`w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer group ${
                  activeMode === 'wallpapers'
                    ? 'bg-[#0F3D34] text-white'
                    : 'text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-[#B47D1E]" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'ইসলামিক ওয়ালপেপার গ্যালারি' : isAr ? 'خلفيات إسلامية' : 'Islamic Wallpapers'}
                  </span>
                </div>
                <span className="text-[10px] opacity-75">40 HD</span>
              </button>
            </div>

            {/* TREE SECTION 5: DAILY WORSHIP & TOOLS */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleCategory('tools')}
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Compass className="w-4 h-4 text-[#B47D1E]" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'দৈনন্দিন আমল ও কিবলা' : isAr ? 'العبادات اليومية والأدوات' : 'Daily Worship & Tools'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#63706A]">GPS</span>
                  {openCategories.tools ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#63706A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#63706A]" />
                  )}
                </div>
              </button>

              {openCategories.tools && (
                <div className="ml-5 pl-3.5 space-y-1 py-1 relative">
                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('salat');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'salat'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'সালাতের সময়সূচি (৫ ওয়াক্ত)' : 'Salat Prayer Times'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">5 Waqt</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('compass');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'compass'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Compass className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'কিবলা কম্পাস (কাবার দিক)' : 'Qibla Direction Dial'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">Dial</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('weather');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'weather'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CloudSun className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'আবহাওয়া পূর্বাভাস' : 'Weather Outlook'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">Live</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeature('notifications');
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs transition-all cursor-pointer ${
                        activeMode === 'notifications'
                          ? 'bg-[#0F3D34] text-white font-bold'
                          : 'text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Bell className="w-3.5 h-3.5 shrink-0 text-[#B47D1E]" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'আযান ও কুরআন অ্যালার্ট' : isAr ? 'تنبيهات الأذان والقرآن' : 'Adhan & Quran Alerts'}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-75">7 Daily</span>
                    </button>
                  </div>

                  <div className="relative flex items-center group">
                    <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => {
                        onOpenWidgetModal?.();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-xs text-[#2B3B35] hover:text-[#0F3D34] hover:bg-[#FAF3E3] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <LayoutGrid className="w-3.5 h-3.5 shrink-0 text-[#B47D1E]" />
                        <span className="truncate font-bengali text-xs">
                          {isBn ? 'হোম স্ক্রিন উইজেট' : isAr ? 'أداة الشاشة الرئيسية' : 'Home Screen Widget'}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#63706A]">4×2</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* TREE SECTION 6: ANALYSIS HISTORY */}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleCategory('history')}
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <History className="w-4 h-4 text-[#B47D1E]" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'বিশ্লেষণের ইতিহাস' : 'Analysis History'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {historyItems.length > 0 && (
                    <span className="text-[10px] text-[#0F3D34] font-semibold">
                      {historyItems.length}
                    </span>
                  )}
                  {openCategories.history ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#63706A]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#63706A]" />
                  )}
                </div>
              </button>

              {openCategories.history && (
                <div className="ml-5 pl-3.5 space-y-1 py-1 relative">
                  {historyItems.length === 0 ? (
                    <p className="text-[11px] text-[#6B7872] py-1 font-bengali">
                      {isBn ? 'এখনো কোনো ইতিহাস নেই।' : 'No search history yet.'}
                    </p>
                  ) : (
                    <>
                      <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#EAE0CA]">
                        <span className="text-[10px] text-[#6B7872]">Recent items</span>
                        <button
                          type="button"
                          onClick={handleClearAllHistory}
                          className="text-[10px] text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isBn ? 'মুছুন' : 'Clear'}</span>
                        </button>
                      </div>

                      {historyItems.slice(0, 4).map((item, idx) => {
                        const isLast = idx === Math.min(historyItems.length, 4) - 1;
                        return (
                          <div key={item.id} className="relative flex items-center group">
                            <span className="absolute -left-3.5 top-0 w-3 h-[18px] border-b-[1.5px] border-l-[1.5px] border-[#DFD2B6] rounded-bl-lg pointer-events-none" />
                            {!isLast && (
                              <span className="absolute -left-3.5 top-[18px] bottom-0 w-[1.5px] bg-[#DFD2B6] pointer-events-none" />
                            )}
                            <div
                              onClick={() => handleSelectHistory(item)}
                              className="w-full flex items-center justify-between py-1 px-2 rounded-lg text-xs hover:bg-[#FAF3E3] transition-all cursor-pointer group"
                            >
                              <span className="font-amiri text-xs font-bold text-[#0F3D34] truncate" dir="rtl">
                                {item.diacritizedText || item.inputText}
                              </span>
                              <span className="text-[10px] text-[#6B7872] shrink-0 ml-1.5">
                                {formatTimeAgo(item.timestamp)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* TREE SECTION 7: LANGUAGE SELECTION */}
            <div className="space-y-1 pt-1.5 border-t border-[#EAE0CA]">
              <button
                type="button"
                onClick={() => toggleCategory('settings')}
                className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl text-[#182420] hover:text-[#0F3D34] hover:bg-[#FAF3E3] text-xs font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Languages className="w-4 h-4 text-[#0F3D34]" />
                  <span className="font-bengali text-xs">
                    {isBn ? 'ব্যাখ্যার ভাষা নির্বাচন' : 'Explanation Language'}
                  </span>
                </div>
                <span className="text-[10px] text-[#63706A] font-medium">
                  {language.toUpperCase()}
                </span>
              </button>

              {openCategories.settings && (
                <div className="pt-1 px-1">
                  <div className="grid grid-cols-3 gap-1 bg-[#FAF3E3] p-1 rounded-xl border border-[#E6DAC0]">
                    <button
                      type="button"
                      onClick={() => onLanguageChange('bn')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer font-bengali ${
                        language === 'bn'
                          ? 'bg-[#0F3D34] text-white shadow-sm'
                          : 'text-[#4F5D57] hover:text-[#182420]'
                      }`}
                    >
                      বাংলা
                    </button>
                    <button
                      type="button"
                      onClick={() => onLanguageChange('en')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                        language === 'en'
                          ? 'bg-[#0F3D34] text-white shadow-sm'
                          : 'text-[#4F5D57] hover:text-[#182420]'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => onLanguageChange('ar')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer font-amiri ${
                        language === 'ar'
                          ? 'bg-[#0F3D34] text-white shadow-sm'
                          : 'text-[#4F5D57] hover:text-[#182420]'
                      }`}
                    >
                      العربية
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* APK-ONLY SERVER & WI-FI CONNECTION PANEL */}
            {isApk && (
              <div className="p-3 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-[#0F3D34]" />
                    <span className="text-xs font-bold text-[#182420] font-bengali">
                      {isBn ? 'সার্ভার ও ওয়াই-ফাই সংযোগ' : isAr ? 'اتصال الخادم والواي فاي' : 'Wi-Fi & Server Connection'}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#0F3D34] font-semibold">
                    {serverUrlInput ? 'Custom' : 'Active'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    value={serverUrlInput}
                    onChange={(e) => setServerUrlInput(e.target.value)}
                    placeholder={DEFAULT_CLOUD_APP_URL}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#FCFBF4] border border-[#DFD2B6] text-[11px] text-[#182420] placeholder:text-[#8A948F] focus:outline-none focus:border-[#0F3D34]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const cleanUrl = serverUrlInput.trim();
                      setConfiguredServerBase(cleanUrl);
                      setServerSavedFeedback(true);
                      try {
                        (window as unknown as { NoorCompass?: { setLiveServerUrl?: (u: string) => void } })
                          .NoorCompass?.setLiveServerUrl?.(cleanUrl);
                      } catch {
                        // ignore bridge error
                      }
                      setTimeout(() => setServerSavedFeedback(false), 2000);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0F3D34] hover:bg-[#175549] text-white text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    {serverSavedFeedback ? '✓' : isBn ? 'সেভ' : 'Save'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const bridge = (
                      window as unknown as {
                        NoorCompass?: { reconnectLiveServer?: () => void };
                      }
                    ).NoorCompass;
                    if (bridge?.reconnectLiveServer) {
                      bridge.reconnectLiveServer();
                      onClose();
                    } else {
                      window.location.href = serverUrlInput.trim() || DEFAULT_CLOUD_APP_URL;
                    }
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#E0D2B4] text-[#0F3D34] text-[11px] font-semibold cursor-pointer transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{isBn ? 'লাইভ ক্লাউড সার্ভারে যুক্ত হোন (Wi-Fi)' : 'Connect to Live Cloud Server (Wi-Fi)'}</span>
                </button>
              </div>
            )}

            {/* NEED HELP CARD */}
            <div
              onClick={() => {
                onSelectFeature('contact');
                onClose();
              }}
              className="p-3 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] hover:border-[#0F3D34]/40 transition-all cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#0F3D34]/10 flex items-center justify-center text-[#0F3D34]">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#182420] group-hover:text-[#0F3D34] block font-bengali">
                    {isBn ? 'পরামর্শ ও মতামত (Need Help?)' : 'Need help or advice?'}
                  </span>
                  <span className="text-[10px] text-[#5B6862] font-mono">
                    rafi786113@gmail.com
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5B6862] group-hover:text-[#0F3D34] group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          {/* BOTTOM FOOTER */}
          <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between text-xs text-[#5B6862] shrink-0">
            <div className="flex items-center gap-3">
              <span className="font-amiri text-lg text-[#0F3D34] font-bold" dir="rtl">نور</span>
              <button
                type="button"
                onClick={() => {
                  if (onOpenReviewsModal) {
                    onOpenReviewsModal();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3DFB0] hover:bg-[#EAD197] border border-[#DFC075] text-[#182420] text-xs font-bold transition-all cursor-pointer active:scale-95"
                title={isEn ? 'Community Ratings & Reviews' : isAr ? 'تقييمات وآراء المستخدمين' : 'ব্যবহারকারীদের রেটিং ও রিভিউ'}
              >
                <Star className="w-3.5 h-3.5 fill-[#B47D1E] text-[#B47D1E]" />
                {ratingsSummary && ratingsSummary.totalRatings > 0 ? (
                  <>
                    <span>{ratingsSummary.averageRating.toFixed(1)}</span>
                    <span className="text-[#5B6862] font-normal">({ratingsSummary.totalRatings})</span>
                  </>
                ) : (
                  <>
                    <span>{isEn ? 'Rate App' : isAr ? 'قيّم التطبيق' : 'রেটিং দিন'}</span>
                    <span className="text-[#5B6862] font-normal">(0)</span>
                  </>
                )}
              </button>
            </div>
            <span className="text-[11px] text-[#6B7872]">Noor Platform</span>
          </div>
        </aside>
      )}
    </div>
  );
};
