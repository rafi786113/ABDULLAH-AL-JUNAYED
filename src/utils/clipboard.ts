/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface NoorClipboardBridge {
  copyText?: (text: string) => boolean;
}

function getNativeClipboardBridge(): NoorClipboardBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as Window & { NoorCompass?: NoorClipboardBridge }).NoorCompass;
}

function execCopySync(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.readOnly = true;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('inputmode', 'none');
  textarea.setAttribute('aria-hidden', 'true');
  // Keep inside (0,0) viewport so mobile WebViews never scroll-jump to -9999px
  textarea.style.position = 'fixed';
  textarea.style.top = '0px';
  textarea.style.left = '0px';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.padding = '0';
  textarea.style.border = 'none';
  textarea.style.outline = 'none';
  textarea.style.boxShadow = 'none';
  textarea.style.background = 'transparent';
  textarea.style.opacity = '0';
  textarea.style.fontSize = '16px';
  textarea.style.pointerEvents = 'none';

  const prevFocus = document.activeElement as HTMLElement | null;
  document.body.appendChild(textarea);

  try {
    try {
      textarea.focus({ preventScroll: true });
    } catch {
      textarea.focus();
    }
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
    if (prevFocus && typeof prevFocus.focus === 'function' && prevFocus !== document.body) {
      try {
        prevFocus.focus({ preventScroll: true });
      } catch {
        // ignore focus restore failures
      }
    }
  }
}

/**
 * Safely copies text to the clipboard across Android APK WebView, desktop browsers,
 * and iframe contexts without freezing UI or jumping scroll position.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Android APK Native ClipboardManager bridge (instant & 100% reliable)
  try {
    const bridge = getNativeClipboardBridge();
    if (typeof bridge?.copyText === 'function') {
      const ok = bridge.copyText(text);
      if (ok) return true;
    }
  } catch {
    // Fall back to web clipboard paths below
  }

  // 2. Synchronous execCommand copy first while transient user-gesture activation is fresh
  if (execCopySync(text)) {
    return true;
  }

  // 3. Async Clipboard API with strict 1500ms timeout so WebView never hangs
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      const ok = await Promise.race<boolean>([
        navigator.clipboard.writeText(text).then(
          () => true,
          () => false
        ),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1500)),
      ]);
      if (ok) return true;
    }
  } catch {
    // Ignore copy failure
  }

  return false;
}
