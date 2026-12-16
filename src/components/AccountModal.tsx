/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  UserCircle2,
  ShieldCheck,
  History,
  Bookmark,
  NotebookPen,
  Star,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Pencil,
  Cloud,
  ExternalLink,
  Lock,
  Globe,
} from 'lucide-react';
import { useAuth, StudyNote } from '../contexts/AuthContext';
import { ExplanationLanguage } from '../types/grammar';
import { AnalysisHistoryItem } from '../utils/analysisHistory';
import { AppLogoIcon } from './AppLogo';
import { DynamicThoughtRocketIcon } from './DynamicThoughtRocketIcon';
import { UploadedBookOpenIcon } from './UploadedBookOpenIcon';
import { copyTextToClipboard } from '../utils/clipboard';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: ExplanationLanguage;
  onOpenRateModal: () => void;
  onOpenQuran?: () => void;
  onSelectHistoryItem?: (item: AnalysisHistoryItem) => void;
}

type AccountTab = 'overview' | 'notes' | 'bookmarks' | 'history';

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

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenRateModal,
  onOpenQuran,
  onSelectHistoryItem,
}) => {
  const {
    user,
    profile,
    authReady,
    authLoading,
    authError,
    popupBlocked,
    isEmbeddedFrame,
    isOfflineApk,
    getStandaloneSignInUrl,
    reconnectAndSignIn,
    syncNotice,
    clearAuthError,
    signInWithGoogle,
    signOutAccount,
    updateDisplayName,
    myRating,
    cloudBookmarks,
    cloudHistory,
    cloudNotes,
    createStudyNote,
    updateStudyNote,
    deleteStudyNote,
    deleteCloudBookmark,
    deleteCloudHistory,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AccountTab>('overview');
  const [copiedSignInLink, setCopiedSignInLink] = useState(false);

  // Study Notes create / edit state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteArabicRef, setNoteArabicRef] = useState('');
  const [noteCategory, setNoteCategory] = useState<StudyNote['category']>('Reflection');
  const [savingNote, setSavingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);

  // Profile Display Name Edit state
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.displayName || user?.displayName) {
      setNameDraft(profile?.displayName || user?.displayName || '');
    }
  }, [profile?.displayName, user?.displayName]);

  if (!isOpen) return null;

  const isEn = language === 'en';
  const isAr = language === 'ar';

  const resetNoteForm = () => {
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteArabicRef('');
    setNoteCategory('Reflection');
    setNoteError(null);
  };

  const startEditNote = (note: StudyNote) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteArabicRef(note.arabicRef || '');
    setNoteCategory(note.category);
    setNoteError(null);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) {
      setNoteError(
        isEn
          ? 'Please enter both a title and your study note.'
          : isAr
          ? 'يرجى إدخال العنوان والملاحظة.'
          : 'অনুগ্রহ করে শিরোনাম ও নোটের বিষয়বস্তু লিখুন।'
      );
      return;
    }
    setNoteError(null);
    setSavingNote(true);
    try {
      if (editingNoteId) {
        await updateStudyNote(editingNoteId, {
          title: noteTitle,
          content: noteContent,
          arabicRef: noteArabicRef,
          category: noteCategory,
        });
      } else {
        await createStudyNote({
          title: noteTitle,
          content: noteContent,
          arabicRef: noteArabicRef,
          category: noteCategory,
        });
      }
      resetNoteForm();
    } catch (err: any) {
      setNoteError(err?.message || 'Could not save study note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    setSavingName(true);
    setNameFeedback(null);
    try {
      await updateDisplayName(nameDraft);
      setEditingName(false);
      setNameFeedback(isEn ? 'Profile updated' : isAr ? 'تم التحديث' : 'প্রোফাইল আপডেট হয়েছে');
      setTimeout(() => setNameFeedback(null), 2200);
    } catch (err: any) {
      setNameFeedback(err?.message || 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const handleCopyNote = (note: StudyNote) => {
    const text = `${note.title} [${note.category}]\n${note.arabicRef ? `${note.arabicRef}\n` : ''}${note.content}`;
    void copyTextToClipboard(text);
    setCopiedNoteId(note.id);
    setTimeout(() => setCopiedNoteId(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#14241F]/55 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-[#FCFBF4] border border-[#E6DAC0] shadow-2xl overflow-hidden text-[#14241F]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={profile?.displayName || user.displayName || 'Account'}
                className="w-10 h-10 rounded-full border-2 border-[#DFC075] object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-[#FDF3DC] border border-[#DFC075] flex items-center justify-center text-[#8C5D0F] shrink-0">
                <UserCircle2 className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#14241F] truncate">
                  {user
                    ? profile?.displayName || user.displayName || 'Noor Account'
                    : isEn
                    ? 'Noor Account & Cloud Sync'
                    : isAr
                    ? 'حساب نور والمزامنة السحابية'
                    : 'নূর অ্যাকাউন্ট ও ক্লাউড সিঙ্ক'}
                </h2>
                {user?.emailVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#E8F4EF] border border-[#B6DEC9] text-[#0F3D34] font-semibold shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{isEn ? 'Verified' : isAr ? 'موثق' : 'ভেরিফায়েড'}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5B6862] truncate">
                {user?.email ||
                  (isEn
                    ? 'Sign in with Gmail to sync across web & mobile app'
                    : isAr
                    ? 'سجل الدخول بحساب جوجل للمزامنة عبر الويب والتطبيق'
                    : 'ওয়েব ও মোবাইল অ্যাপে সিঙ্ক করতে Gmail দিয়ে লগইন করুন')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onClose();
            }}
            className="p-2 rounded-xl text-[#5B6862] hover:text-[#14241F] hover:bg-[#F0E6CE] transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {!user ? (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] text-center space-y-3.5">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FFFDF8] border border-[#DFC075] flex items-center justify-center shadow-xs">
                  <AppLogoIcon size="sm" />
                </div>
                <h3 className="text-lg font-bold text-[#14241F] font-serif">
                  {isEn
                    ? '1-Tap Sign In with Google'
                    : isAr
                    ? 'تسجيل الدخول بنقرة واحدة عبر جوجل'
                    : 'এক ক্লিকে Google দিয়ে সাইন-ইন করুন'}
                </h3>
                <p className="text-xs text-[#5B6862] max-w-md mx-auto leading-relaxed">
                  {isEn
                    ? 'Sign in once with your Google / Gmail account to securely sync Quran bookmarks, grammar history, study notes, and your verified rating across web & Android.'
                    : isAr
                    ? 'سجل الدخول مرة واحدة بحساب جوجل لحفظ علامات القرآن وسجل الإعراب وملاحظاتك وتقييمك الموثق عبر الويب والتطبيق.'
                    : 'আপনার কুরআন বুকমার্ক, নাহু-সরফ ইতিহাস, স্টাডি নোট ও ভেরিফায়েড রেটিং ওয়েব এবং মোবাইল অ্যাপে নিরাপদে সিঙ্ক রাখতে Google দিয়ে যুক্ত হোন।'}
                </p>

                {/* Security & Ease Assurance Strip */}
                <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto text-[10px] sm:text-[11px] text-[#0F3D34] font-medium">
                  <div className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#0F5E54]" />
                    <span className="truncate">{isEn ? 'Google OAuth' : isAr ? 'موثق من جوجل' : 'অফিসিয়াল OAuth'}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9]">
                    <Lock className="w-3.5 h-3.5 shrink-0 text-[#0F5E54]" />
                    <span className="truncate">{isEn ? 'No Password' : isAr ? 'بدون كلمة سر' : 'পাসওয়ার্ড ছাড়াই'}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#E8F4EF] border border-[#B6DEC9]">
                    <Cloud className="w-3.5 h-3.5 shrink-0 text-[#0F5E54]" />
                    <span className="truncate">{isEn ? 'Encrypted Sync' : isAr ? 'مزامنة آمنة' : 'নিরাপদ সিঙ্ক'}</span>
                  </div>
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
                              onClick={() => reconnectAndSignIn('account')}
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
                              href={getStandaloneSignInUrl('account')}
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
                            href={getStandaloneSignInUrl('account')}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              const bridge = (
                                window as Window & {
                                  NoorCompass?: { openExternalBrowser?: (u: string) => void };
                                }
                              ).NoorCompass;
                              if (bridge?.openExternalBrowser) {
                                e.preventDefault();
                                bridge.openExternalBrowser(getStandaloneSignInUrl('account'));
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF3E3] text-[#0F3D34] border border-[#C6B792] font-semibold text-xs transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>{isEn ? 'Open in Browser' : isAr ? 'فتح في المتصفح' : 'ব্রাউজারে খুলুন'}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              void copyTextToClipboard(getStandaloneSignInUrl('account'));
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

                <div className="flex flex-col items-center gap-2.5">
                  {isOfflineApk ? (
                    <div className="w-full max-w-sm space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F] text-[11px] leading-relaxed">
                        {isEn
                          ? 'You are currently viewing offline app assets. Tap below to connect to the live Noor server for instant Google Sign-In.'
                          : isAr
                          ? 'أنت تستخدم الوضع المحلي حالياً. اضغط أدناه للاتصال بالخادم المباشر وتسجيل الدخول فوراً.'
                          : 'অ্যাপটি বর্তমানে অফলাইন মোডে আছে। দ্রুত Google সাইন-ইনের জন্য নিচের বাটনে ট্যাপ করে লাইভ সার্ভারে যুক্ত হোন।'}
                      </div>
                      <button
                        type="button"
                        onClick={() => reconnectAndSignIn('account')}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-sm shadow-sm transition-all active:scale-[0.98] cursor-pointer"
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
                            const url = getStandaloneSignInUrl('account');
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
                            void copyTextToClipboard(getStandaloneSignInUrl('account'));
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
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#F7EEDB] text-[#14241F] border border-[#E6DAC0] font-bold text-sm shadow-sm transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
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
                            ? 'Connecting to Google...'
                            : isAr
                            ? 'جاري الاتصال بجوجل...'
                            : 'গুগলের সাথে যুক্ত হচ্ছে...'
                          : isEn
                          ? 'Continue with Google / Gmail'
                          : isAr
                          ? 'المتابعة باستخدام جوجل / Gmail'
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
                          href={getStandaloneSignInUrl('account')}
                          target="_top"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F4EF] hover:bg-[#D5ECE3] text-[#0F3D34] border border-[#B6DEC9] font-semibold transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{isEn ? 'Open Full Page' : isAr ? 'فتح صفحة كاملة' : 'ফুল পেজে খুলুন'}</span>
                        </a>
                        <a
                          href={getStandaloneSignInUrl('account')}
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
                            void copyTextToClipboard(getStandaloneSignInUrl('account'));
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
                </div>
              </div>

              {/* Account Benefits Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#8C5D0F] font-bold">
                    <Star className="w-4 h-4 fill-[#C48B28] text-[#C48B28]" />
                    <span>{isEn ? 'One-Per-Account Rating' : isAr ? 'تقييم واحد لكل حساب' : 'এক অ্যাকাউন্টে একটি রেটিং'}</span>
                  </div>
                  <p className="text-[#5B6862] leading-relaxed">
                    {isEn
                      ? 'Prevents duplicate ratings from the same user so community feedback stays authentic across web & APK.'
                      : isAr
                      ? 'يمنع تكرار التقييم من نفس المستخدم للحفاظ على مصداقية التقييمات.'
                      : 'একই ব্যবহারকারীর একাধিক রেটিং রোধ করে ওয়েব ও অ্যাপে নির্ভরযোগ্য কমিউনিটি রেটিং নিশ্চিত করে।'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#0F5E54] font-bold">
                    <Bookmark className="w-4 h-4" />
                    <span>{isEn ? 'Quran Bookmarks & Progress' : isAr ? 'حفظ علامات القرآن' : 'কুরআন বুকমার্ক ও অগ্রগতি'}</span>
                  </div>
                  <p className="text-[#5B6862] leading-relaxed">
                    {isEn
                      ? 'Automatically saves your bookmarked Ayahs and last-read Surah across devices.'
                      : isAr
                      ? 'يحفظ آياتك المفضلة وآخر موضع قراءة عبر جميع أجهزتك.'
                      : 'আপনার বুকমার্ক করা আয়াত এবং সর্বশেষ পাঠের অবস্থান সব ডিভাইসে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকে।'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#1E4E79] font-bold">
                    <History className="w-4 h-4" />
                    <span>{isEn ? 'Synced Grammar History' : isAr ? 'مزامنة سجل الإعراب' : 'বিশ্লেষণ ইতিহাস সংরক্ষণ'}</span>
                  </div>
                  <p className="text-[#5B6862] leading-relaxed">
                    {isEn
                      ? 'Restore your Nahw, Sarf & Tarkib lookups even after updating or reinstalling.'
                      : isAr
                      ? 'استعد سجل التحليل النحوي والصرفي حتى بعد تحديث التطبيق.'
                      : 'অ্যাপ আপডেট বা পুনরায় ইনস্টল করলেও আপনার নাহু ও সরফ বিশ্লেষণ ইতিহাস অক্ষত থাকবে।'}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#5B358C] font-bold">
                    <NotebookPen className="w-4 h-4" />
                    <span>{isEn ? 'Personal Study Notebook' : isAr ? 'دفتر ملاحظات طالب العلم' : 'ব্যক্তিগত স্টাডি নোটবুক'}</span>
                  </div>
                  <p className="text-[#5B6862] leading-relaxed">
                    {isEn
                      ? 'Save personal Quran reflections, Hadith lessons, and Sarf rules in your private cloud notebook.'
                      : isAr
                      ? 'دوّن فوائدك القرآنية والحديثية وقواعد الصرف في دفترك السحابي الخاص.'
                      : 'কুরআনের তাফসীর, হাদিসের শিক্ষা ও আরবি ব্যাকরণের গুরুত্বপূর্ণ নিয়ম নোট করে রাখুন।'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {syncNotice && (
                <div className="p-2.5 rounded-xl bg-[#FDF3DC] border border-[#DFC075] text-[#8C5D0F] text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#B47D1E]" />
                  <span>{syncNotice}</span>
                </div>
              )}

              {/* Navigation Tabs (Overview / Notes / Bookmarks / History) */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] text-[11px] sm:text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`py-2 px-2 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeTab === 'overview'
                      ? 'bg-[#0F3D34] text-white shadow-xs'
                      : 'text-[#5B6862] hover:text-[#14241F]'
                  }`}
                >
                  <DynamicThoughtRocketIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{isEn ? 'Overview' : isAr ? 'نظرة' : 'প্রোফাইল'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('notes')}
                  className={`py-2 px-2 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeTab === 'notes'
                      ? 'bg-[#0F3D34] text-white shadow-xs'
                      : 'text-[#5B6862] hover:text-[#14241F]'
                  }`}
                >
                  <NotebookPen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {isEn ? 'Notes' : isAr ? 'ملاحظات' : 'নোটস'} ({cloudNotes.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookmarks')}
                  className={`py-2 px-2 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeTab === 'bookmarks'
                      ? 'bg-[#0F3D34] text-white shadow-xs'
                      : 'text-[#5B6862] hover:text-[#14241F]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {isEn ? 'Saved' : isAr ? 'محفوظ' : 'বুকমার্ক'} ({cloudBookmarks.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className={`py-2 px-2 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    activeTab === 'history'
                      ? 'bg-[#0F3D34] text-white shadow-xs'
                      : 'text-[#5B6862] hover:text-[#14241F]'
                  }`}
                >
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {isEn ? 'History' : isAr ? 'السجل' : 'ইতিহাস'} ({cloudHistory.length})
                  </span>
                </button>
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-4">
                  {/* Profile Display Name Card */}
                  <div className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[#5B6862]">
                        <Cloud className="w-3.5 h-3.5 text-[#0F5E54]" />
                        <span>
                          {isEn ? 'Cloud Profile Active' : isAr ? 'الحساب السحابي نشط' : 'ক্লাউড অ্যাকাউন্ট সক্রিয়'}
                        </span>
                      </div>
                      {!editingName && (
                        <button
                          type="button"
                          onClick={() => setEditingName(true)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#8C5D0F] hover:text-[#0F3D34] font-semibold cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>{isEn ? 'Edit Name' : isAr ? 'تعديل الاسم' : 'নাম পরিবর্তন'}</span>
                        </button>
                      )}
                    </div>

                    {editingName ? (
                      <form onSubmit={handleSaveDisplayName} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={nameDraft}
                          onChange={(e) => setNameDraft(e.target.value)}
                          maxLength={80}
                          className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#14241F]"
                          placeholder={isEn ? 'Your display name' : 'আপনার নাম'}
                        />
                        <button
                          type="submit"
                          disabled={savingName}
                          className="px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-bold cursor-pointer"
                        >
                          {savingName ? '...' : isEn ? 'Save' : 'সেভ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingName(false);
                            setNameDraft(profile?.displayName || user.displayName || '');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-[#4F5D57] text-xs cursor-pointer"
                        >
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#14241F]">
                          {profile?.displayName || user.displayName || 'Noor User'}
                        </span>
                        {nameFeedback && <span className="text-[#0F5E54] text-[11px] font-medium">{nameFeedback}</span>}
                      </div>
                    )}
                  </div>

                  {/* Account Stats */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveTab('history')}
                      className="p-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF3E3] border border-[#E6DAC0] cursor-pointer transition-colors"
                    >
                      <div className="text-xl font-bold text-[#8C5D0F] font-mono">{cloudHistory.length}</div>
                      <div className="text-[11px] text-[#5B6862] mt-0.5">
                        {isEn ? 'Analyses' : isAr ? 'التحليلات' : 'বিশ্লেষণ'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookmarks')}
                      className="p-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF3E3] border border-[#E6DAC0] cursor-pointer transition-colors"
                    >
                      <div className="text-xl font-bold text-[#0F5E54] font-mono">{cloudBookmarks.length}</div>
                      <div className="text-[11px] text-[#5B6862] mt-0.5">
                        {isEn ? 'Bookmarks' : isAr ? 'العلامات' : 'বুকমার্ক'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('notes')}
                      className="p-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF3E3] border border-[#E6DAC0] cursor-pointer transition-colors"
                    >
                      <div className="text-xl font-bold text-[#5B358C] font-mono">{cloudNotes.length}</div>
                      <div className="text-[11px] text-[#5B6862] mt-0.5">
                        {isEn ? 'Study Notes' : isAr ? 'ملاحظاتي' : 'নোটস'}
                      </div>
                    </button>
                  </div>

                  {/* Last Read Quran Card */}
                  {profile?.lastReadSurah && profile?.lastReadAyah && (
                    <div className="p-3.5 rounded-2xl bg-[#E8F4EF] border border-[#B6DEC9] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UploadedBookOpenIcon className="w-5 h-5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0F3D34]">
                            {isEn ? 'Synced Last Read Position' : isAr ? 'آخر موضع قراءة' : 'সর্বশেষ কুরআন পাঠ'}
                          </div>
                          <div className="text-xs text-[#2C3A34] truncate">
                            {profile.lastReadSurahName || `Surah ${profile.lastReadSurah}`} • Ayah {profile.lastReadAyah}
                          </div>
                        </div>
                      </div>
                      {onOpenQuran && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenQuran();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs shrink-0 cursor-pointer"
                        >
                          {isEn ? 'Resume' : isAr ? 'استئناف' : 'পড়ুন'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* App Rating Status Card */}
                  <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#14241F]">
                        <Star className="w-4 h-4 text-[#C48B28] fill-[#C48B28]" />
                        <span>{isEn ? 'Community Rating Status' : isAr ? 'حالة تقييم التطبيق' : 'অ্যাপ রেটিং অবস্থা'}</span>
                      </div>
                      {myRating ? (
                        <p className="text-xs text-[#0F5E54] flex items-center gap-1.5 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isEn
                              ? `Verified Rating Submitted (${myRating.rating}★) — 1 per account`
                              : isAr
                              ? `تم تسجيل تقييمك الموثق (${myRating.rating}★)`
                              : `আপনার ভেরিফায়েড রেটিং জমা হয়েছে (${myRating.rating}★)`}
                          </span>
                        </p>
                      ) : (
                        <p className="text-xs text-[#5B6862]">
                          {isEn
                            ? 'You can submit one verified rating with this Gmail account.'
                            : isAr
                            ? 'يمكنك إرسال تقييم واحد موثق بهذا الحساب.'
                            : 'এই Gmail অ্যাকাউন্ট দিয়ে আপনি একবার রেটিং দিতে পারবেন।'}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRateModal();
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                        myRating
                          ? 'bg-[#FFFDF8] hover:bg-[#F0E6CE] text-[#14241F] border border-[#E6DAC0]'
                          : 'bg-[#0F3D34] hover:bg-[#165347] text-white'
                      }`}
                    >
                      {myRating
                        ? isEn
                          ? 'View'
                          : isAr
                          ? 'عرض'
                          : 'দেখুন'
                        : isEn
                        ? 'Rate Now'
                        : isAr
                        ? 'قيّم الآن'
                        : 'রেটিং দিন'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-4">
                  {/* New / Edit Note Form */}
                  <form onSubmit={handleSaveNote} className="p-3.5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#8C5D0F] flex items-center gap-1.5">
                        {editingNoteId ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>
                          {editingNoteId
                            ? isEn
                              ? 'Edit Study Note'
                              : isAr
                              ? 'تعديل الملاحظة'
                              : 'নোট সম্পাদনা করুন'
                            : isEn
                            ? 'Add Study Note'
                            : isAr
                            ? 'إضافة ملاحظة جديدة'
                            : 'নতুন স্টাডি নোট যোগ করুন'}
                        </span>
                      </span>
                      <select
                        value={noteCategory}
                        onChange={(e) => setNoteCategory(e.target.value as StudyNote['category'])}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0] text-[#14241F] focus:outline-none focus:border-[#0F3D34]"
                      >
                        <option value="Reflection">Reflection</option>
                        <option value="Grammar">Grammar</option>
                        <option value="Quran">Quran</option>
                        <option value="Hadith">Hadith</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      maxLength={120}
                      placeholder={isEn ? 'Note title (e.g. Baab Istif’al rule)' : isAr ? 'عنوان الملاحظة' : 'নোটের শিরোনাম'}
                      className="w-full text-xs px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#14241F] placeholder:text-[#8A948E]"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={noteArabicRef}
                      onChange={(e) => setNoteArabicRef(e.target.value)}
                      maxLength={500}
                      placeholder={isEn ? 'Optional Arabic Ayah / phrase reference' : isAr ? 'المرجع العربي (اختياري)' : 'আরবি আয়াত বা উদাহরণ (ঐচ্ছিক)'}
                      className="w-full text-sm font-amiri px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#0F3D34] placeholder:text-[#8A948E] text-right"
                    />
                    <textarea
                      rows={3}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      maxLength={4000}
                      placeholder={isEn ? 'Write your scholarly notes or lessons...' : isAr ? 'اكتب ملاحظاتك أو فوائدك...' : 'আপনার পড়াশোনার নোট বা শিক্ষা লিখুন...'}
                      className="w-full text-xs px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] focus:border-[#0F3D34] focus:outline-none text-[#14241F] placeholder:text-[#8A948E] resize-none"
                    />

                    {noteError && (
                      <p className="text-[11px] text-[#9F2433] font-medium">{noteError}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={savingNote}
                        className="flex-1 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-bold text-xs transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {savingNote
                          ? isEn
                            ? 'Saving to Cloud...'
                            : isAr
                            ? 'جاري الحفظ...'
                            : 'সংরক্ষণ হচ্ছে...'
                          : editingNoteId
                          ? isEn
                            ? 'Update Note'
                            : isAr
                            ? 'تحديث الملاحظة'
                            : 'আপডেট করুন'
                          : isEn
                          ? 'Save Study Note'
                          : isAr
                          ? 'حفظ الملاحظة'
                          : 'নোট সংরক্ষণ করুন'}
                      </button>
                      {editingNoteId && (
                        <button
                          type="button"
                          onClick={resetNoteForm}
                          className="px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#F0E6CE] border border-[#E6DAC0] text-[#4F5D57] text-xs font-semibold cursor-pointer"
                        >
                          {isEn ? 'Cancel' : 'বাতিল'}
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Notes List */}
                  {cloudNotes.length === 0 ? (
                    <p className="text-center text-xs text-[#6B7872] py-4">
                      {isEn
                        ? 'No saved notes yet. Add your first reflection above!'
                        : isAr
                        ? 'لا توجد ملاحظات بعد.'
                        : 'এখনো কোনো নোট নেই। উপরে আপনার প্রথম নোট যোগ করুন!'}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {cloudNotes.map((note) => (
                        <div
                          key={note.id}
                          className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#F3EEFA] text-[#5B358C] border border-[#D5C3ED] font-semibold">
                                {note.category}
                              </span>
                              <h4 className="text-xs font-bold text-[#14241F] mt-1.5">{note.title}</h4>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditNote(note)}
                                className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#1E4E79] hover:bg-[#FAF3E3] cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyNote(note)}
                                className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#8C5D0F] hover:bg-[#FAF3E3] cursor-pointer"
                                title="Copy"
                              >
                                {copiedNoteId === note.id ? (
                                  <Check className="w-3.5 h-3.5 text-[#0F5E54]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteStudyNote(note.id)}
                                className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#9F2433] hover:bg-[#FCECEE] cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {note.arabicRef && (
                            <p className="font-amiri text-base text-[#0F3D34] text-right leading-relaxed" dir="rtl">
                              {note.arabicRef}
                            </p>
                          )}
                          <p className="text-xs text-[#2C3A34] whitespace-pre-wrap leading-relaxed">
                            {note.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'bookmarks' && (
                <div className="space-y-2.5">
                  {cloudBookmarks.length === 0 ? (
                    <p className="text-center text-xs text-[#6B7872] py-6">
                      {isEn
                        ? 'Bookmark Ayahs in Holy Quran Explorer to sync them to your account.'
                        : isAr
                        ? 'أضف آيات إلى المفضلة في قسم القرآن الكريم لمزامنتها مع حسابك.'
                        : 'পবিত্র কুরআন বিভাগ থেকে আয়াত বুকমার্ক করলে এখানে আপনার অ্যাকাউন্টে সংরক্ষিত থাকবে।'}
                    </p>
                  ) : (
                    cloudBookmarks.map((b) => (
                      <div
                        key={`${b.surahNumber}_${b.ayahNumber}`}
                        className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-bold text-[#0F5E54]">
                            {b.surahNameEnglish || b.surahNameBangla} ({b.surahNumber}:{b.ayahNumber})
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-amiri text-sm text-[#8C5D0F]" dir="rtl">
                              {b.surahNameArabic}
                            </span>
                            {onOpenQuran && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenQuran();
                                }}
                                className="px-2 py-0.5 rounded-md bg-[#E8F4EF] border border-[#B6DEC9] text-[#0F3D34] hover:bg-[#D8EDE4] text-[10px] font-semibold cursor-pointer"
                              >
                                {isEn ? 'Open' : 'খুলুন'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void deleteCloudBookmark(b.surahNumber, b.ayahNumber)}
                              className="p-1 rounded-md text-[#5B6862] hover:text-[#9F2433] hover:bg-[#FCECEE] cursor-pointer"
                              title="Remove Bookmark"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="font-amiri text-base text-[#14241F] text-right line-clamp-2" dir="rtl">
                          {b.ayahSnippet}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-2.5">
                  {cloudHistory.length === 0 ? (
                    <p className="text-center text-xs text-[#6B7872] py-6">
                      {isEn
                        ? 'Analyze Arabic words or Quran Ayahs to save them here across all your devices.'
                        : isAr
                        ? 'حلّل الكلمات أو الآيات لحفظها في سحابتك عبر جميع أجهزتك.'
                        : 'আরবি শব্দ বা আয়াত বিশ্লেষণ করলে এখানে আপনার ক্লাউড ইতিহাসে সংরক্ষিত থাকবে।'}
                    </p>
                  ) : (
                    cloudHistory.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-amiri text-base font-bold text-[#14241F] truncate" dir="rtl">
                            {item.diacritizedText || item.inputText}
                          </div>
                          <div className="text-[11px] text-[#5B6862] truncate mt-0.5">
                            {item.sentenceType} • {new Date(item.timestamp).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onSelectHistoryItem && item.result && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectHistoryItem(item);
                                onClose();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FDF3DC] hover:bg-[#F5E6C1] border border-[#DFC075] text-[#8C5D0F] text-[11px] font-semibold cursor-pointer"
                            >
                              {isEn ? 'Open' : 'খুলুন'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void deleteCloudHistory(item.id)}
                            className="p-1.5 rounded-lg text-[#5B6862] hover:text-[#9F2433] hover:bg-[#FCECEE] cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between gap-2">
          {user ? (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signOutAccount()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FCECEE] hover:bg-[#F8D8DD] border border-[#EFC2C8] text-[#9F2433] text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEn ? 'Sign Out' : isAr ? 'تسجيل الخروج' : 'লগআউট'}</span>
            </button>
          ) : (
            <span className="text-[11px] text-[#6B7872]">
              {isEn ? 'Secured by Google Sign-In' : isAr ? 'محمي بحساب جوجل' : 'Google অ্যাকাউন্ট দ্বারা সুরক্ষিত'}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold cursor-pointer"
          >
            {isEn ? 'Close' : isAr ? 'إغلاق' : 'বন্ধ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
