/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  updateProfile,
} from '@firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  deleteField,
  Timestamp,
} from '@firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isSameOriginAuthDomain,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import type { ExplanationLanguage } from '../types/grammar';
import type { AppRatingReview, AppRatingSummary } from '../types/rating';
import type { QuranBookmark, LastReadPosition } from '../utils/quranBookmarks';
import type { AnalysisHistoryItem } from '../utils/analysisHistory';
import { computeRatingSummary } from '../data/seedRatings';
import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export interface UserAccountProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  preferredLanguage: ExplanationLanguage;
  lastReadSurah?: number;
  lastReadAyah?: number;
  lastReadSurahName?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface StudyNote {
  id: string;
  userId: string;
  title: string;
  content: string;
  arabicRef?: string;
  category: 'Grammar' | 'Quran' | 'Hadith' | 'Reflection';
  createdAt: number;
  updatedAt: number;
}

export const OWNER_EMAIL = 'rafi786113@gmail.com';

export interface OwnerAccountEntry {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  authMethod: 'google' | 'phone' | 'cloud';
  preferredLanguage?: string;
  createdAt?: number;
  lastLoginAt?: number;
}

export interface OwnerAccountStats {
  totalAccounts: number;
  firestoreCount: number;
  serverCount: number;
  accounts: OwnerAccountEntry[];
  fetchedAt: number;
}

interface AuthContextValue {
  user: User | null;
  profile: UserAccountProfile | null;
  isOwnerAccount: boolean;
  ownerAccountStats: OwnerAccountStats | null;
  ownerStatsLoading: boolean;
  ownerStatsError: string | null;
  fetchOwnerAccountStats: () => Promise<OwnerAccountStats | null>;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  popupBlocked: boolean;
  isEmbeddedFrame: boolean;
  isOfflineApk: boolean;
  getStandaloneSignInUrl: (target?: 'account' | 'rate') => string;
  reconnectAndSignIn: (target?: 'account' | 'rate') => void;
  syncNotice: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutAccount: () => Promise<void>;
  updateDisplayName: (newName: string) => Promise<void>;
  myRating: AppRatingReview | null;
  ratingsSummary: AppRatingSummary | null;
  submitVerifiedRating: (input: {
    name: string;
    rating: number;
    comment: string;
    categoryTag?: string;
    location?: string;
  }) => Promise<AppRatingSummary>;
  refreshRatings: () => Promise<void>;
  cloudBookmarks: QuranBookmark[];
  cloudHistory: AnalysisHistoryItem[];
  cloudNotes: StudyNote[];
  syncBookmark: (bookmark: QuranBookmark) => Promise<void>;
  deleteCloudBookmark: (surahNumber: number, ayahNumber: number) => Promise<void>;
  syncLastRead: (pos: LastReadPosition) => Promise<void>;
  syncHistoryItem: (item: AnalysisHistoryItem) => Promise<void>;
  deleteCloudHistory: (entryId: string) => Promise<void>;
  createStudyNote: (note: {
    title: string;
    content: string;
    arabicRef?: string;
    category: 'Grammar' | 'Quran' | 'Hadith' | 'Reflection';
  }) => Promise<void>;
  updateStudyNote: (
    noteId: string,
    note: {
      title: string;
      content: string;
      arabicRef?: string;
      category: 'Grammar' | 'Quran' | 'Hadith' | 'Reflection';
    }
  ) => Promise<void>;
  deleteStudyNote: (noteId: string) => Promise<void>;
  syncPreferredLanguage: (lang: ExplanationLanguage) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function tsToMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof (ts as { toMillis?: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeHistoryId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `hist_${Date.now()}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserAccountProfile | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [popupBlocked, setPopupBlocked] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [ownerAccountStats, setOwnerAccountStats] = useState<OwnerAccountStats | null>(null);
  const [ownerStatsLoading, setOwnerStatsLoading] = useState<boolean>(false);
  const [ownerStatsError, setOwnerStatsError] = useState<string | null>(null);

  const isOwnerAccount = Boolean(
    user?.emailVerified && user.email?.trim().toLowerCase() === OWNER_EMAIL
  );

  const isOfflineApk =
    typeof window !== 'undefined' && window.location.hostname === 'appassets.androidplatform.net';

  const isApkWebView =
    typeof window !== 'undefined' &&
    Boolean((window as Window & { NoorCompass?: unknown }).NoorCompass);

  const isEmbeddedFrame = (() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.self !== window.top) return true;
    } catch {
      return true;
    }
    if (isApkWebView) return false;
    const ua = navigator.userAgent || '';
    return /FBAN|FBAV|Instagram|Line\/|MicroMessenger|Telegram|WhatsApp|Twitter|LinkedInApp|Snapchat|BytedanceWebview|musical_ly|;\s*wv\)/i.test(
      ua
    );
  })();

  const getStandaloneSignInUrl = useCallback((target: 'account' | 'rate' = 'account'): string => {
    const publicLiveUrl = `https://nurapp03.ai.studio/?signin=${target}`;
    if (typeof window === 'undefined') return publicLiveUrl;
    try {
      const host = window.location.hostname.toLowerCase();
      // For offline APK host, local host, or cookie-gated/404 preview proxies, route directly to public live domain
      if (
        host === 'appassets.androidplatform.net' ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.startsWith('ais-pre-') ||
        host.startsWith('ais-mob-')
      ) {
        return publicLiveUrl;
      }
      const authorizedHosts = new Set([
        'nurapp03.ai.studio',
        'nurapp-subtle-arabic-grammar-morphology-anal-obbe-571087977536.asia-southeast1.run.app',
        'ais-dev-ltwxoe5xf6mopbvj7bkrxd-814264605672.asia-northeast1.run.app',
        'friendly-century-t01dl.firebaseapp.com',
        'friendly-century-t01dl.web.app',
      ]);
      if (!authorizedHosts.has(host)) {
        return publicLiveUrl;
      }
      const url = new URL(window.location.href);
      url.searchParams.set('signin', target);
      return url.toString();
    } catch {
      return publicLiveUrl;
    }
  }, []);

