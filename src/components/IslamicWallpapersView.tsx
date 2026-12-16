/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  Loader2,
  BookmarkCheck,
  Maximize2,
  Copy,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';
import { resolveServerAssetUrl } from '../utils/apkFetchBridge';
import { ISLAMIC_WALLPAPERS_SEED } from '../data/islamicWallpapersSeed';
import { copyTextToClipboard } from '../utils/clipboard';

interface IslamicWallpapersViewProps {
  language: ExplanationLanguage;
}

interface WallpaperItem {
  id: string;
  index: number;
  name: string;
  title: string;
  previewUrl: string;
  fullUrl: string;
  downloadUrl: string;
}

const SAVED_IDS_STORAGE_KEY = 'noor_downloaded_wallpapers_v1';

function buildSeedFallbackWallpapers(): WallpaperItem[] {
  return ISLAMIC_WALLPAPERS_SEED.map((entry, idx) => {
    const index = idx + 1;
    return {
      id: entry.id,
      index,
      name: entry.name,
      title: 'Islamic Wallpaper',
      previewUrl: `/api/wallpapers/${encodeURIComponent(entry.id)}/image?size=thumb`,
      fullUrl: `/api/wallpapers/${encodeURIComponent(entry.id)}/image?size=full`,
      downloadUrl: `/api/wallpapers/${encodeURIComponent(entry.id)}/download`,
    };
  });
}

function loadSavedWallpaperIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function getDirectDriveDownloadUrl(fileId: string): string {
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download`;
}

function getDirectDriveImageUrl(fileId: string, size: 'thumb' | 'full'): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=${size === 'full' ? 's0' : 'w600'}`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

async function fetchVerifiedImageBlob(item: WallpaperItem): Promise<Blob> {
  const candidates = [
    resolveServerAssetUrl(item.downloadUrl),
    getDirectDriveImageUrl(item.id, 'full'),
  ];

  let lastErr: unknown = null;
  for (const url of candidates) {
    try {
      const res = await fetchWithTimeout(url, {}, 25000);
      if (!res.ok) continue;
      const blob = await res.blob();
      const mime = (blob.type || '').toLowerCase();
      if (blob.size > 512 && (mime.startsWith('image/') || mime === 'application/octet-stream')) {
        return mime.startsWith('image/') ? blob : new Blob([blob], { type: 'image/jpeg' });
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Unable to fetch wallpaper image');
}

export const IslamicWallpapersView: React.FC<IslamicWallpapersViewProps> = ({ language }) => {
  const isBn = language === 'bn';
  const isAr = language === 'ar';

  const [wallpapers, setWallpapers] = useState<WallpaperItem[]>(() => buildSeedFallbackWallpapers());
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'saved'>('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => loadSavedWallpaperIds());
  const [justSavedId, setJustSavedId] = useState<string | null>(null);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});
  const [loadedThumbIds, setLoadedThumbIds] = useState<Record<string, boolean>>({});
  const [fallbackThumbIds, setFallbackThumbIds] = useState<Record<string, boolean>>({});
  const [fallbackFullIds, setFallbackFullIds] = useState<Record<string, boolean>>({});
  const [downloadFeedbackError, setDownloadFeedbackError] = useState<string | null>(null);
  const [apkFallbackItem, setApkFallbackItem] = useState<WallpaperItem | null>(null);
  const [copiedFallbackLink, setCopiedFallbackLink] = useState<boolean>(false);

  const fetchWallpapers = useCallback(async () => {
    setLoadingList(true);
    setRefreshError(null);
    try {
      const res = await fetchWithTimeout('/api/wallpapers', {}, 10000);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data?.wallpapers) && data.wallpapers.length > 0) {
        setWallpapers(data.wallpapers);
      }
    } catch {
      // Keep verified 40-item seed list if live folder fetch fails momentarily
      setRefreshError(
        isBn
          ? 'ক্যাশকৃত ৪০টি ওয়ালপেপার তালিকা দেখানো হচ্ছে।'
          : isAr
          ? 'يتم عرض القائمة المحفوظة للخلفيات الأربعين.'
          : null
      );
    } finally {
      setLoadingList(false);
    }
  }, [isBn, isAr]);

  useEffect(() => {
    void fetchWallpapers();
  }, [fetchWallpapers]);

  const markWallpaperSaved = useCallback((id: string) => {
    setDownloadedIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem(SAVED_IDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setJustSavedId(id);
    window.setTimeout(() => {
      setJustSavedId((curr) => (curr === id ? null : curr));
    }, 2200);
  }, []);

  const handleCopyFallbackLink = useCallback(async (item: WallpaperItem) => {
    const url = getDirectDriveDownloadUrl(item.id);
    await copyTextToClipboard(url);
    setCopiedFallbackLink(true);
    window.setTimeout(() => setCopiedFallbackLink(false), 2200);
  }, []);

  const handleDownloadWallpaper = useCallback(
    async (item: WallpaperItem, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setDownloadFeedbackError(null);
      setApkFallbackItem(null);
      setCopiedFallbackLink(false);
      setDownloadingId(item.id);

      const fileName = `noor-islamic-wallpaper-${String(item.index).padStart(2, '0')}.jpg`;
      const nativeBridge = (
        window as unknown as {
          NoorCompass?: {
            saveImageToDevice?: (base64Data: string, fileName: string, mimeType: string) => string;
            openExternalBrowser?: (url: string) => void;
          };
        }
      ).NoorCompass;

      try {
        // 1. Updated Android APK with native MediaStore gallery saver
        if (nativeBridge?.saveImageToDevice) {
          const blob = await fetchVerifiedImageBlob(item);
          const mimeType = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';
          const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
          const resolvedName = `noor-islamic-wallpaper-${String(item.index).padStart(2, '0')}.${ext}`;
          const dataUrl = await blobToDataUrl(blob);
          const saveStatus = nativeBridge.saveImageToDevice(dataUrl, resolvedName, mimeType);
          if (saveStatus === 'OK') {
            markWallpaperSaved(item.id);
            return;
          }
          if (nativeBridge.openExternalBrowser) {
            nativeBridge.openExternalBrowser(getDirectDriveDownloadUrl(item.id));
            markWallpaperSaved(item.id);
            return;
          }
          throw new Error(saveStatus || 'Save failed');
        }

        // 2. Android APK with openExternalBrowser bridge
        if (nativeBridge?.openExternalBrowser) {
          nativeBridge.openExternalBrowser(getDirectDriveDownloadUrl(item.id));
          markWallpaperSaved(item.id);
          return;
        }

        // 3. Older Android APK (NoorCompass present, but compiled before saveImageToDevice/openExternalBrowser/DownloadListener):
        // Android WebView silently ignores <a download="blob:...">, so try native Web Share with File first,
        // and otherwise show an honest Copy Download Link prompt rather than falsely marking "Saved".
        if (nativeBridge) {
          const blob = await fetchVerifiedImageBlob(item);
          const mimeType = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';
          const ext = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
          const resolvedName = `noor-islamic-wallpaper-${String(item.index).padStart(2, '0')}.${ext}`;
          try {
            if (typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.canShare && navigator.share) {
              const file = new File([blob], resolvedName, { type: mimeType });
              if (navigator.canShare({ files: [file] })) {
                await navigator.share({
                  files: [file],
                  title: item.title,
                });
                markWallpaperSaved(item.id);
                return;
              }
            }
          } catch (shareErr: any) {
            if (shareErr?.name === 'AbortError') {
              return;
            }
          }
          setApkFallbackItem(item);
          void copyTextToClipboard(getDirectDriveDownloadUrl(item.id))
            .then((ok) => {
              if (ok) setCopiedFallbackLink(true);
            })
            .catch(() => {
              // user can still tap Copy HD Download Link
            });
          return;
        }

        // 4. Standard Web Browser (Mobile Chrome/Safari & Desktop)
        const blob = await fetchVerifiedImageBlob(item);
        const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
        const resolvedName = `noor-islamic-wallpaper-${String(item.index).padStart(2, '0')}.${ext}`;
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = resolvedName || fileName;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
        markWallpaperSaved(item.id);
      } catch {
        setDownloadFeedbackError(
          isBn
            ? 'ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
            : isAr
            ? 'تعذر تنزيل الخلفية. يرجى التحقق من الاتصال والمحاولة مجدداً.'
            : 'Unable to download wallpaper right now. Please check your connection and try again.'
        );
      } finally {
        setDownloadingId(null);
      }
    },
    [isAr, isBn, markWallpaperSaved]
  );

  const visibleWallpapers = useMemo(() => {
    if (activeFilter === 'saved') {
      return wallpapers.filter((w) => downloadedIds.includes(w.id));
    }
    return wallpapers;
  }, [activeFilter, wallpapers, downloadedIds]);

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (selectedIdx === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
        setApkFallbackItem(null);
        setDownloadFeedbackError(null);
      } else if (e.key === 'ArrowRight') {
        setApkFallbackItem(null);
        setDownloadFeedbackError(null);
        setSelectedIdx((prev) =>
          prev === null ? null : (prev + 1) % visibleWallpapers.length
        );
      } else if (e.key === 'ArrowLeft') {
        setApkFallbackItem(null);
        setDownloadFeedbackError(null);
        setSelectedIdx((prev) =>
          prev === null ? null : (prev - 1 + visibleWallpapers.length) % visibleWallpapers.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [selectedIdx, visibleWallpapers.length]);

  const activeLightboxItem =
    selectedIdx !== null && visibleWallpapers[selectedIdx] ? visibleWallpapers[selectedIdx] : null;

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 animate-in fade-in duration-300">
      {/* Header Banner */}
      <section className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1
            className={`text-xl sm:text-2xl font-bold text-[#0F3D34] ${
              isBn ? 'font-bengali' : isAr ? 'font-amiri text-2xl sm:text-3xl' : ''
            }`}
          >
            {isBn
              ? 'ইসলামিক ওয়ালপেপার গ্যালারি'
              : isAr
              ? 'معرض الخلفيات الإسلامية'
              : 'Islamic Wallpapers'}
          </h1>
          <p className={`text-xs sm:text-sm text-[#5B6862] ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? `${wallpapers.length}টি উচ্চ-মানের ইসলামিক ওয়ালপেপার দেখুন ও সরাসরি মোবাইলে ডাউনলোড করুন`
              : isAr
              ? `تصفح وحمّل ${wallpapers.length} خلفية إسلامية عالية الدقة لهاتفك`
              : `Browse ${wallpapers.length} curated HD Islamic wallpapers and save your favorite`}
          </p>
        </div>

        {/* Clean Filter & Refresh Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#FCFBF4] p-1 rounded-xl border border-[#DFD2B6]">
            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setActiveFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
                activeFilter === 'all'
                  ? 'bg-[#0F3D34] text-white'
                  : 'text-[#5B6862] hover:text-[#182420]'
              }`}
            >
              {isBn
                ? `সকল (${wallpapers.length})`
                : isAr
                ? `الكل (${wallpapers.length})`
                : `All (${wallpapers.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setActiveFilter('saved');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 min-h-[36px] ${
                activeFilter === 'saved'
                  ? 'bg-[#0F3D34] text-white'
                  : 'text-[#5B6862] hover:text-[#182420]'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>
                {isBn
                  ? `ডাউনলোডকৃত (${downloadedIds.length})`
                  : isAr
                  ? `المحفوظة (${downloadedIds.length})`
                  : `Saved (${downloadedIds.length})`}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void fetchWallpapers()}
            disabled={loadingList}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FCFBF4] hover:bg-[#EFE6D2] border border-[#DFD2B6] text-[#0F3D34] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            title={isBn ? 'তালিকা রিফ্রেশ করুন' : isAr ? 'تحديث القائمة' : 'Refresh Wallpapers'}
            aria-label="Refresh Wallpapers"
          >
            <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </section>

      {refreshError && (
        <div className="rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] px-4 py-2 text-xs text-[#5B6862]">
          {refreshError}
        </div>
      )}

      {downloadFeedbackError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800 flex items-center justify-between gap-2">
          <span>{downloadFeedbackError}</span>
          <button
            type="button"
            onClick={() => setDownloadFeedbackError(null)}
            className="p-1 text-rose-600 hover:text-rose-800 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {apkFallbackItem && selectedIdx === null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          onClick={() => setApkFallbackItem(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FCFBF4] border border-[#E6DAC0] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className={`text-base font-bold text-[#0F3D34] ${isBn ? 'font-bengali' : ''}`}>
                  {isBn
                    ? 'ওয়ালপেপার সেভ করুন'
                    : isAr
                    ? 'حفظ الخلفية'
                    : 'Save Islamic Wallpaper'}
                </h2>
                <p className={`text-xs text-[#4F5D57] leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
                  {isBn
                    ? 'আপনার ফোনের ব্রাউজার (Chrome) দিয়ে সরাসরি গ্যালারিতে সেভ করতে নিচের ডাউনলোড লিংকটি কপি করে ওপেন করুন।'
                    : isAr
                    ? 'لحفظ الخلفية مباشرة في معرض الصور، انسخ رابط التنزيل المباشر وافتحه في متصفح Chrome.'
                    : 'Copy the direct HD download link below and open it in Chrome to save this wallpaper straight to your Gallery.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApkFallbackItem(null)}
                className="min-h-[36px] min-w-[36px] rounded-xl bg-[#FAF3E3] text-[#5B6862] hover:text-[#182420] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close download notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyFallbackLink(apkFallbackItem)}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#0F3D34] hover:bg-[#175549] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {copiedFallbackLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span className={isBn ? 'font-bengali' : ''}>
                {copiedFallbackLink
                  ? isBn
                    ? 'ডাউনলোড লিংক কপি হয়েছে!'
                    : isAr
                    ? 'تم نسخ الرابط بنجاح!'
                    : 'Download Link Copied!'
                  : isBn
                  ? 'ডাউনলোড লিংক কপি করুন'
                  : isAr
                  ? 'نسخ رابط التنزيل المباشر'
                  : 'Copy HD Download Link'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Empty Saved State */}
      {visibleWallpapers.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] py-16 px-4 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0F3D34]/10 text-[#0F3D34] mx-auto flex items-center justify-center">
            <ImageIcon className="w-6 h-6" />
          </div>
          <p className={`text-sm font-semibold text-[#182420] ${isBn ? 'font-bengali' : ''}`}>
            {isBn
              ? 'আপনি এখনো কোনো ওয়ালপেপার ডাউনলোড করেননি।'
              : isAr
              ? 'لم تقم بتنزيل أي خلفية بعد.'
              : 'No saved wallpapers yet.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className="px-4 py-2 rounded-xl bg-[#0F3D34] text-white text-xs font-bold cursor-pointer min-h-[44px]"
          >
            {isBn ? 'সব ওয়ালপেপার দেখুন' : isAr ? 'تصفح جميع الخلفيات' : 'Browse All 40 Wallpapers'}
          </button>
        </div>
      ) : (
        /* Responsive Portrait Wallpaper Gallery Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {visibleWallpapers.map((item, idx) => {
            const isDownloading = downloadingId === item.id;
            const isJustSaved = justSavedId === item.id;
            const isSaved = downloadedIds.includes(item.id);
            const hasThumbError = Boolean(failedThumbIds[item.id]);
            const isLoaded = Boolean(loadedThumbIds[item.id]);
            const thumbSrc = fallbackThumbIds[item.id]
              ? getDirectDriveImageUrl(item.id, 'thumb')
              : resolveServerAssetUrl(item.previewUrl);

            return (
              <div
                key={item.id}
                onClick={() => setSelectedIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIdx(idx);
                  }
                }}
                aria-label={
                  isBn ? 'ইসলামিক ওয়ালপেপার' : isAr ? 'خلفية إسلامية' : 'Islamic Wallpaper'
                }
                className="group relative aspect-[9/16] rounded-[20px] overflow-hidden bg-[#121D19] border border-[#DDD0B3] shadow-[0_6px_18px_rgba(15,61,52,0.08)] hover:shadow-[0_14px_30px_rgba(15,61,52,0.16)] hover:border-[#0F3D34]/50 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0F3D34]"
              >
                {/* Smooth shimmer placeholder while thumbnail loads */}
                {!isLoaded && !hasThumbError && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#192A24] via-[#121F1A] to-[#0E1815] animate-pulse" />
                )}

                {hasThumbError ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-[#172822] to-[#0E1815] text-[#D8C79B]/75 space-y-2">
                    <ImageIcon className="w-7 h-7 opacity-70" />
                    <span className={`text-[11px] font-medium ${isBn ? 'font-bengali' : ''}`}>
                      {isBn ? 'ওয়ালপেপার' : isAr ? 'خلفية' : 'Wallpaper'}
                    </span>
                  </div>
                ) : (
                  <img
                    src={thumbSrc}
                    alt={
                      isBn ? 'ইসলামিক ওয়ালপেপার' : isAr ? 'خلفية إسلامية' : 'Islamic Wallpaper'
                    }
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onLoad={() =>
                      setLoadedThumbIds((prev) =>
                        prev[item.id] ? prev : { ...prev, [item.id]: true }
                      )
                    }
                    onError={() => {
                      if (!fallbackThumbIds[item.id]) {
                        setFallbackThumbIds((prev) => ({ ...prev, [item.id]: true }));
                      } else {
                        setFailedThumbIds((prev) => ({ ...prev, [item.id]: true }));
                      }
                    }}
                    className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.04] select-none ${
                      isLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}

                {/* Subtle Saved Check Indicator (Top Right, unobtrusive) */}
                {isSaved && (
                  <div
                    className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#0F3D34]/90 border border-white/25 text-emerald-300 flex items-center justify-center shadow-sm"
                    title={isBn ? 'সংরক্ষিত' : isAr ? 'محفوظة' : 'Saved'}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}

                {/* Subtle Bottom Scrim */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

                {/* Clean Floating Action Controls (zero number clutter) */}
                <div className="absolute inset-x-0 bottom-0 p-2.5 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIdx(idx);
                    }}
                    className="hidden sm:flex min-h-[36px] min-w-[36px] rounded-xl bg-black/55 hover:bg-black/80 text-white border border-white/20 items-center justify-center transition-all opacity-90 group-hover:opacity-100 cursor-pointer"
                    title={isBn ? 'বড় করে দেখুন' : isAr ? 'معاينة' : 'Preview'}
                    aria-label={isBn ? 'ওয়ালপেপার প্রিভিউ' : 'Preview wallpaper'}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => void handleDownloadWallpaper(item, e)}
                    disabled={isDownloading}
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl border flex items-center justify-center gap-1 text-xs font-semibold shadow-md transition-all cursor-pointer active:scale-95 ${
                      isJustSaved
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-[#0F3D34]/90 hover:bg-[#175549] text-white border-white/20'
                    }`}
                    title={isBn ? 'ডাউনলোড করুন' : isAr ? 'تنزيل' : 'Download'}
                    aria-label={isBn ? 'ওয়ালপেপার ডাউনলোড' : 'Download wallpaper'}
                  >
                    {isDownloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isJustSaved ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen High-Resolution Preview Lightbox */}
      {activeLightboxItem && selectedIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between p-3 sm:p-6 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={isBn ? 'ইসলামিক ওয়ালপেপার' : isAr ? 'خلفية إسلامية' : 'Islamic Wallpaper'}
          onClick={() => {
            setSelectedIdx(null);
            setApkFallbackItem(null);
            setDownloadFeedbackError(null);
          }}
        >
          {/* Top Bar */}
          <div
            className="w-full max-w-4xl flex items-center justify-between gap-3 text-white z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`text-sm sm:text-base font-bold truncate ${isBn ? 'font-bengali' : isAr ? 'font-amiri text-lg' : ''}`}>
                {isBn
                  ? 'ইসলামিক ওয়ালপেপার'
                  : isAr
                  ? 'خلفية إسلامية'
                  : 'Islamic Wallpaper'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedIdx(null);
                setApkFallbackItem(null);
                setDownloadFeedbackError(null);
              }}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close wallpaper preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Image Stage with Prev/Next */}
          <div
            className="relative flex-1 w-full max-w-4xl flex items-center justify-center my-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setApkFallbackItem(null);
                setDownloadFeedbackError(null);
                setSelectedIdx(
                  (selectedIdx - 1 + visibleWallpapers.length) % visibleWallpapers.length
                );
              }}
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer absolute left-1 sm:left-2 z-20"
              aria-label="Previous wallpaper"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative h-full max-h-[72vh] aspect-[9/16] max-w-full rounded-2xl overflow-hidden bg-[#0E1412] border border-white/15 shadow-2xl flex items-center justify-center">
              <img
                key={activeLightboxItem.id}
                src={
                  fallbackFullIds[activeLightboxItem.id]
                    ? getDirectDriveImageUrl(activeLightboxItem.id, 'full')
                    : resolveServerAssetUrl(activeLightboxItem.fullUrl)
                }
                alt={activeLightboxItem.title}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!fallbackFullIds[activeLightboxItem.id]) {
                    setFallbackFullIds((prev) => ({ ...prev, [activeLightboxItem.id]: true }));
                  }
                }}
                className="w-full h-full object-contain select-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setApkFallbackItem(null);
                setDownloadFeedbackError(null);
                setSelectedIdx((selectedIdx + 1) % visibleWallpapers.length);
              }}
              className="min-h-[44px] min-w-[44px] rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer absolute right-1 sm:right-2 z-20"
              aria-label="Next wallpaper"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Bottom Download CTA & Lightbox Notices */}
          <div
            className="w-full max-w-md flex flex-col items-center justify-center gap-2.5 z-10 pb-2"
            onClick={(e) => e.stopPropagation()}
          >
            {downloadFeedbackError && (
              <div className="w-full rounded-xl bg-rose-950/90 border border-rose-400/40 px-3.5 py-2 text-xs text-rose-100 flex items-center justify-between gap-2">
                <span>{downloadFeedbackError}</span>
                <button
                  type="button"
                  onClick={() => setDownloadFeedbackError(null)}
                  className="p-1 text-rose-200 hover:text-white cursor-pointer"
                  aria-label="Dismiss error"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {apkFallbackItem && apkFallbackItem.id === activeLightboxItem.id && (
              <div className="w-full rounded-2xl bg-[#182722] border border-[#D4A243]/60 p-3.5 space-y-2 text-white shadow-xl">
                <p className={`text-xs font-semibold text-[#F4E3BC] leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
                  {isBn
                    ? 'গ্যালারিতে সেভ করতে নিচের ডাউনলোড লিংকটি কপি করে আপনার ফোনের Chrome ব্রাউজারে ওপেন করুন।'
                    : isAr
                    ? 'لحفظ الخلفية في المعرض، انسخ رابط التنزيل وافتحه في متصفح Chrome.'
                    : 'Copy the direct HD link below and open it in Chrome to save straight to your Gallery.'}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyFallbackLink(activeLightboxItem)}
                  className="w-full min-h-[42px] px-4 rounded-xl bg-[#D4A243] hover:bg-[#e0b254] text-[#0E1E19] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedFallbackLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedFallbackLink
                      ? isBn
                        ? 'লিংক কপি হয়েছে!'
                        : isAr
                        ? 'تم النسخ!'
                        : 'Link Copied!'
                      : isBn
                      ? 'ডাউনলোড লিংক কপি করুন'
                      : isAr
                      ? 'نسخ رابط التنزيل'
                      : 'Copy HD Download Link'}
                  </span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleDownloadWallpaper(activeLightboxItem)}
              disabled={downloadingId === activeLightboxItem.id}
              className={`w-full min-h-[48px] px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer active:scale-[0.98] ${
                justSavedId === activeLightboxItem.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0F3D34] hover:bg-[#175549] text-white border border-[#D4A243]/40'
              }`}
            >
              {downloadingId === activeLightboxItem.id ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className={isBn ? 'font-bengali' : ''}>
                    {isBn
                      ? 'ডাউনলোড হচ্ছে...'
                      : isAr
                      ? 'جاري التنزيل...'
                      : 'Downloading HD...'}
                  </span>
                </>
              ) : justSavedId === activeLightboxItem.id ? (
                <>
                  <Check className="w-4 h-4" />
                  <span className={isBn ? 'font-bengali' : ''}>
                    {isBn
                      ? 'ডাউনলোড সম্পন্ন হয়েছে!'
                      : isAr
                      ? 'تم التنزيل بنجاح'
                      : 'Wallpaper Saved!'}
                  </span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span className={isBn ? 'font-bengali' : ''}>
                    {isBn
                      ? 'এইচডি ওয়ালপেপার ডাউনলোড করুন'
                      : isAr
                      ? 'تنزيل الخلفية بجودة عالية'
                      : 'Download HD Wallpaper'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
