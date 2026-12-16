/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Cross-browser fetch with reliable AbortController timeout.
 * Works across all Chrome/Android WebView versions (avoids AbortSignal.timeout gaps on older WebViews).
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const existingSignal = init.signal;

  const onAbort = () => controller.abort();
  if (existingSignal) {
    if (existingSignal.aborted) {
      controller.abort();
    } else {
      existingSignal.addEventListener('abort', onAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    if (existingSignal) {
      existingSignal.removeEventListener('abort', onAbort);
    }
  }
}