  const reconnectAndSignIn = useCallback(
    (target: 'account' | 'rate' = 'account') => {
      const liveUrl = getStandaloneSignInUrl(target);
      if (typeof window !== 'undefined') {
        window.location.href = liveUrl;
      }
    },
    [getStandaloneSignInUrl]
  );

  const [firestoreRatings, setFirestoreRatings] = useState<AppRatingReview[]>([]);
  const [serverRatings, setServerRatings] = useState<AppRatingReview[]>(() => {
    try {
      const cachedRaw = localStorage.getItem('noor_cached_ratings_v1');
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [myRating, setMyRating] = useState<AppRatingReview | null>(null);
  const [ratingsSummary, setRatingsSummary] = useState<AppRatingSummary | null>(null);

  const [cloudBookmarks, setCloudBookmarks] = useState<QuranBookmark[]>([]);
  const [cloudHistory, setCloudHistory] = useState<AnalysisHistoryItem[]>([]);
  const [cloudNotes, setCloudNotes] = useState<StudyNote[]>([]);

  const backendSyncedUidRef = useRef<string | null>(null);
  const profileInitPromiseRef = useRef<Promise<void> | null>(null);
  const migratedBookmarksUidRef = useRef<string | null>(null);
  const migratedHistoryUidRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setPopupBlocked(false);
  }, []);

  // Recompute merged summary whenever Firestore ratings or server ratings update
  useEffect(() => {
    const map = new Map<string, AppRatingReview>();
    serverRatings.forEach((r) => {
      const key = r.userId ? `uid_${r.userId}` : r.id;
      map.set(key, r);
    });
    firestoreRatings.forEach((r) => {
      const key = r.userId ? `uid_${r.userId}` : r.id;
      map.set(key, r);
    });
    const merged = Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp);
    const next = computeRatingSummary(merged);
    setRatingsSummary((prev) => {
      if (
        prev &&
        prev.totalRatings === next.totalRatings &&
        prev.averageRating === next.averageRating &&
        prev.reviews.length === next.reviews.length &&
        prev.reviews[0]?.id === next.reviews[0]?.id &&
        prev.reviews[0]?.timestamp === next.reviews[0]?.timestamp
      ) {
        return prev;
      }
      return next;
    });
  }, [serverRatings, firestoreRatings]);

