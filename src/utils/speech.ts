/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fetchWithTimeout } from './fetchWithTimeout';

const MAX_CACHED_CLIPS = 120;
const audioBlobUrlCache = new Map<string, string>();
const inFlightPrefetch = new Map<string, Promise<string | null>>();

let sharedAudioEl: HTMLAudioElement | null = null;
let hasUnlockedAudio = false;
let activeAbortController: AbortController | null = null;
let activeSessionId = 0;

// Minimal valid 1-sample silent WAV to unlock mobile WebView / iOS audio on user gesture
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

interface NoorCompassAudioBridge {
  speakArabic?: (text: string) => boolean;
  stopArabicSpeech?: () => void;
}

function getNativeTtsBridge(): NoorCompassAudioBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NoorCompass?: NoorCompassAudioBridge }).NoorCompass;
}

function setCacheEntry(key: string, blobUrl: string): void {
  if (audioBlobUrlCache.has(key)) {
    const existing = audioBlobUrlCache.get(key);
    audioBlobUrlCache.delete(key);
    if (existing && existing !== blobUrl) {
      URL.revokeObjectURL(existing);
    }
  } else if (audioBlobUrlCache.size >= MAX_CACHED_CLIPS) {
    const oldestKey = audioBlobUrlCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldestUrl = audioBlobUrlCache.get(oldestKey);
      audioBlobUrlCache.delete(oldestKey);
      if (oldestUrl) {
        URL.revokeObjectURL(oldestUrl);
      }
    }
  }
  audioBlobUrlCache.set(key, blobUrl);
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

function primeSharedAudioOnGesture(): void {
  if (hasUnlockedAudio) return;
  const el = getSharedAudio();
  if (!el) return;
  try {
    hasUnlockedAudio = true;
    el.src = SILENT_WAV_DATA_URI;
    el.volume = 0.01;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        el.pause();
        el.currentTime = 0;
        el.volume = 1;
      }).catch(() => {
        el.volume = 1;
      });
    } else {
      el.volume = 1;
    }
  } catch {
    el.volume = 1;
  }
}

async function fetchTtsBlobUrl(text: string, signal?: AbortSignal): Promise<string | null> {
  const cached = audioBlobUrlCache.get(text);
  if (cached) return cached;

  const existing = inFlightPrefetch.get(text);
  if (existing && !signal) {
    return existing;
  }

  const run = (async (): Promise<string | null> => {
    try {
      const res = await fetchWithTimeout(
        '/api/tts/arabic',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
          signal,
        },
        8500
      );
      if (!res.ok) return null;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.startsWith('audio/')) return null;

      const blob = await res.blob();
      if (!blob || blob.size < 128) return null;
      const objectUrl = URL.createObjectURL(blob);
      setCacheEntry(text, objectUrl);
      return objectUrl;
    } catch {
      return null;
    }
  })().finally(() => {
    if (!signal) {
      inFlightPrefetch.delete(text);
    }
  });

  if (!signal) {
    inFlightPrefetch.set(text, run);
  }
  return run;
}

function speakViaFallbacks(text: string, onEnd?: () => void, onStart?: () => void): boolean {
  // Fallback 1: Native Android TextToSpeech bridge (works even completely offline in APK)
  const nativeBridge = getNativeTtsBridge();
  if (nativeBridge?.speakArabic) {
    try {
      const started = nativeBridge.speakArabic(text);
      if (started) {
        onStart?.();
        if (onEnd) {
          window.setTimeout(onEnd, Math.min(2600, Math.max(950, text.length * 140)));
        }
        return true;
      }
    } catch {
      // fall through to Web Speech API
    }
  }

  // Fallback 2: Browser Web Speech API
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find(
        (v) => v.lang.startsWith('ar') || v.name.toLowerCase().includes('arabic')
      );
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onstart = () => onStart?.();
      if (onEnd) {
        utterance.onend = onEnd;
        utterance.onerror = onEnd;
      }

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      // ignore
    }
  }

  onEnd?.();
  return false;
}

export function stopArabicSpeech(): void {
  activeSessionId += 1;

  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }

  if (sharedAudioEl) {
    try {
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.pause();
      sharedAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
  }

  const nativeBridge = getNativeTtsBridge();
  if (nativeBridge?.stopArabicSpeech) {
    try {
      nativeBridge.stopArabicSpeech();
    } catch {
      // ignore
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function preloadArabicSpeech(text: string): void {
  const clean = text.trim();
  if (!clean || audioBlobUrlCache.has(clean)) return;
  void fetchTtsBlobUrl(clean);
}

export function speakArabic(
  text: string,
  onEnd?: () => void,
  onStart?: () => void
): boolean {
  const clean = text.trim();
  if (!clean) {
    onEnd?.();
    return false;
  }

  stopArabicSpeech();
  const sessionId = activeSessionId;

  const audioEl = getSharedAudio();
  const cachedUrl = audioBlobUrlCache.get(clean);

  const playBlobUrl = (blobUrl: string): Promise<boolean> => {
    if (!audioEl || sessionId !== activeSessionId) {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      audioEl.volume = 1;
      audioEl.src = blobUrl;
      audioEl.currentTime = 0;
      audioEl.onended = () => {
        if (sessionId === activeSessionId) {
          onEnd?.();
        }
      };
      audioEl.onerror = () => {
        resolve(false);
      };
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (sessionId === activeSessionId) {
              onStart?.();
            }
            resolve(true);
          })
          .catch(() => {
            resolve(false);
          });
      } else {
        onStart?.();
        resolve(true);
      }
    });
  };

  if (cachedUrl && audioEl) {
    void playBlobUrl(cachedUrl).then((ok) => {
      if (!ok && sessionId === activeSessionId) {
        speakViaFallbacks(clean, onEnd, onStart);
      }
    });
    return true;
  }

  // Unlock mobile/WebView audio synchronously during tap before async TTS fetch
  primeSharedAudioOnGesture();

  const controller = new AbortController();
  activeAbortController = controller;

  void fetchTtsBlobUrl(clean, controller.signal).then(async (blobUrl) => {
    if (sessionId !== activeSessionId) return;
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
    if (blobUrl) {
      const played = await playBlobUrl(blobUrl);
      if (played) return;
    }
    if (sessionId === activeSessionId) {
      speakViaFallbacks(clean, onEnd, onStart);
    }
  });

  return true;
}
