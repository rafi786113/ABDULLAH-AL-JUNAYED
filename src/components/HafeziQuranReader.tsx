/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { resolveServerAssetUrl } from '../utils/apkFetchBridge';
import {
  HAFEZI_QURAN_PDF_URL,
  HAFEZI_TOTAL_PAGES,
  HAFEZI_PARAS,
  HAFEZI_SURAH_INDEX,
  getHafeziParaForPage,
  getHafeziSurahsForPage,
  getHafeziLastRead,
  saveHafeziLastRead,
  getHafeziBookmarks,
  saveHafeziBookmarks,
  toggleHafeziPageBookmark,
  getHafeziPaperTheme,
  saveHafeziPaperTheme,
  HafeziBookmark,
  HafeziLastRead,
  HafeziPaperTheme,
} from '../data/hafeziQuranIndex';

interface HafeziQuranReaderProps {
  language?: ExplanationLanguage;
}

interface RenderedPageAsset {
  url: string;
  aspectRatio: number;
}

const WATERMARK_STRIP_PT = 14.5;
const PDFJS_CDN_BASE = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.149';
let pdfJsModulePromise: Promise<any> | null = null;

function loadPdfJsModule(): Promise<any> {
  if (!pdfJsModulePromise) {
    pdfJsModulePromise = import(/* @vite-ignore */ `${PDFJS_CDN_BASE}/legacy/build/pdf.min.mjs`).then(
      (mod: any) => {
        if (mod?.GlobalWorkerOptions) {
          mod.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN_BASE}/legacy/build/pdf.worker.min.mjs`;
        }
        return mod;
      }
    );
  }
  return pdfJsModulePromise;
}

function createChunkedPdfRangeTransport(pdfjs: any, fileLength: number) {
  class HafeziChunkRangeTransport extends pdfjs.PDFDataRangeTransport {
    private controllers = new Set<AbortController>();
    private aborted = false;

    constructor(len: number) {
      super(len, null);
    }

    requestDataRange(begin: number, end: number) {
      if (this.aborted) return;
      const clampedEnd = Math.min(this.length, end);
      const inclusiveEnd = Math.max(begin, clampedEnd - 1);
      const expectedLen = clampedEnd - begin;
      if (expectedLen <= 0) {
        this.onDataRange(begin, new Uint8Array());
        return;
      }

      const controller = new AbortController();
      this.controllers.add(controller);

      const fetchChunk = async (attempt: number): Promise<void> => {
        try {
          const res = await fetch(`/api/hafezi-quran/chunk?start=${begin}&end=${inclusiveEnd}`, {
            signal: controller.signal,
            cache: 'force-cache',
          });
          if (!res.ok) {
            throw new Error(`Chunk HTTP ${res.status}`);
          }
          const buf = await res.arrayBuffer();
          if (this.aborted || controller.signal.aborted) return;
          let bytes = new Uint8Array(buf);
          if (bytes.byteLength !== expectedLen) {
            if (bytes.byteLength > expectedLen) {
              bytes = bytes.slice(0, expectedLen);
            } else {
              throw new Error(`Incomplete chunk: expected ${expectedLen} bytes, received ${bytes.byteLength}`);
            }
          }
          this.onDataRange(begin, bytes);
        } catch (err) {
          if (this.aborted || controller.signal.aborted) return;
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
            if (!this.aborted && !controller.signal.aborted) {
              return fetchChunk(attempt + 1);
            }
            return;
          }
          console.error('[HafeziQuran] Chunk fetch failed:', begin, end, err);
          this.onDataRange(begin, null);
        } finally {
          this.controllers.delete(controller);
        }
      };

      void fetchChunk(0);
    }

    abort() {
      this.aborted = true;
      this.controllers.forEach((c) => c.abort());
      this.controllers.clear();
      super.abort();
    }
  }

  return new HafeziChunkRangeTransport(fileLength);
}

const MAX_RENDERED_PAGE_CACHE = 36;
const HAFEZI_CLIENT_CACHE_NAME = 'noor-hafezi-pages-v2';

function preDecodeImageUrl(url: string): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(() => resolve()).catch(() => resolve());
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });
}

export const HafeziQuranReader: React.FC<HafeziQuranReaderProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const isBn = language === 'bn';

  const [viewMode, setViewMode] = useState<'index' | 'reader'>('index');
  const [indexTab, setIndexTab] = useState<'para' | 'surah' | 'bookmarks'>('para');
  const [indexSearch, setIndexSearch] = useState('');
  const [lastRead, setLastRead] = useState<HafeziLastRead | null>(() => getHafeziLastRead());
  const [bookmarks, setBookmarks] = useState<HafeziBookmark[]>(() => getHafeziBookmarks());
  const [currentPage, setCurrentPage] = useState<number>(() => getHafeziLastRead()?.page || 2);
  const [paperTheme, setPaperTheme] = useState<HafeziPaperTheme>(() => getHafeziPaperTheme());
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showFullscreenControls, setShowFullscreenControls] = useState<boolean>(true);
  const [showJumpDrawer, setShowJumpDrawer] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'para' | 'surah' | 'bookmarks'>('para');
  const [drawerSearch, setDrawerSearch] = useState('');
  const [pageJumpInput, setPageJumpInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [renderMode, setRenderMode] = useState<'server' | 'pdfjs'>('server');
  const [pdfReady, setPdfReady] = useState<boolean>(false);
  const [totalPages, setTotalPages] = useState<number>(HAFEZI_TOTAL_PAGES);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isPageRendering, setIsPageRendering] = useState<boolean>(false);
  const [activePageAsset, setActivePageAsset] = useState<RenderedPageAsset | null>(null);
  const [retryCounter, setRetryCounter] = useState<number>(0);

  const pdfDocRef = useRef<any>(null);
  const pdfLoadingTaskRef = useRef<any>(null);
  const pageAssetCacheRef = useRef<Map<string, RenderedPageAsset>>(new Map());
  const pageInFlightRef = useRef<Map<string, Promise<RenderedPageAsset | null>>>(new Map());
  const toastTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const viewportScrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      pageAssetCacheRef.current.forEach((asset) => {
        URL.revokeObjectURL(asset.url);
      });
      pageAssetCacheRef.current.clear();
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup().catch(() => {});
        pdfDocRef.current = null;
      }
      if (pdfLoadingTaskRef.current) {
        pdfLoadingTaskRef.current.destroy().catch(() => {});
        pdfLoadingTaskRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (viewMode !== 'reader' || renderMode !== 'pdfjs' || pdfDocRef.current) return;
    let cancelled = false;
    let loadingTask: any = null;
    const abortCtrl = new AbortController();

    setLoadError(null);
    setIsPageRendering(true);

    (async () => {
      try {
        const pdfjs = await loadPdfJsModule();
        if (cancelled) return;
        const wasmUrl = `${PDFJS_CDN_BASE}/wasm/`;
        let fileSize = 0;
        let chunkSize = 65536;
        try {
          const metaRes = await fetch('/api/hafezi-quran/meta', { signal: abortCtrl.signal });
          if (metaRes.ok) {
            const meta = await metaRes.json();
            if (typeof meta?.size === 'number' && meta.size > 0) fileSize = meta.size;
            if (typeof meta?.chunkSize === 'number' && meta.chunkSize >= 16384) chunkSize = meta.chunkSize;
          }
        } catch {
          // fall back to full URL load
        }
        if (cancelled) return;

        if (fileSize > 0) {
          const rangeTransport = createChunkedPdfRangeTransport(pdfjs, fileSize);
          loadingTask = pdfjs.getDocument({
            range: rangeTransport,
            rangeChunkSize: chunkSize,
            disableAutoFetch: true,
            disableStream: true,
            wasmUrl,
          });
        } else {
          const resolvedUrl = resolveServerAssetUrl(HAFEZI_QURAN_PDF_URL);
          loadingTask = pdfjs.getDocument({
            url: resolvedUrl,
            disableRange: true,
            disableStream: true,
            wasmUrl,
          });
        }

        pdfLoadingTaskRef.current = loadingTask;
        const doc = await loadingTask.promise;
        if (cancelled) {
          loadingTask.destroy().catch(() => {});
          return;
        }
        pdfDocRef.current = doc;
        setTotalPages(doc.numPages || HAFEZI_TOTAL_PAGES);
        setPdfReady(true);
      } catch (err) {
        if (cancelled) return;
        console.error('[HafeziQuran] Failed to load PDF:', err);
        setLoadError(
          isBn
            ? 'হাফেজী কুরআন লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : isAr
            ? 'تعذر تحميل المصحف الحافظي. يرجى المحاولة مرة أخرى.'
            : 'Could not load Hafezi Quran pages. Please try again.'
        );
        setIsPageRendering(false);
      }
    })();

    return () => {
      cancelled = true;
      abortCtrl.abort();
      if (!pdfDocRef.current && loadingTask) {
        loadingTask.destroy().catch(() => {});
        if (pdfLoadingTaskRef.current === loadingTask) {
          pdfLoadingTaskRef.current = null;
        }
      }
    };
  }, [viewMode, renderMode, retryCounter, isBn, isAr]);

  const fetchServerPageAsset = useCallback(
    async (pageNum: number): Promise<RenderedPageAsset | 'fallback' | null> => {
      if (pageNum < 1 || pageNum > HAFEZI_TOTAL_PAGES) return null;
      const cacheKey = `srv_${pageNum}`;
      const cached = pageAssetCacheRef.current.get(cacheKey);
      if (cached) {
        pageAssetCacheRef.current.delete(cacheKey);
        pageAssetCacheRef.current.set(cacheKey, cached);
        return cached;
      }

      const existing = pageInFlightRef.current.get(cacheKey);
      if (existing) {
        return existing;
      }

      let shouldFallback = false;
      const task = (async (): Promise<RenderedPageAsset | null> => {
        try {
          const pagePath = `/api/hafezi-quran/page/${pageNum}`;
          let blob: Blob | null = null;

          // 1) Check persistent browser CacheStorage first for near-0ms repeat & offline loads
          if (typeof caches !== 'undefined') {
            try {
              const store = await caches.open(HAFEZI_CLIENT_CACHE_NAME);
              const hit = await store.match(pagePath);
              if (hit && hit.ok) {
                const hitCt = (hit.headers.get('content-type') || '').toLowerCase();
                if (hitCt.startsWith('image/')) {
                  blob = await hit.blob();
                }
              }
            } catch {
              // ignore CacheStorage read errors
            }
          }

          // 2) Fetch from fast server cache/batch renderer if not in CacheStorage
          if (!blob) {
            const res = await fetch(pagePath, { cache: 'force-cache' });
            if (res.status === 503 || res.status === 404) {
              shouldFallback = true;
              return null;
            }
            if (!res.ok) {
              throw new Error(`Page HTTP ${res.status}`);
            }
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            if (!ct.startsWith('image/')) {
              shouldFallback = true;
              return null;
            }
            if (typeof caches !== 'undefined') {
              caches
                .open(HAFEZI_CLIENT_CACHE_NAME)
                .then((store) => store.put(pagePath, res.clone()))
                .catch(() => {});
            }
            blob = await res.blob();
          }

          const url = URL.createObjectURL(blob);
          // Decode PNG off the main paint path so page swap has zero white flash
          await preDecodeImageUrl(url);

          const asset: RenderedPageAsset = {
            url,
            aspectRatio: 373.44 / 540.48,
          };
          if (pageAssetCacheRef.current.size >= MAX_RENDERED_PAGE_CACHE) {
            const oldestKey = pageAssetCacheRef.current.keys().next().value;
            if (oldestKey !== undefined) {
              const old = pageAssetCacheRef.current.get(oldestKey);
              if (old) URL.revokeObjectURL(old.url);
              pageAssetCacheRef.current.delete(oldestKey);
            }
          }
          pageAssetCacheRef.current.set(cacheKey, asset);
          return asset;
        } catch (err) {
          console.error(`[HafeziQuran] Server page ${pageNum} fetch error:`, err);
          return null;
        } finally {
          pageInFlightRef.current.delete(cacheKey);
        }
      })();

      pageInFlightRef.current.set(cacheKey, task);
      const result = await task;
      return shouldFallback ? 'fallback' : result;
    },
    []
  );

  // Instant Index-Screen Pre-warming: while browsing Para/Surah list, warm up the resume page + next page
  useEffect(() => {
    if (viewMode !== 'index' || renderMode !== 'server') return;
    let cancelled = false;
    const targetPage = lastRead?.page || 2;
    const warmTimer = window.setTimeout(() => {
      if (cancelled) return;
      void fetchServerPageAsset(targetPage).then((res) => {
        if (cancelled || !res || res === 'fallback') return;
        if (targetPage < HAFEZI_TOTAL_PAGES) void fetchServerPageAsset(targetPage + 1);
      });
    }, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(warmTimer);
    };
  }, [viewMode, renderMode, lastRead?.page, fetchServerPageAsset]);

  const prewarmPageOnIntent = useCallback(
    (pageNum: number) => {
      if (renderMode !== 'server') return;
      const clamped = Math.max(1, Math.min(totalPages, Math.round(pageNum)));
      void fetchServerPageAsset(clamped);
    },
    [renderMode, totalPages, fetchServerPageAsset]
  );

  const renderPdfJsPageAsset = useCallback(
    async (pageNum: number, highRes: boolean): Promise<RenderedPageAsset | null> => {
      const doc = pdfDocRef.current;
      if (!doc || pageNum < 1 || pageNum > doc.numPages) return null;
      const cacheKey = `${pageNum}_${highRes ? 'hi' : 'std'}`;
      const cached = pageAssetCacheRef.current.get(cacheKey);
      if (cached) {
        pageAssetCacheRef.current.delete(cacheKey);
        pageAssetCacheRef.current.set(cacheKey, cached);
        return cached;
      }

      const existing = pageInFlightRef.current.get(cacheKey);
      if (existing) return existing;

      const task = (async (): Promise<RenderedPageAsset | null> => {
        try {
          const page = await doc.getPage(pageNum);
          const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1.5;
          const scale = highRes ? Math.min(3.4, 2.5 * dpr) : Math.min(2.6, 1.9 * dpr);
          const viewport = page.getViewport({ scale });

          const rawCanvas = document.createElement('canvas');
          rawCanvas.width = Math.max(1, Math.floor(viewport.width));
          rawCanvas.height = Math.max(1, Math.floor(viewport.height));
          const ctx = rawCanvas.getContext('2d', { alpha: false });
          if (!ctx) {
            page.cleanup();
            return null;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, rawCanvas.width, rawCanvas.height);

          await page.render({ canvasContext: ctx, viewport, canvas: rawCanvas }).promise;
          page.cleanup();

          const cropPx = Math.min(Math.floor(rawCanvas.height * 0.06), Math.ceil(WATERMARK_STRIP_PT * scale));
          const croppedHeight = Math.max(1, rawCanvas.height - cropPx);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = rawCanvas.width;
          outCanvas.height = croppedHeight;
          const outCtx = outCanvas.getContext('2d', { alpha: false });
          if (outCtx) {
            outCtx.drawImage(rawCanvas, 0, 0, rawCanvas.width, croppedHeight, 0, 0, outCanvas.width, croppedHeight);
          }
          rawCanvas.width = 0;
          rawCanvas.height = 0;

          const blob = await new Promise<Blob | null>((resolve) =>
            outCanvas.toBlob((b) => resolve(b), 'image/png')
          );
          const aspectRatio = outCanvas.width / croppedHeight;
          outCanvas.width = 0;
          outCanvas.height = 0;
          if (!blob) return null;

          const asset: RenderedPageAsset = {
            url: URL.createObjectURL(blob),
            aspectRatio,
          };
          if (pageAssetCacheRef.current.size >= MAX_RENDERED_PAGE_CACHE) {
            const oldestKey = pageAssetCacheRef.current.keys().next().value;
            if (oldestKey !== undefined) {
              const old = pageAssetCacheRef.current.get(oldestKey);
              if (old) URL.revokeObjectURL(old.url);
              pageAssetCacheRef.current.delete(oldestKey);
            }
          }
          pageAssetCacheRef.current.set(cacheKey, asset);
          return asset;
        } catch (err) {
          console.error(`[HafeziQuran] Page ${pageNum} render error:`, err);
          return null;
        } finally {
          pageInFlightRef.current.delete(cacheKey);
        }
      })();

      pageInFlightRef.current.set(cacheKey, task);
      return task;
    },
    []
  );

  useEffect(() => {
    if (viewMode !== 'reader') return;
    let cancelled = false;

    if (renderMode === 'server') {
      const immediate = pageAssetCacheRef.current.get(`srv_${currentPage}`);
      if (immediate) {
        setActivePageAsset(immediate);
        setIsPageRendering(false);
        setLoadError(null);
      } else {
        setIsPageRendering(true);
        setLoadError(null);
      }

      fetchServerPageAsset(currentPage).then((res) => {
        if (cancelled) return;
        if (res === 'fallback') {
          setRenderMode('pdfjs');
        } else if (res) {
          setActivePageAsset(res);
          setIsPageRendering(false);
          setLoadError(null);
          const saved = saveHafeziLastRead(currentPage);
          setLastRead(saved);
          // Immediate next-page prefetch + staggered lookahead (+2, +3, -1) for zero-wait page turning
          if (currentPage < totalPages) void fetchServerPageAsset(currentPage + 1);
          window.setTimeout(() => {
            if (cancelled) return;
            if (currentPage + 1 < totalPages) void fetchServerPageAsset(currentPage + 2);
            if (currentPage > 1) void fetchServerPageAsset(currentPage - 1);
          }, 90);
          window.setTimeout(() => {
            if (cancelled) return;
            if (currentPage + 2 < totalPages) void fetchServerPageAsset(currentPage + 3);
          }, 260);
        } else {
          setRenderMode('pdfjs');
        }
      });

      return () => {
        cancelled = true;
      };
    }

    if (!pdfReady) return;
    const isHighRes = zoomScale > 1.25;
    const primaryKey = `${currentPage}_${isHighRes ? 'hi' : 'std'}`;
    const altKey = `${currentPage}_${isHighRes ? 'std' : 'hi'}`;
    const immediate = pageAssetCacheRef.current.get(primaryKey) || pageAssetCacheRef.current.get(altKey);
    if (immediate) {
      setActivePageAsset(immediate);
      setIsPageRendering(false);
    } else {
      setIsPageRendering(true);
    }

    renderPdfJsPageAsset(currentPage, isHighRes).then((asset) => {
      if (cancelled) return;
      if (asset) {
        setActivePageAsset(asset);
        setIsPageRendering(false);
        const saved = saveHafeziLastRead(currentPage);
        setLastRead(saved);
        window.setTimeout(() => {
          if (cancelled) return;
          if (currentPage < totalPages) void renderPdfJsPageAsset(currentPage + 1, false);
          if (currentPage > 1) void renderPdfJsPageAsset(currentPage - 1, false);
        }, 120);
      } else {
        setIsPageRendering(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    viewMode,
    renderMode,
    pdfReady,
    currentPage,
    zoomScale,
    totalPages,
    retryCounter,
    fetchServerPageAsset,
    renderPdfJsPageAsset,
  ]);

  const openPage = useCallback(
    (pageNum: number, enterReader = true) => {
      setCurrentPage(Math.max(1, Math.min(totalPages, Math.round(pageNum))));
      if (enterReader) setViewMode('reader');
      setShowJumpDrawer(false);
      if (viewportScrollRef.current) {
        viewportScrollRef.current.scrollTop = 0;
      }
    },
    [totalPages]
  );

  const goNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      openPage(currentPage + 1, true);
    }
  }, [currentPage, totalPages, openPage]);

  const goPrevPage = useCallback(() => {
    if (currentPage > 1) {
      openPage(currentPage - 1, true);
    }
  }, [currentPage, openPage]);

  useEffect(() => {
    if (viewMode !== 'reader') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (showJumpDrawer) {
          setShowJumpDrawer(false);
        } else if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goNextPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goPrevPage();
      } else if (e.key === '+' || e.key === '=') {
        setZoomScale((z) => Math.min(2, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoomScale((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
      }
    };
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, [viewMode, isFullscreen, showJumpDrawer, goNextPage, goPrevPage]);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      setShowFullscreenControls(true);
      if (next) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  };

  const cyclePaperTheme = () => {
    const order: HafeziPaperTheme[] = ['sepia', 'classic', 'night'];
    const next = order[(order.indexOf(paperTheme) + 1) % order.length];
    setPaperTheme(next);
    saveHafeziPaperTheme(next);
    showToast(
      next === 'sepia'
        ? isBn
          ? 'হালকা ক্রিম কাগজ'
          : isAr
          ? 'وضع الورق الدافئ'
          : 'Warm Paper'
        : next === 'classic'
        ? isBn
          ? 'সাদা কাগজ'
          : isAr
          ? 'الوضع الأبيض'
          : 'White Paper'
        : isBn
        ? 'রাতের মোড'
        : isAr
        ? 'الوضع الليلي'
        : 'Night Mode'
    );
  };

  const handleToggleBookmark = () => {
    const res = toggleHafeziPageBookmark(currentPage);
    setBookmarks(res.bookmarks);
    showToast(
      res.added
        ? isBn
          ? `পৃষ্ঠা ${currentPage} বুকমার্ক হয়েছে`
          : isAr
          ? `تم حفظ الصفحة ${currentPage}`
          : `Saved Page ${currentPage}`
        : isBn
        ? `পৃষ্ঠা ${currentPage} সরানো হয়েছে`
        : isAr
        ? `تم حذف الصفحة ${currentPage}`
        : `Removed Page ${currentPage}`
    );
  };

  const handleRemoveBookmark = (pageNum: number) => {
    const updated = bookmarks.filter((b) => b.page !== pageNum);
    saveHafeziBookmarks(updated);
    setBookmarks(updated);
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageJumpInput.trim(), 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= totalPages) {
      openPage(parsed, true);
      setPageJumpInput('');
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        time: Date.now(),
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || zoomScale > 1.05 || e.changedTouches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;
    if (dt < 550 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx > 0) goNextPage();
      else goPrevPage();
    }
  };

  const handleRetryLoad = () => {
    if (pdfDocRef.current) {
      pdfDocRef.current.cleanup().catch(() => {});
      pdfDocRef.current = null;
    }
    if (pdfLoadingTaskRef.current) {
      pdfLoadingTaskRef.current.destroy().catch(() => {});
      pdfLoadingTaskRef.current = null;
    }
    setPdfReady(false);
    setLoadError(null);
    setRenderMode('server');
    setRetryCounter((c) => c + 1);
  };

  const currentPara = useMemo(() => getHafeziParaForPage(currentPage), [currentPage]);
  const currentSurahs = useMemo(() => getHafeziSurahsForPage(currentPage), [currentPage]);
  const isCurrentBookmarked = useMemo(
    () => bookmarks.some((b) => b.page === currentPage),
    [bookmarks, currentPage]
  );

  const headerContextTitle = useMemo(() => {
    if (currentPage === 1) return isBn ? 'প্রচ্ছদ পাতা' : isAr ? 'غلاف المصحف' : 'Cover Page';
    if (currentPage === 612) return isBn ? 'দোয়ায়ে খতমে কুরআন' : isAr ? 'دعاء ختم القرآن' : 'Dua Khatam-ul-Quran';
    if (currentPage > 612) return isBn ? 'সূচীপত্র' : isAr ? 'الفهرس' : 'Surah Index';
    const surahLabel = currentSurahs
      .map((s) => (isBn ? s.nameBangla : isAr ? s.nameArabic : s.englishName))
      .join(' · ');
    const paraLabel = isBn ? `পারা ${currentPara.para}` : isAr ? `الجزء ${currentPara.para}` : `Para ${currentPara.para}`;
    return surahLabel ? `${paraLabel} · ${surahLabel}` : paraLabel;
  }, [currentPage, currentPara, currentSurahs, isBn, isAr]);

  const filterParas = useCallback((query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return HAFEZI_PARAS;
    return HAFEZI_PARAS.filter(
      (p) =>
        String(p.para) === q ||
        p.nameEnglish.toLowerCase().includes(q) ||
        p.nameBangla.toLowerCase().includes(q) ||
        p.nameArabic.includes(q) ||
        String(p.startPage) === q
    );
  }, []);

  const filterSurahs = useCallback((query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return HAFEZI_SURAH_INDEX;
    return HAFEZI_SURAH_INDEX.filter(
      (s) =>
        String(s.number) === q ||
        String(s.startPage) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.nameBangla.toLowerCase().includes(q) ||
        s.meaningBangla.toLowerCase().includes(q) ||
        s.nameArabic.includes(q) ||
        s.nameArabicFull.includes(q)
    );
  }, []);

  const filteredIndexParas = useMemo(() => filterParas(indexSearch), [filterParas, indexSearch]);
  const filteredIndexSurahs = useMemo(() => filterSurahs(indexSearch), [filterSurahs, indexSearch]);
  const filteredDrawerParas = useMemo(() => filterParas(drawerSearch), [filterParas, drawerSearch]);
  const filteredDrawerSurahs = useMemo(() => filterSurahs(drawerSearch), [filterSurahs, drawerSearch]);

  const isNight = paperTheme === 'night';
  const readerSurfaceClass = isNight
    ? 'bg-[#101412] text-[#EAE5D8] border-[#26302B]'
    : paperTheme === 'classic'
    ? 'bg-[#F5F5F3] text-[#14241F] border-[#E4DEC9]'
    : 'bg-[#F2E9D5] text-[#14241F] border-[#E2D5B8]';

  const pageCardBgClass = isNight
    ? 'bg-[#171C19]'
    : paperTheme === 'classic'
    ? 'bg-white'
    : 'bg-[#FAF2DE]';

  const pageImgStyle: React.CSSProperties = isNight
    ? { filter: 'invert(0.91) sepia(0.12) contrast(1.06)' }
    : paperTheme === 'sepia'
    ? { mixBlendMode: 'multiply', filter: 'contrast(1.06)' }
    : { filter: 'contrast(1.05)' };

  const renderJumpDrawer = () =>
    showJumpDrawer ? (
      <div className="fixed inset-0 z-[70] flex justify-end">
        <div
          className="fixed inset-0 bg-[#14241F]/50"
          onClick={() => setShowJumpDrawer(false)}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-sm bg-[#FCFBF4] border-l border-[#E6DAC0] h-full flex flex-col shadow-xl">
          <div className="px-4 py-3.5 border-b border-[#E6DAC0] bg-[#FAF3E3] flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#14241F]">
              {isBn ? 'পারা ও সূরা সূচী' : isAr ? 'الفهرس' : 'Go to Para / Surah'}
            </h3>
            <button
              type="button"
              onClick={() => setShowJumpDrawer(false)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#14241F] hover:bg-[#EFE6D2] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 border-b border-[#E6DAC0]">
            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={totalPages}
                value={pageJumpInput}
                onChange={(e) => setPageJumpInput(e.target.value)}
                placeholder={
                  isBn
                    ? `পৃষ্ঠা নম্বর (১-${totalPages})`
                    : isAr
                    ? `رقم الصفحة (١-${totalPages})`
                    : `Page (1-${totalPages})`
                }
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] text-sm text-[#14241F] focus:outline-none focus:border-[#0F3D34]"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-[#0F3D34] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {isBn ? 'যান' : isAr ? 'انتقال' : 'Go'}
              </button>
            </form>

            <div className="grid grid-cols-3 gap-1 p-1 bg-[#FAF3E3] rounded-xl border border-[#E6DAC0]">
              {(['para', 'surah', 'bookmarks'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDrawerTab(tab)}
                  className={`min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    drawerTab === tab ? 'bg-[#0F3D34] text-white' : 'text-[#4F5D57]'
                  }`}
                >
                  {tab === 'para'
                    ? isBn
                      ? '৩০ পারা'
                      : isAr
                      ? 'الأجزاء'
                      : '30 Paras'
                    : tab === 'surah'
                    ? isBn
                      ? '১১৪ সূরা'
                      : isAr
                      ? 'السور'
                      : '114 Surahs'
                    : isBn
                    ? `বুকমার্ক (${bookmarks.length})`
                    : isAr
                    ? `المحفوظ (${bookmarks.length})`
                    : `Saved (${bookmarks.length})`}
                </button>
              ))}
            </div>

            {drawerTab !== 'bookmarks' && (
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B7872] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder={isBn ? 'খুঁজুন...' : isAr ? 'بحث...' : 'Search...'}
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-sm text-[#14241F] focus:outline-none focus:border-[#0F3D34]"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-1.5">
            {drawerTab === 'para' &&
              filteredDrawerParas.map((p) => {
                const isActive = currentPara.para === p.para && currentPage >= 2 && currentPage <= 611;
                return (
                  <button
                    key={p.para}
                    type="button"
                    onPointerDown={() => prewarmPageOnIntent(p.startPage)}
                    onClick={() => openPage(p.startPage, true)}
                    className={`w-full min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F3D34] text-white border-[#0F3D34]'
                        : 'bg-[#FAF3E3] hover:bg-[#F2E8D0] text-[#14241F] border-[#E6DAC0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {p.para}. {isBn ? p.nameBangla : isAr ? `الجزء ${p.para}` : p.nameEnglish}
                      </div>
                      <div className={`text-xs tabular-nums ${isActive ? 'text-white/75' : 'text-[#5B6862]'}`}>
                        {isBn ? `পৃষ্ঠা ${p.startPage}–${p.endPage}` : `p. ${p.startPage}–${p.endPage}`}
                      </div>
                    </div>
                    <span
                      className={`font-quran text-lg shrink-0 ${isActive ? 'text-[#F2D996]' : 'text-[#0F3D34]'}`}
                      dir="rtl"
                    >
                      {p.nameArabic}
                    </span>
                  </button>
                );
              })}

            {drawerTab === 'surah' &&
              filteredDrawerSurahs.map((s) => {
                const isActive = currentSurahs.some((cs) => cs.number === s.number);
                return (
                  <button
                    key={s.number}
                    type="button"
                    onPointerDown={() => prewarmPageOnIntent(s.startPage)}
                    onClick={() => openPage(s.startPage, true)}
                    className={`w-full min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F3D34] text-white border-[#0F3D34]'
                        : 'bg-[#FAF3E3] hover:bg-[#F2E8D0] text-[#14241F] border-[#E6DAC0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {s.number}. {isBn ? s.nameBangla : isAr ? s.nameArabic : s.englishName}
                      </div>
                      <div className={`text-xs tabular-nums ${isActive ? 'text-white/75' : 'text-[#5B6862]'}`}>
                        {isBn ? `পারা ${s.para} · পৃষ্ঠা ${s.startPage}` : `Para ${s.para} · p. ${s.startPage}`}
                      </div>
                    </div>
                    <span
                      className={`font-quran text-lg shrink-0 ${isActive ? 'text-[#F2D996]' : 'text-[#0F3D34]'}`}
                      dir="rtl"
                    >
                      {s.nameArabic}
                    </span>
                  </button>
                );
              })}

            {drawerTab === 'bookmarks' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => openPage(612, true)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF3E3] border border-[#DFC075] flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#14241F]">
                    {isBn ? 'দোয়ায়ে খতমে কুরআন' : isAr ? 'دعاء ختم القرآن' : 'Dua Khatam-ul-Quran'}
                  </span>
                  <span className="text-xs font-mono text-[#8C5D0F]">p. 612</span>
                </button>

                {bookmarks.length === 0 ? (
                  <p className="text-xs text-[#5B6862] text-center py-6">
                    {isBn ? 'কোনো বুকমার্ক নেই' : isAr ? 'لا توجد صفحات محفوظة' : 'No saved pages yet'}
                  </p>
                ) : (
                  bookmarks.map((bm) => (
                    <div
                      key={bm.page}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0]"
                    >
                      <button
                        type="button"
                        onClick={() => openPage(bm.page, true)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[#14241F] tabular-nums">
                          {isBn ? `পৃষ্ঠা ${bm.page} · পারা ${bm.para}` : `Page ${bm.page} · Para ${bm.para}`}
                        </div>
                        <div className="text-xs text-[#5B6862] truncate">
                          {isBn ? bm.surahNameBangla : isAr ? bm.surahNameArabic : bm.surahNameEnglish}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveBookmark(bm.page)}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#7A353D] hover:bg-[#FCECEE] cursor-pointer"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    ) : null;

  if (viewMode === 'reader') {
    const topToolbar = (
      <div
        className={`flex items-center justify-between gap-2 px-2.5 sm:px-4 py-2 border-b ${
          isNight
            ? 'bg-[#141917] border-[#26302B] text-[#EAE5D8]'
            : 'bg-[#FAF3E3] border-[#E6DAC0] text-[#14241F]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (isFullscreen) toggleFullscreen();
              else setViewMode('index');
            }}
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer shrink-0 ${
              isNight ? 'hover:bg-[#222B27]' : 'hover:bg-[#EFE6D2]'
            }`}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Back to index'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <ChevronLeft className="w-5 h-5" />}
            <span className="hidden sm:inline">
              {isFullscreen
                ? isBn
                  ? 'বন্ধ'
                  : isAr
                  ? 'خروج'
                  : 'Exit'
                : isBn
                ? 'সূচী'
                : isAr
                ? 'الفهرس'
                : 'Index'}
            </span>
          </button>

          <div className="min-w-0 leading-tight">
            <div className="text-xs sm:text-sm font-semibold truncate">{headerContextTitle}</div>
            <div className={`text-[11px] font-mono tabular-nums ${isNight ? 'text-[#9BA8A1]' : 'text-[#5B6862]'}`}>
              {currentPage} / {totalPages}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={cyclePaperTheme}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
              isNight ? 'hover:bg-[#222B27] text-[#F2D996]' : 'hover:bg-[#EFE6D2] text-[#2C3A34]'
            }`}
            title={isBn ? 'কাগজের রঙ পরিবর্তন' : isAr ? 'تغيير لون الورق' : 'Switch Paper Tone'}
            aria-label="Switch paper tone"
          >
            {isNight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
              isCurrentBookmarked
                ? 'text-[#B47D1E]'
                : isNight
                ? 'hover:bg-[#222B27] text-[#EAE5D8]'
                : 'hover:bg-[#EFE6D2] text-[#2C3A34]'
            }`}
            title={isBn ? 'বুকমার্ক' : isAr ? 'حفظ' : 'Bookmark page'}
            aria-label="Bookmark page"
          >
            <Bookmark className={`w-4 h-4 ${isCurrentBookmarked ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowJumpDrawer(true)}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
              isNight ? 'hover:bg-[#222B27] text-[#EAE5D8]' : 'hover:bg-[#EFE6D2] text-[#2C3A34]'
            }`}
            title={isBn ? 'পারা বা সূরা' : isAr ? 'الفهرس' : 'Jump to Para / Surah'}
            aria-label="Jump to Para or Surah"
          >
            <List className="w-4 h-4" />
          </button>

          {!isFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
                isNight ? 'hover:bg-[#222B27] text-[#EAE5D8]' : 'hover:bg-[#EFE6D2] text-[#0F3D34]'
              }`}
              title={isBn ? 'পূর্ণ স্ক্রিন' : isAr ? 'ملء الشاشة' : 'Full Screen'}
              aria-label="Full screen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );

    const pageViewport = (
      <div
        ref={viewportScrollRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (isFullscreen) setShowFullscreenControls((prev) => !prev);
        }}
        className={`relative flex-1 overflow-auto flex flex-col items-center justify-start px-1.5 sm:px-5 py-2 sm:py-4 select-none ${
          isFullscreen ? 'min-h-0' : ''
        }`}
      >
        {loadError ? (
          <div className="my-12 max-w-sm w-full p-5 rounded-2xl bg-[#FFFDF8] border border-[#E6DAC0] text-center space-y-3 text-[#14241F]">
            <AlertCircle className="w-7 h-7 text-[#9F2433] mx-auto" />
            <p className="text-sm">{loadError}</p>
            <button
              type="button"
              onClick={handleRetryLoad}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F3D34] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isBn ? 'আবার চেষ্টা করুন' : isAr ? 'إعادة المحاولة' : 'Try Again'}</span>
            </button>
          </div>
        ) : (
          <div
            className={`relative rounded-lg overflow-hidden shadow-sm ${pageCardBgClass}`}
            style={{
              width: zoomScale === 1 ? 'min(100%, 640px)' : `${Math.round(640 * zoomScale)}px`,
              maxWidth: zoomScale === 1 ? '100%' : 'none',
            }}
          >
            <div
              className="relative w-full flex items-center justify-center"
              style={{
                aspectRatio: activePageAsset ? String(activePageAsset.aspectRatio) : '373 / 523',
              }}
            >
              {activePageAsset?.url ? (
                <img
                  src={activePageAsset.url}
                  alt={`Hafezi Quran Page ${currentPage}`}
                  draggable={false}
                  className="w-full h-full object-contain block"
                  style={pageImgStyle}
                />
              ) : null}

              {isPageRendering && (
                activePageAsset?.url ? (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full bg-[#0F3D34]/90 text-white text-[11px] font-medium tabular-nums shadow-md flex items-center gap-2 pointer-events-none">
                    <span className="w-3 h-3 rounded-full border-[1.5px] border-amber-300 border-t-transparent animate-spin" />
                    <span>
                      {isBn ? `পৃষ্ঠা ${currentPage}...` : isAr ? `صفحة ${currentPage}...` : `Page ${currentPage}...`}
                    </span>
                  </div>
                ) : (
                  <div
                    className={`absolute inset-0 flex flex-col items-center justify-center gap-2.5 ${
                      isNight ? 'bg-[#171C19]' : 'bg-[#FAF2DE]'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full border-2 border-t-transparent animate-spin ${
                        isNight ? 'border-[#C99B3B]' : 'border-[#0F3D34]'
                      }`}
                    />
                    <span className={`text-xs tabular-nums ${isNight ? 'text-[#D6D0C2]' : 'text-[#4F5D57]'}`}>
                      {isBn ? `পৃষ্ঠা ${currentPage}...` : isAr ? `صفحة ${currentPage}...` : `Page ${currentPage}...`}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    );

    const bottomToolbar = (
      <div
        className={`px-3 sm:px-4 py-2.5 border-t space-y-2 ${
          isNight
            ? 'bg-[#141917] border-[#26302B] text-[#EAE5D8]'
            : 'bg-[#FAF3E3] border-[#E6DAC0] text-[#14241F]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goPrevPage}
            disabled={currentPage <= 1}
            className={`min-h-[42px] px-3.5 rounded-xl border disabled:opacity-35 text-xs sm:text-sm font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
              isNight
                ? 'bg-[#1D2421] border-[#2E3A35] text-[#EAE5D8]'
                : 'bg-[#FFFDF8] border-[#E6DAC0] text-[#14241F]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isBn ? 'পূর্ববর্তী' : isAr ? 'السابقة' : 'Prev'}</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              disabled={zoomScale <= 1}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg disabled:opacity-30 cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(1)}
              className="min-h-[38px] px-1.5 text-xs font-mono tabular-nums cursor-pointer"
              title="Reset zoom"
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
              disabled={zoomScale >= 2}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg disabled:opacity-30 cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={goNextPage}
            disabled={currentPage >= totalPages}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] disabled:opacity-35 text-white text-xs sm:text-sm font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{isBn ? 'পরবর্তী' : isAr ? 'التالية' : 'Next'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono tabular-nums opacity-65">1</span>
          <input
            type="range"
            min={1}
            max={totalPages}
            value={currentPage}
            onChange={(e) => openPage(parseInt(e.target.value, 10), true)}
            dir="ltr"
            aria-label="Mushaf page slider"
            className="flex-1 accent-[#0F3D34] cursor-pointer"
          />
          <span className="text-[11px] font-mono tabular-nums opacity-65">{totalPages}</span>
        </div>
      </div>
    );

    if (isFullscreen) {
      return (
        <div className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${readerSurfaceClass}`}>
          {toastMessage && (
            <div className="fixed top-14 right-4 z-[80] px-3.5 py-2 rounded-xl bg-[#0F3D34] text-white text-xs font-semibold shadow-lg">
              {toastMessage}
            </div>
          )}
          {showFullscreenControls && topToolbar}
          {pageViewport}
          {showFullscreenControls && bottomToolbar}
          {renderJumpDrawer()}
        </div>
      );
    }

    return (
      <div className="space-y-3 pb-10">
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 px-3.5 py-2 rounded-xl bg-[#0F3D34] text-white text-xs font-semibold shadow-lg">
            {toastMessage}
          </div>
        )}
        <div className={`rounded-2xl border overflow-hidden flex flex-col ${readerSurfaceClass}`}>
          {topToolbar}
          {pageViewport}
          {bottomToolbar}
        </div>
        {renderJumpDrawer()}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="space-y-0.5">
          <h2 className="text-lg sm:text-xl font-bold text-[#14241F]">Hafezi Quran</h2>
          <p className="text-xs sm:text-sm text-[#5B6862]">
            {isBn
              ? 'এমদাদিয়া ১৫ লাইন হাফেজী কুরআন · ৩০ পারা · ৬১৪ পৃষ্ঠা'
              : isAr
              ? 'المصحف الحافظي الإمدادي (١٥ سطراً) · ٣٠ جزءاً · ٦١٤ صفحة'
              : '15-Line Imdadia Mushaf · 30 Paras · 614 Pages'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onPointerDown={() => prewarmPageOnIntent(lastRead?.page || 2)}
            onClick={() => openPage(lastRead?.page || 2, true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {lastRead
                ? isBn
                  ? `পৃষ্ঠা ${lastRead.page} থেকে পড়ুন`
                  : isAr
                  ? `متابعة (ص ${lastRead.page})`
                  : `Continue · p. ${lastRead.page}`
                : isBn
                ? 'পড়া শুরু করুন'
                : isAr
                ? 'ابدأ القراءة'
                : 'Start Reading'}
            </span>
          </button>

          <button
            type="button"
            onPointerDown={() => prewarmPageOnIntent(612)}
            onClick={() => openPage(612, true)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F2E8D0] border border-[#E6DAC0] text-[#14241F] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {isBn ? 'দোয়ায়ে খতম' : isAr ? 'دعاء الختم' : 'Dua Khatam'}
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] shrink-0">
          {(['para', 'surah', 'bookmarks'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setIndexTab(tab)}
              className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                indexTab === tab ? 'bg-[#0F3D34] text-white' : 'text-[#4F5D57] hover:text-[#14241F]'
              }`}
            >
              {tab === 'para'
                ? isBn
                  ? '৩০ পারা'
                  : isAr
                  ? 'الأجزاء'
                  : '30 Paras'
                : tab === 'surah'
                ? isBn
                  ? '১১৪ সূরা'
                  : isAr
                  ? 'السور'
                  : '114 Surahs'
                : isBn
                ? `বুকমার্ক (${bookmarks.length})`
                : isAr
                ? `المحفوظ (${bookmarks.length})`
                : `Saved (${bookmarks.length})`}
            </button>
          ))}
        </div>

        {indexTab !== 'bookmarks' && (
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7872] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={indexSearch}
              onChange={(e) => setIndexSearch(e.target.value)}
              placeholder={
                indexTab === 'para'
                  ? isBn
                    ? 'পারা খুঁজুন...'
                    : isAr
                    ? 'ابحث عن الجزء...'
                    : 'Search Para...'
                  : isBn
                  ? 'সূরা বা পৃষ্ঠা খুঁজুন...'
                  : isAr
                  ? 'ابحث عن السورة...'
                  : 'Search Surah or page...'
              }
              className="w-full min-h-[42px] bg-[#FFFDF8] border border-[#E6DAC0] rounded-xl pl-9 pr-3 text-sm text-[#14241F] placeholder:text-[#7E8983] focus:outline-none focus:border-[#0F3D34]"
            />
          </div>
        )}

        <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1.5 shrink-0">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={pageJumpInput}
            onChange={(e) => setPageJumpInput(e.target.value)}
            placeholder={isBn ? `পৃষ্ঠা ১-${totalPages}` : `Page 1-${totalPages}`}
            className="w-28 min-h-[42px] px-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-sm text-[#14241F] tabular-nums focus:outline-none focus:border-[#0F3D34]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0F3D34] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            {isBn ? 'যান' : isAr ? 'فتح' : 'Go'}
          </button>
        </form>
      </div>

      {indexTab === 'para' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredIndexParas.map((p) => (
            <button
              key={p.para}
              type="button"
              onPointerDown={() => prewarmPageOnIntent(p.startPage)}
              onMouseEnter={() => prewarmPageOnIntent(p.startPage)}
              onClick={() => openPage(p.startPage, true)}
              className="min-h-[60px] px-4 py-3 rounded-xl bg-[#FAF3E3] hover:bg-[#F3E9D2] border border-[#E6DAC0] transition-colors text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0] flex items-center justify-center font-mono font-bold text-xs text-[#0F3D34] tabular-nums shrink-0">
                  {p.para}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#14241F] truncate">
                    {isBn ? p.nameBangla : isAr ? `الجزء ${p.para}` : p.nameEnglish}
                  </div>
                  <div className="text-xs text-[#5B6862] tabular-nums">
                    {isBn
                      ? `পৃষ্ঠা ${p.startPage}–${p.endPage}`
                      : isAr
                      ? `ص ${p.startPage}–${p.endPage}`
                      : `Pages ${p.startPage}–${p.endPage}`}
                  </div>
                </div>
              </div>
              <span className="font-quran text-lg font-bold text-[#0F3D34] shrink-0" dir="rtl">
                {p.nameArabic}
              </span>
            </button>
          ))}
        </div>
      )}

      {indexTab === 'surah' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredIndexSurahs.map((s) => (
            <button
              key={s.number}
              type="button"
              onPointerDown={() => prewarmPageOnIntent(s.startPage)}
              onMouseEnter={() => prewarmPageOnIntent(s.startPage)}
              onClick={() => openPage(s.startPage, true)}
              className="min-h-[60px] px-4 py-3 rounded-xl bg-[#FAF3E3] hover:bg-[#F3E9D2] border border-[#E6DAC0] transition-colors text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#FFFDF8] border border-[#E6DAC0] flex items-center justify-center font-mono font-bold text-xs text-[#0F3D34] tabular-nums shrink-0">
                  {s.number}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#14241F] truncate">
                    {isBn ? s.nameBangla : isAr ? s.nameArabic : s.englishName}
                  </div>
                  <div className="text-xs text-[#5B6862] tabular-nums">
                    {isBn
                      ? `পারা ${s.para} · পৃষ্ঠা ${s.startPage}`
                      : isAr
                      ? `الجزء ${s.para} · ص ${s.startPage}`
                      : `Para ${s.para} · Page ${s.startPage}`}
                  </div>
                </div>
              </div>
              <span className="font-quran text-lg font-bold text-[#0F3D34] shrink-0" dir="rtl">
                {s.nameArabic}
              </span>
            </button>
          ))}
        </div>
      )}

      {indexTab === 'bookmarks' && (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] text-center space-y-1.5">
              <Bookmark className="w-6 h-6 text-[#B47D1E] mx-auto" />
              <p className="text-sm font-semibold text-[#14241F]">
                {isBn ? 'কোনো পৃষ্ঠা বুকমার্ক করা নেই' : isAr ? 'لا توجد صفحات محفوظة' : 'No saved pages yet'}
              </p>
              <p className="text-xs text-[#5B6862]">
                {isBn
                  ? 'পড়ার সময় উপরের বুকমার্ক আইকনে ট্যাপ করে পৃষ্ঠা সংরক্ষণ করুন।'
                  : isAr
                  ? 'اضغط على أيقونة العلامة أثناء القراءة لحفظ الصفحة.'
                  : 'Tap the bookmark icon while reading to save your page.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {bookmarks.map((bm) => (
                <div
                  key={bm.page}
                  className="px-4 py-3 rounded-xl bg-[#FAF3E3] border border-[#E6DAC0] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => openPage(bm.page, true)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#14241F] tabular-nums">
                      {isBn
                        ? `পৃষ্ঠা ${bm.page} · পারা ${bm.para}`
                        : isAr
                        ? `ص ${bm.page} · الجزء ${bm.para}`
                        : `Page ${bm.page} · Para ${bm.para}`}
                    </div>
                    <div className="text-xs text-[#5B6862] truncate">
                      {isBn ? bm.surahNameBangla : isAr ? bm.surahNameArabic : bm.surahNameEnglish}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveBookmark(bm.page)}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#7A353D] hover:bg-[#FCECEE] cursor-pointer"
                    aria-label="Delete bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
