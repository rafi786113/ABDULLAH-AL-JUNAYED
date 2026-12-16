import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installApkFetchBridge, isApkEnvironment} from './utils/apkFetchBridge';
import {installLiveApiResilience, registerNoorNetworkSw} from './utils/liveApiResilience';
import {ErrorBoundary} from './components/ErrorBoundary';
import {AuthProvider} from './contexts/AuthContext';

// Tier 1 Google Maps Platform quota / auth listener (module root before React render)
if (typeof window !== 'undefined') {
  (window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

if (typeof window !== 'undefined') {
  const isAndroidApk =
    isApkEnvironment() || Boolean((window as Window & { NoorCompass?: unknown }).NoorCompass);
  if (isAndroidApk) {
    document.documentElement.classList.add('noor-android-apk');
  }
}

if (isApkEnvironment()) {
  installApkFetchBridge();
} else {
  installLiveApiResilience();
  registerNoorNetworkSw();
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
);