  const refreshRatings = useCallback(async () => {
    try {
      const res = await fetchWithTimeout('/api/ratings', {}, 6000);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.reviews)) {
          setServerRatings(data.reviews);
          try {
            localStorage.setItem('noor_cached_ratings_v1', JSON.stringify(data.reviews));
          } catch {
            // ignore storage limit
          }
        }
      }
    } catch {
      // Fallback to cached ratings when offline
      try {
        const cachedRaw = localStorage.getItem('noor_cached_ratings_v1');
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setServerRatings((prev) => (prev.length > 0 ? prev : parsed));
          }
        }
      } catch {
        // ignore
      }
    }
  }, []);

  // Handle same-origin redirect sign-in completion on standalone mobile/desktop browsers,
  // or clear stale redirect entries in embedded/cross-origin environments.
  useEffect(() => {
    let active = true;
    if (isSameOriginAuthDomain && !isEmbeddedFrame && !isOfflineApk) {
      getRedirectResult(auth)
        .then((cred) => {
          if (!active || !cred?.user) return;
          if (!cred.user.emailVerified) {
            setAuthError('Please use a verified Google / Gmail account to sign in.');
          } else {
            setAuthError(null);
            setPopupBlocked(false);
          }
        })
        .catch((err: any) => {
          if (!active) return;
          const code = String(err?.code || 'unknown');
          if (code !== 'auth/no-auth-event' && code !== 'auth/cancelled-popup-request') {
            setAuthError(`${err?.message || 'Could not complete Google sign-in.'} (${code})`);
          }
        });
      return () => {
        active = false;
      };
    }

    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
          const key = window.sessionStorage.key(i);
          if (key && key.startsWith('firebase:redirectUser')) {
            window.sessionStorage.removeItem(key);
          }
        }
      }
    } catch {
      // ignore storage access errors in sandboxed iframes
    }
    return () => {
      active = false;
    };
  }, [isEmbeddedFrame, isOfflineApk]);

  // Deferred server ratings fetch + public Firestore ratings live listener (avoids startup splash contention)
  useEffect(() => {
    let disposed = false;
    let unsubRatings: (() => void) | null = null;

    const timerId = window.setTimeout(() => {
      if (disposed) return;
      void refreshRatings();

      const ratingsRef = collection(db, 'ratings');
      unsubRatings = onSnapshot(
        ratingsRef,
        (snapshot) => {
          const items: AppRatingReview[] = [];
          snapshot.forEach((docSnap) => {
            const d = docSnap.data();
            items.push({
              id: docSnap.id,
              userId: typeof d.userId === 'string' ? d.userId : docSnap.id,
              name: String(d.name || 'User'),
              rating: Number(d.rating || 5),
              comment: String(d.comment || ''),
              categoryTag: String(d.categoryTag || 'Overall App'),
              location: String(d.location || 'Bangladesh'),
              timestamp: tsToMillis(d.createdAt),
            });
          });
          setFirestoreRatings(items);
        },
        (error) => {
          console.warn('Ratings snapshot notice:', error.message);
        }
      );
    }, 3500);

    return () => {
      disposed = true;
      window.clearTimeout(timerId);
      unsubRatings?.();
    };
  }, [refreshRatings]);

  const ensureUserProfileInitialized = useCallback(async (firebaseUser: User): Promise<boolean> => {
    const uid = firebaseUser.uid;
    const displayName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Noor User').slice(0, 80);
    const photoURL = (firebaseUser.photoURL || '').slice(0, 500);
    const email = (firebaseUser.email || '').toLowerCase().slice(0, 160);

    const profileRef = doc(db, 'users', uid);
    const existingSnap = await getDoc(profileRef);
    let isFirstRegistration = false;

    if (!existingSnap.exists()) {
      const savedLang = (localStorage.getItem('noor_preferred_lang') as ExplanationLanguage) || 'en';
      const safeLang: ExplanationLanguage = ['en', 'bn', 'ar'].includes(savedLang) ? savedLang : 'en';
      const payload: Record<string, unknown> = {
        uid,
        displayName,
        preferredLanguage: safeLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(profileRef, payload);

      const notifiedKey = `noor_reg_notified_${uid}`;
      const alreadyNotifiedLocally = Boolean(localStorage.getItem(notifiedKey));
      const createdAtMs = firebaseUser.metadata?.creationTime
        ? Date.parse(firebaseUser.metadata.creationTime)
        : 0;
      const recentlyCreated = !createdAtMs || Date.now() - createdAtMs < 180_000;
      if (!alreadyNotifiedLocally && recentlyCreated) {
        isFirstRegistration = true;
        try {
          localStorage.setItem(notifiedKey, '1');
        } catch {
          // ignore
        }
      }
    } else {
      const existingData = existingSnap.data();
      const updates: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      // Preserve custom user-edited displayName if already set, otherwise populate from Google
      if (!existingData?.displayName && displayName) {
        updates.displayName = displayName;
      }
      if (photoURL && existingData?.photoURL !== photoURL) {
        updates.photoURL = photoURL;
      }
      if (Object.keys(updates).length > 1) {
        await updateDoc(profileRef, updates);
      }
      try {
        localStorage.setItem(`noor_reg_notified_${uid}`, '1');
      } catch {
        // ignore
      }
    }

    const privateRef = doc(db, 'users', uid, 'private', 'info');
    const privateSnap = await getDoc(privateRef);
    if (!privateSnap.exists() && email) {
      await setDoc(privateRef, {
        uid,
        email,
        emailVerified: Boolean(firebaseUser.emailVerified),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return isFirstRegistration;
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      const verifiedUser = firebaseUser && firebaseUser.emailVerified ? firebaseUser : null;
      setUser(verifiedUser);
      setAuthReady(true);

      if (!verifiedUser) {
        if (firebaseUser && !firebaseUser.emailVerified) {
          setAuthError('Please verify your email address with Google before syncing cloud account data.');
        }
        setProfile(null);
        setMyRating(null);
        setCloudBookmarks([]);
        setCloudHistory([]);
        setCloudNotes([]);
        setSyncNotice(null);
        setOwnerAccountStats(null);
        setOwnerStatsError(null);
        backendSyncedUidRef.current = null;
        profileInitPromiseRef.current = null;
        migratedBookmarksUidRef.current = null;
        migratedHistoryUidRef.current = null;
        return;
      }

      setAuthError(null);
      setPopupBlocked(false);

      const uid = verifiedUser.uid;
      const displayName = (verifiedUser.displayName || verifiedUser.email?.split('@')[0] || 'Noor User').slice(0, 80);
      const photoURL = (verifiedUser.photoURL || '').slice(0, 500);

      let isFirstRegistration = false;
      const initTask = ensureUserProfileInitialized(verifiedUser)
        .then((firstReg) => {
          isFirstRegistration = firstReg;
        })
        .catch((err) => {
          console.warn('Profile initialization notice:', err?.message || err);
          setSyncNotice('Cloud profile will retry when online.');
        });
      profileInitPromiseRef.current = initTask;
      await initTask;

      // Sync once per login session with Express server (welcome/admin alert ONLY on initial account creation)
      if (backendSyncedUidRef.current !== uid) {
        backendSyncedUidRef.current = uid;
        try {
          const idToken = await verifiedUser.getIdToken();
          await fetchWithTimeout(
            '/api/auth/google',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({
                name: displayName,
                avatar: photoURL || undefined,
                isFirstRegistration,
              }),
            },
            7000
          );

          const statusRes = await fetchWithTimeout(
            '/api/ratings/my-status',
            {
              headers: { Authorization: `Bearer ${idToken}` },
            },
            5000
          );
          if (statusRes.ok) {
            const statusJson = await statusRes.json();
            if (statusJson?.hasRated && statusJson.review) {
              setMyRating((prev) => prev || statusJson.review);
            }
          }
        } catch {
          // Non-fatal if offline; Firebase listeners still work offline & resync when connected
        }
      }
    });

    return () => unsub();
  }, [ensureUserProfileInitialized]);

  const syncBookmark = useCallback(async (bookmark: QuranBookmark) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    const uid = currentUser.uid;
    const docId = `s${bookmark.surahNumber}_a${bookmark.ayahNumber}`;
    const path = `users/${uid}/bookmarks/${docId}`;
    const docRef = doc(db, 'users', uid, 'bookmarks', docId);
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) return;
      await setDoc(docRef, {
        userId: uid,
        surahNumber: bookmark.surahNumber,
        ayahNumber: bookmark.ayahNumber,
        surahNameArabic: (bookmark.surahNameArabic || '').slice(0, 120),
        surahNameBangla: (bookmark.surahNameBangla || '').slice(0, 120),
        surahNameEnglish: (bookmark.surahNameEnglish || '').slice(0, 120),
        ayahSnippet: (bookmark.ayahSnippet || '').slice(0, 500),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, []);

  const syncHistoryItem = useCallback(async (item: AnalysisHistoryItem) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    const uid = currentUser.uid;
    const entryId = sanitizeHistoryId(item.id);
    const path = `users/${uid}/history/${entryId}`;
    const docRef = doc(db, 'users', uid, 'history', entryId);
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) return;
      const payload: Record<string, unknown> = {
        userId: uid,
        inputText: (item.inputText || '').slice(0, 2000),
        diacritizedText: (item.diacritizedText || item.inputText || '').slice(0, 2000),
        sentenceType: (item.sentenceType || 'مفردة / جملة').slice(0, 160),
        wordCount: Math.min(500, Math.max(1, Math.round(item.wordCount || 1))),
        isQuranic: Boolean(item.isQuranic),
        summary: (item.summary || '').slice(0, 1000),
        result: stripUndefinedDeep(item.result || {}),
        createdAt: serverTimestamp(),
      };
      if (item.quranSurah) payload.quranSurah = String(item.quranSurah).slice(0, 120);
      if (item.quranAyah !== undefined && item.quranAyah !== null) {
        payload.quranAyah = String(item.quranAyah).slice(0, 32);
      }
      await setDoc(docRef, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }, []);

  // Attach protected Firestore listeners ONLY when authenticated
  // Queries use single-field `where('userId', '==', uid)` + client-side sorting so NO manual composite index is needed!
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const uid = user.uid;

    // 1. User Profile listener
    const profileRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const loadedProfile: UserAccountProfile = {
            uid,
            displayName: String(d.displayName || user.displayName || 'Noor User'),
            photoURL: typeof d.photoURL === 'string' ? d.photoURL : user.photoURL || undefined,
            preferredLanguage: (d.preferredLanguage as ExplanationLanguage) || 'en',
            lastReadSurah: typeof d.lastReadSurah === 'number' ? d.lastReadSurah : undefined,
            lastReadAyah: typeof d.lastReadAyah === 'number' ? d.lastReadAyah : undefined,
            lastReadSurahName: typeof d.lastReadSurahName === 'string' ? d.lastReadSurahName : undefined,
            createdAt: tsToMillis(d.createdAt),
            updatedAt: tsToMillis(d.updatedAt),
          };
          setProfile(loadedProfile);
          setSyncNotice(null);

          // Restore last-read position to local cache if cloud is newer
          if (loadedProfile.lastReadSurah && loadedProfile.lastReadAyah) {
            try {
              const localLastRaw = localStorage.getItem('noor_quran_last_read_v1');
              const localLast = localLastRaw ? JSON.parse(localLastRaw) : null;
              const cloudTs = loadedProfile.updatedAt || 0;
              if (!localLast || cloudTs > (localLast.timestamp || 0)) {
                localStorage.setItem(
                  'noor_quran_last_read_v1',
                  JSON.stringify({
                    surahNumber: loadedProfile.lastReadSurah,
                    ayahNumber: loadedProfile.lastReadAyah,
                    surahNameArabic: loadedProfile.lastReadSurahName || '',
                    surahNameBangla: loadedProfile.lastReadSurahName || '',
                    surahNameEnglish: loadedProfile.lastReadSurahName || '',
                    timestamp: cloudTs,
                  })
                );
              }
            } catch {
              // ignore
            }
          }
        }
      },
      (err) => {
        console.warn('Profile sync notice:', err.message);
        setSyncNotice('Could not refresh cloud profile right now.');
      }
    );

    // 2. Own App Rating listener (/ratings/{uid})
    const myRatingRef = doc(db, 'ratings', uid);
    const unsubMyRating = onSnapshot(
      myRatingRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setMyRating({
            id: snap.id,
            userId: uid,
            name: String(d.name || 'User'),
            rating: Number(d.rating || 5),
            comment: String(d.comment || ''),
            categoryTag: String(d.categoryTag || 'Overall App'),
            location: String(d.location || 'Bangladesh'),
            timestamp: tsToMillis(d.createdAt),
          });
        } else {
          setMyRating(null);
        }
      },
      (err) => {
        console.warn('My rating listener notice:', err.message);
      }
    );

    // 3. Quran Bookmarks listener (no composite index required)
    const bookmarksQuery = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('userId', '==', uid),
      limit(100)
    );
    const unsubBookmarks = onSnapshot(
      bookmarksQuery,
      (snapshot) => {
        const items: QuranBookmark[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            surahNumber: Number(d.surahNumber),
            ayahNumber: Number(d.ayahNumber),
            surahNameArabic: String(d.surahNameArabic || ''),
            surahNameBangla: String(d.surahNameBangla || ''),
            surahNameEnglish: String(d.surahNameEnglish || ''),
            ayahSnippet: String(d.ayahSnippet || ''),
            timestamp: tsToMillis(d.createdAt),
          });
        });
        items.sort((a, b) => b.timestamp - a.timestamp);
        setCloudBookmarks(items);

        // Migrate local-only bookmarks up once per sign-in, then treat cloud as authoritative
        try {
          const mergedMap = new Map<string, QuranBookmark>();
          items.forEach((b) => mergedMap.set(`${b.surahNumber}_${b.ayahNumber}`, b));

          if (migratedBookmarksUidRef.current !== uid) {
            const raw = localStorage.getItem('noor_quran_bookmarks_v1');
            const localList: QuranBookmark[] = raw ? JSON.parse(raw) : [];
            const toMigrate: QuranBookmark[] = [];
            if (Array.isArray(localList)) {
              localList.forEach((b) => {
                if (!b || !b.surahNumber || !b.ayahNumber) return;
                const k = `${b.surahNumber}_${b.ayahNumber}`;
                if (!mergedMap.has(k)) {
                  mergedMap.set(k, b);
                  toMigrate.push(b);
                }
              });
            }
            migratedBookmarksUidRef.current = uid;
            if (toMigrate.length > 0) {
              toMigrate.slice(0, 20).forEach((b) => {
                syncBookmark(b).catch(() => {});
              });
            }
          }

          const merged = Array.from(mergedMap.values()).sort((a, b) => b.timestamp - a.timestamp);
          localStorage.setItem('noor_quran_bookmarks_v1', JSON.stringify(merged));
          window.dispatchEvent(new Event('noor_bookmarks_updated'));
        } catch {
          // ignore
        }
      },
      (err) => {
        console.warn('Bookmarks sync notice:', err.message);
      }
    );

    // 4. Analysis History listener (no composite index required)
    const historyQuery = query(
      collection(db, 'users', uid, 'history'),
      where('userId', '==', uid),
      limit(60)
    );
    const unsubHistory = onSnapshot(
      historyQuery,
      (snapshot) => {
        const items: AnalysisHistoryItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            id: docSnap.id,
            timestamp: tsToMillis(d.createdAt),
            inputText: String(d.inputText || ''),
            diacritizedText: String(d.diacritizedText || d.inputText || ''),
            sentenceType: String(d.sentenceType || 'مفردة / جملة'),
            wordCount: Number(d.wordCount || 1),
            isQuranic: Boolean(d.isQuranic),
            quranSurah: typeof d.quranSurah === 'string' ? d.quranSurah : undefined,
            quranAyah: typeof d.quranAyah === 'string' ? d.quranAyah : undefined,
            summary: String(d.summary || ''),
            result: d.result,
          });
        });
        items.sort((a, b) => b.timestamp - a.timestamp);
        setCloudHistory(items);

        try {
          const mergedMap = new Map<string, AnalysisHistoryItem>();
          items.forEach((item) => mergedMap.set(item.inputText.trim(), item));

          if (migratedHistoryUidRef.current !== uid) {
            const raw = localStorage.getItem('noor_analysis_history');
            const localHist: AnalysisHistoryItem[] = raw ? JSON.parse(raw) : [];
            const toMigrate: AnalysisHistoryItem[] = [];
            if (Array.isArray(localHist)) {
              localHist.forEach((item) => {
                const k = (item?.inputText || '').trim();
                if (k && !mergedMap.has(k)) {
                  mergedMap.set(k, item);
                  toMigrate.push(item);
                }
              });
            }
            migratedHistoryUidRef.current = uid;
            if (toMigrate.length > 0) {
              toMigrate.slice(0, 15).forEach((item) => {
                syncHistoryItem(item).catch(() => {});
              });
            }
          }

          const merged = Array.from(mergedMap.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 60);
          localStorage.setItem('noor_analysis_history', JSON.stringify(merged));
          window.dispatchEvent(new Event('noor_history_updated'));
        } catch {
          // ignore
        }
      },
      (err) => {
        console.warn('History sync notice:', err.message);
      }
    );

    // 5. Personal Study Notes listener (no composite index required)
    const notesQuery = query(
      collection(db, 'users', uid, 'notes'),
      where('userId', '==', uid),
      limit(100)
    );
    const unsubNotes = onSnapshot(
      notesQuery,
      (snapshot) => {
        const items: StudyNote[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            id: docSnap.id,
            userId: uid,
            title: String(d.title || ''),
            content: String(d.content || ''),
            arabicRef: typeof d.arabicRef === 'string' ? d.arabicRef : undefined,
            category: (d.category as StudyNote['category']) || 'Reflection',
            createdAt: tsToMillis(d.createdAt),
            updatedAt: tsToMillis(d.updatedAt),
          });
        });
        items.sort((a, b) => b.updatedAt - a.updatedAt);
        setCloudNotes(items);
      },
      (err) => {
        console.warn('Notes sync notice:', err.message);
      }
    );

    return () => {
      unsubProfile();
      unsubMyRating();
      unsubBookmarks();
      unsubHistory();
      unsubNotes();
    };
  }, [authReady, user, syncBookmark, syncHistoryItem]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setPopupBlocked(false);

    if (isOfflineApk) {
      setPopupBlocked(true);
      setAuthError(
        'App is currently in offline mode. Connect to the live server below to sign in securely with Google / Gmail.'
      );
      return null;
    }

    setAuthLoading(true);
    try {
      let cred;
      try {
        cred = await signInWithPopup(auth, googleProvider);
      } catch (firstErr: any) {
        const firstCode = String(firstErr?.code || 'unknown');
        const appearsOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
        if (firstCode === 'auth/network-request-failed' && appearsOnline) {
          // Firebase Auth clears failed gapi/iframe loaders on rejection; a single warm retry
          // resolves transient mobile handshake timeouts cleanly.
          await new Promise((r) => window.setTimeout(r, 400));
          cred = await signInWithPopup(auth, googleProvider);
        } else {
          throw firstErr;
        }
      }
      if (cred.user && !cred.user.emailVerified) {
        setAuthError('Please use a verified Google / Gmail account to sign in.');
        return null;
      }
      return cred.user;
    } catch (err: any) {
      const code = String(err?.code || 'unknown');
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported' ||
        code === 'auth/internal-error'
      ) {
        // On standalone mobile/desktop browsers with our same-origin /__/auth proxy,
        // signInWithRedirect runs first-party with zero third-party storage partitioning.
        if (
          isSameOriginAuthDomain &&
          !isEmbeddedFrame &&
          !isOfflineApk &&
          !isApkWebView &&
          (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')
        ) {
          try {
            await signInWithRedirect(auth, googleProvider);
            return null;
          } catch {
            // fall through to browser recovery UI below
          }
        }
        setPopupBlocked(true);
        if (isEmbeddedFrame) {
          setAuthError(
            `This embedded preview blocked the Google sign-in pop-up (${code}). Use "Open Full Page & Sign In" or copy the link below to open Noor directly in Chrome.`
          );
        } else if (isApkWebView) {
          setAuthError(
            `In-app Google sign-in was interrupted (${code}). Please tap "Open in Browser" below to complete sign-in in Chrome.`
          );
        } else {
          setAuthError(
            `Your browser blocked the Google sign-in pop-up (${code}). Please allow pop-ups for this site or open the link below in a browser tab.`
          );
        }
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setPopupBlocked(true);
        if (isEmbeddedFrame) {
          setAuthError(
            `Google sign-in could not complete inside the embedded preview (${code}). Tap "Open Full Page & Sign In" below to finish signing in.`
          );
        } else if (isApkWebView) {
          setAuthError(
            `Google sign-in window closed before completing (${code}). Please try again or tap "Open in Browser" below.`
          );
        } else {
          setAuthError(
            `Google sign-in window closed before completing (${code}). Please try again.`
          );
        }
      } else if (code === 'auth/network-request-failed') {
        setPopupBlocked(true);
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          setAuthError(
            `Your device appears offline (${code}). Please check your internet connection and tap Continue with Google again.`
          );
        } else {
          setAuthError(
            `Connection to Google Sign-In timed out (${code}). Please tap Continue with Google again, or use "Open in Browser" below.`
          );
        }
      } else if (code === 'auth/unauthorized-domain') {
        setPopupBlocked(true);
        setAuthError(
          `This domain (${window.location.hostname}) is not authorized for Google Sign-In (${code}). Open Noor using the live link below to sign in.`
        );
      } else {
        if (isEmbeddedFrame || isApkWebView) {
          setPopupBlocked(true);
        }
        setAuthError(
          `${err?.message || 'Could not sign in with Google.'} (${code})`
        );
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [isApkWebView, isEmbeddedFrame, isOfflineApk]);

  const signOutAccount = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setProfile(null);
      setMyRating(null);
      setCloudNotes([]);
      setCloudBookmarks([]);
      setCloudHistory([]);
      setSyncNotice(null);
      setOwnerAccountStats(null);
      setOwnerStatsError(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const updateDisplayName = useCallback(
    async (newName: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        throw new Error('Please sign in first.');
      }
      const cleanName = newName.trim().slice(0, 80);
      if (!cleanName) {
        throw new Error('Display name cannot be empty.');
      }
      if (profileInitPromiseRef.current) {
        await profileInitPromiseRef.current;
      } else {
        await ensureUserProfileInitialized(currentUser);
      }

      const uid = currentUser.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: cleanName,
          updatedAt: serverTimestamp(),
        });
        await updateProfile(currentUser, { displayName: cleanName }).catch(() => {});
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [ensureUserProfileInitialized]
  );

  const submitVerifiedRating = useCallback(
    async (input: {
      name: string;
      rating: number;
      comment: string;
      categoryTag?: string;
      location?: string;
    }): Promise<AppRatingSummary> => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        throw new Error('Please sign in with your Google/Gmail account to submit a rating.');
      }
      if (myRating) {
        throw new Error('You have already rated Noor. Each account can submit only one rating.');
      }

      const uid = currentUser.uid;
      const cleanName = input.name.trim().slice(0, 80);
      if (!cleanName) {
        throw new Error('Your name is required.');
      }
      const cleanRating = Math.min(5, Math.max(1, Math.round(input.rating)));
      const cleanComment = (input.comment || '').trim().slice(0, 1000);
      const cleanTag = (input.categoryTag || 'Overall App').trim().slice(0, 60) || 'Overall App';
      const cleanLocation = (input.location || 'Bangladesh').trim().slice(0, 100) || 'Bangladesh';

      // Pre-check persistent Firestore record first (survives server restarts)
      try {
        const existingSnap = await getDoc(doc(db, 'ratings', uid));
        if (existingSnap.exists()) {
          const d = existingSnap.data();
          setMyRating({
            id: uid,
            userId: uid,
            name: String(d.name || cleanName),
            rating: Number(d.rating || cleanRating),
            comment: String(d.comment || ''),
            categoryTag: String(d.categoryTag || cleanTag),
            location: String(d.location || cleanLocation),
            timestamp: tsToMillis(d.createdAt),
          });
          throw new Error('You have already submitted a rating with this account. Multi-time rating is not allowed.');
        }
      } catch (err: any) {
        if (err?.message?.includes('Multi-time rating')) throw err;
      }

      // Check Express server for same-Gmail enforcement + email notification
      const idToken = await currentUser.getIdToken();
      const serverRes = await fetchWithTimeout(
        '/api/ratings',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            name: cleanName,
            rating: cleanRating,
            comment: cleanComment,
            categoryTag: cleanTag,
            location: cleanLocation,
          }),
        },
        8000
      );

      const serverJson = await serverRes.json().catch(() => null);
      if (serverRes.status === 409) {
        if (serverJson?.existingReview) {
          const existing = serverJson.existingReview as AppRatingReview;
          setMyRating(existing);
          if (existing.userId === uid) {
            try {
              const existingFsSnap = await getDoc(doc(db, 'ratings', uid));
              if (!existingFsSnap.exists()) {
                await setDoc(doc(db, 'ratings', uid), {
                  userId: uid,
                  name: String(existing.name || cleanName).slice(0, 80),
                  rating: Math.min(5, Math.max(1, Math.round(existing.rating || cleanRating))),
                  comment: String(existing.comment || '').slice(0, 1000),
                  categoryTag: String(existing.categoryTag || 'Overall App').slice(0, 60),
                  location: String(existing.location || 'Bangladesh').slice(0, 100),
                  createdAt: serverTimestamp(),
                });
              }
            } catch {
              // ignore non-fatal backfill error
            }
          }
        }
        throw new Error('You have already submitted a rating with this account. Multi-time rating is not allowed.');
      }
      if (!serverRes.ok) {
        throw new Error(serverJson?.error || 'Could not record rating on server.');
      }

      // Persist immutable single-user rating document to Firestore (/ratings/{uid})
      const ratingPath = `ratings/${uid}`;
      try {
        await setDoc(doc(db, 'ratings', uid), {
          userId: uid,
          name: cleanName,
          rating: cleanRating,
          comment: cleanComment,
          categoryTag: cleanTag,
          location: cleanLocation,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, ratingPath);
      }

      const newReview: AppRatingReview = {
        id: uid,
        userId: uid,
        name: cleanName,
        rating: cleanRating,
        comment: cleanComment,
        categoryTag: cleanTag,
        location: cleanLocation,
        timestamp: Date.now(),
      };
      setMyRating(newReview);

      if (serverJson && Array.isArray(serverJson.reviews)) {
        setServerRatings(serverJson.reviews);
        return serverJson as AppRatingSummary;
      }

      await refreshRatings();
      return ratingsSummary || computeRatingSummary([newReview]);
    },
    [myRating, ratingsSummary, refreshRatings]
  );

  const deleteCloudBookmark = useCallback(async (surahNumber: number, ayahNumber: number) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    const uid = currentUser.uid;
    const docId = `s${surahNumber}_a${ayahNumber}`;
    const path = `users/${uid}/bookmarks/${docId}`;
    try {
      const raw = localStorage.getItem('noor_quran_bookmarks_v1');
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const updated = list.filter(
            (b: QuranBookmark) => !(b.surahNumber === surahNumber && b.ayahNumber === ayahNumber)
          );
          localStorage.setItem('noor_quran_bookmarks_v1', JSON.stringify(updated));
          window.dispatchEvent(new Event('noor_bookmarks_updated'));
        }
      }
    } catch {
      // ignore local cleanup errors
    }
    try {
      await deleteDoc(doc(db, 'users', uid, 'bookmarks', docId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const syncLastRead = useCallback(
    async (pos: LastReadPosition) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) return;
      if (profileInitPromiseRef.current) {
        await profileInitPromiseRef.current;
      }
      const uid = currentUser.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          lastReadSurah: pos.surahNumber,
          lastReadAyah: pos.ayahNumber,
          lastReadSurahName: (pos.surahNameEnglish || pos.surahNameArabic || '').slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Could not sync last read position:', err, path);
      }
    },
    []
  );

  const deleteCloudHistory = useCallback(async (entryId: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    const uid = currentUser.uid;
    const safeId = sanitizeHistoryId(entryId);
    const path = `users/${uid}/history/${safeId}`;
    try {
      const raw = localStorage.getItem('noor_analysis_history');
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          const updated = list.filter(
            (item: AnalysisHistoryItem) => item.id !== entryId && sanitizeHistoryId(item.id) !== safeId
          );
          localStorage.setItem('noor_analysis_history', JSON.stringify(updated));
          window.dispatchEvent(new Event('noor_history_updated'));
        }
      }
    } catch {
      // ignore local cleanup errors
    }
    try {
      await deleteDoc(doc(db, 'users', uid, 'history', safeId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const createStudyNote = useCallback(
    async (note: {
      title: string;
      content: string;
      arabicRef?: string;
      category: 'Grammar' | 'Quran' | 'Hadith' | 'Reflection';
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        throw new Error('Please sign in first.');
      }
      const uid = currentUser.uid;
      const noteId = `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const path = `users/${uid}/notes/${noteId}`;
      try {
        const payload: Record<string, unknown> = {
          userId: uid,
          title: note.title.trim().slice(0, 120),
          content: note.content.trim().slice(0, 4000),
          category: note.category,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (note.arabicRef && note.arabicRef.trim()) {
          payload.arabicRef = note.arabicRef.trim().slice(0, 500);
        }
        await setDoc(doc(db, 'users', uid, 'notes', noteId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    []
  );

  const updateStudyNote = useCallback(
    async (
      noteId: string,
      note: {
        title: string;
        content: string;
        arabicRef?: string;
        category: 'Grammar' | 'Quran' | 'Hadith' | 'Reflection';
      }
    ) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        throw new Error('Please sign in first.');
      }
      const uid = currentUser.uid;
      const path = `users/${uid}/notes/${noteId}`;
      try {
        const updates: Record<string, unknown> = {
          title: note.title.trim().slice(0, 120),
          content: note.content.trim().slice(0, 4000),
          category: note.category,
          updatedAt: serverTimestamp(),
        };
        if (note.arabicRef && note.arabicRef.trim()) {
          updates.arabicRef = note.arabicRef.trim().slice(0, 500);
        } else {
          updates.arabicRef = deleteField();
        }
        await updateDoc(doc(db, 'users', uid, 'notes', noteId), updates);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    []
  );

  const deleteStudyNote = useCallback(async (noteId: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    const uid = currentUser.uid;
    const path = `users/${uid}/notes/${noteId}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const syncPreferredLanguage = useCallback(async (lang: ExplanationLanguage) => {
    try {
      localStorage.setItem('noor_preferred_lang', lang);
    } catch {
      // ignore
    }
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) return;
    if (profileInitPromiseRef.current) {
      await profileInitPromiseRef.current;
    }
    const uid = currentUser.uid;
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        preferredLanguage: lang,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not sync language preference:', err, path);
    }
  }, []);

  // Automatically forward local bookmark, last-read, and history events to Firestore when authenticated
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const onBookmarkAdded = (e: Event) => {
      const detail = (e as CustomEvent<QuranBookmark>).detail;
      if (detail) {
        syncBookmark(detail).catch(() => {});
      }
    };
    const onBookmarkRemoved = (e: Event) => {
      const detail = (e as CustomEvent<{ surahNumber: number; ayahNumber: number }>).detail;
      if (detail) {
        deleteCloudBookmark(detail.surahNumber, detail.ayahNumber).catch(() => {});
      }
    };
    const onLastReadUpdated = (e: Event) => {
      const detail = (e as CustomEvent<LastReadPosition>).detail;
      if (detail) {
        syncLastRead(detail).catch(() => {});
      }
    };
    const onHistoryAdded = (e: Event) => {
      const detail = (e as CustomEvent<AnalysisHistoryItem>).detail;
      if (detail) {
        syncHistoryItem(detail).catch(() => {});
      }
    };
    const onHistoryDeleted = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      if (detail?.id) {
        deleteCloudHistory(detail.id).catch(() => {});
      }
    };

    window.addEventListener('noor_bookmark_added', onBookmarkAdded);
    window.addEventListener('noor_bookmark_removed', onBookmarkRemoved);
    window.addEventListener('noor_last_read_updated', onLastReadUpdated);
    window.addEventListener('noor_history_added', onHistoryAdded);
    window.addEventListener('noor_history_deleted', onHistoryDeleted);

    return () => {
      window.removeEventListener('noor_bookmark_added', onBookmarkAdded);
      window.removeEventListener('noor_bookmark_removed', onBookmarkRemoved);
      window.removeEventListener('noor_last_read_updated', onLastReadUpdated);
      window.removeEventListener('noor_history_added', onHistoryAdded);
      window.removeEventListener('noor_history_deleted', onHistoryDeleted);
    };
  }, [
    authReady,
    user,
    syncBookmark,
    deleteCloudBookmark,
    syncLastRead,
    syncHistoryItem,
    deleteCloudHistory,
  ]);

  const fetchOwnerAccountStats = useCallback(async (): Promise<OwnerAccountStats | null> => {
    const currentUser = auth.currentUser;
    if (
      !currentUser ||
      !currentUser.emailVerified ||
      currentUser.email?.trim().toLowerCase() !== OWNER_EMAIL
    ) {
      return null;
    }

    setOwnerStatsLoading(true);
    setOwnerStatsError(null);

    try {
      const idToken = await currentUser.getIdToken();

      const [fsCountResult, fsDocsResult, serverResult] = await Promise.allSettled([
        getCountFromServer(collection(db, 'users')),
        getDocs(query(collection(db, 'users'), limit(100))),
        fetchWithTimeout(
          '/api/admin/account-stats',
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          },
          7000
        ),
      ]);

      let firestoreCount = 0;
      let fsLoadedCount = 0;
      let anySuccess = false;
      const mergedMap = new Map<string, OwnerAccountEntry>();

      if (fsCountResult.status === 'fulfilled') {
        firestoreCount = fsCountResult.value.data().count;
        anySuccess = true;
      }

      if (fsDocsResult.status === 'fulfilled') {
        anySuccess = true;
        fsLoadedCount = fsDocsResult.value.size;
        if (firestoreCount < fsLoadedCount) {
          firestoreCount = fsLoadedCount;
        }
        fsDocsResult.value.forEach((docSnap) => {
          const d = docSnap.data();
          const uid = typeof d.uid === 'string' && d.uid ? d.uid : docSnap.id;
          mergedMap.set(uid, {
            uid,
            displayName: String(d.displayName || 'Noor User'),
            authMethod: 'cloud',
            preferredLanguage: typeof d.preferredLanguage === 'string' ? d.preferredLanguage : undefined,
            createdAt: tsToMillis(d.createdAt),
            lastLoginAt: tsToMillis(d.updatedAt),
          });
        });
      }

      let serverCount = 0;
      if (serverResult.status === 'fulfilled' && serverResult.value.ok) {
        const srvJson = await serverResult.value.json().catch(() => null);
        if (srvJson && typeof srvJson.totalAccounts === 'number') {
          anySuccess = true;
          serverCount = srvJson.totalAccounts;
          if (Array.isArray(srvJson.accounts)) {
            for (const acc of srvJson.accounts) {
              const uid = String(acc.uid || acc.id || '');
              if (!uid) continue;
              const existing = mergedMap.get(uid);
              const method: OwnerAccountEntry['authMethod'] =
                acc.authMethod === 'phone' ? 'phone' : 'google';
              mergedMap.set(uid, {
                uid,
                displayName: existing?.displayName || String(acc.displayName || 'Noor User'),
                email: typeof acc.email === 'string' ? acc.email : existing?.email,
                phone: typeof acc.phone === 'string' ? acc.phone : existing?.phone,
                authMethod: method,
                preferredLanguage: existing?.preferredLanguage,
                createdAt:
                  typeof acc.createdAt === 'number' && acc.createdAt > 0
                    ? acc.createdAt
                    : existing?.createdAt,
                lastLoginAt:
                  typeof acc.lastLoginAt === 'number' && acc.lastLoginAt > 0
                    ? acc.lastLoginAt
                    : existing?.lastLoginAt,
              });
            }
          }
        }
      }

      if (!anySuccess) {
        setOwnerStatsError('Could not load account statistics right now.');
        return null;
      }

      const accounts = Array.from(mergedMap.values()).sort(
        (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
      );
      const extraFirestore = Math.max(0, firestoreCount - fsLoadedCount);
      const totalAccounts = Math.max(accounts.length + extraFirestore, firestoreCount, serverCount);

      const stats: OwnerAccountStats = {
        totalAccounts,
        firestoreCount,
        serverCount,
        accounts,
        fetchedAt: Date.now(),
      };
      setOwnerAccountStats(stats);
      return stats;
    } catch (err: any) {
      setOwnerStatsError(err?.message || 'Could not load account statistics.');
      return null;
    } finally {
      setOwnerStatsLoading(false);
    }
  }, []);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isOwnerAccount,
      ownerAccountStats,
      ownerStatsLoading,
      ownerStatsError,
      fetchOwnerAccountStats,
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
      ratingsSummary,
      submitVerifiedRating,
      refreshRatings,
      cloudBookmarks,
      cloudHistory,
      cloudNotes,
      syncBookmark,
      deleteCloudBookmark,
      syncLastRead,
      syncHistoryItem,
      deleteCloudHistory,
      createStudyNote,
      updateStudyNote,
      deleteStudyNote,
      syncPreferredLanguage,
    }),
    [
      user,
      profile,
      isOwnerAccount,
      ownerAccountStats,
      ownerStatsLoading,
      ownerStatsError,
      fetchOwnerAccountStats,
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
      ratingsSummary,
      submitVerifiedRating,
      refreshRatings,
      cloudBookmarks,
      cloudHistory,
      cloudNotes,
      syncBookmark,
      deleteCloudBookmark,
      syncLastRead,
      syncHistoryItem,
      deleteCloudHistory,
      createStudyNote,
      updateStudyNote,
      deleteStudyNote,
      syncPreferredLanguage,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
