/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from '@firebase/app';
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  type Auth,
} from '@firebase/auth';
import { getFirestore, doc, getDocFromServer } from '@firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Always use the official Firebase Hosting authDomain CDN (`friendly-century-t01dl.firebaseapp.com`).
// Overriding authDomain to `ais-dev-*` / `ais-pre-*` triggers `/__cookie_check.html` 302 redirects
// inside Firebase's hidden `/__/auth/iframe`, and double-hopping `/__/auth/iframe.js` through Cloud Run
// causes `auth/network-request-failed` timeouts on mobile connections.
export const isSameOriginAuthDomain = false;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

function createResilientAuth(): Auth {
  if (typeof window === 'undefined') {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: [
        indexedDBLocalPersistence,
        browserLocalPersistence,
        browserSessionPersistence,
        inMemoryPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createResilientAuth();

// Pre-warm Auth persistence and Google's gapi loader script in the background so
// tapping Sign In doesn't race Firebase's 5s mobile iframe/gapi timeout.
if (typeof window !== 'undefined') {
  if (typeof auth.authStateReady === 'function') {
    void auth.authStateReady().catch(() => {});
  }
  window.setTimeout(() => {
    try {
      const host = window.location.hostname;
      if (host === 'appassets.androidplatform.net') return;
      const gapiWin = window as Window & { gapi?: unknown };
      if (gapiWin.gapi) return;
      if (!document.querySelector('script[src^="https://apis.google.com/js/api.js"]')) {
        const s = document.createElement('script');
        s.src = 'https://apis.google.com/js/api.js';
        s.async = true;
        s.defer = true;
        document.head.appendChild(s);
      }
    } catch {
      // non-critical warm-up
    }
  }, 6000);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    void testConnection();
  }, 5000);
}
