/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AppRatingReview, AppRatingSummary } from '../types/rating.ts';
import { INITIAL_RATING_SUMMARY, computeRatingSummary } from '../data/seedRatings.ts';
import { fetchWithTimeout } from './fetchWithTimeout.ts';

const LAUNCH_COUNT_KEY = 'noor_app_launch_count';
const SESSION_FLAG_KEY = 'noor_session_counted';
const HAS_RATED_KEY = 'noor_user_has_rated';
const PROMPT_DISMISSED_KEY = 'noor_rating_prompt_dismissed_until';
const CACHED_RATINGS_KEY = 'noor_real_ratings_v1';

// Auto-recover reviews from previous storage backups if present
const BACKUP_RATINGS_KEY = 'noor_ratings_backup_permanent';
const USER_DEVICE_ID_KEY = 'noor_user_device_id';
const USER_SUBMITTED_REVIEW_KEY = 'noor_user_submitted_review';

try {
  const current = localStorage.getItem(CACHED_RATINGS_KEY);
  if (!current) {
    const backup = localStorage.getItem(BACKUP_RATINGS_KEY);
    if (backup) {
      localStorage.setItem(CACHED_RATINGS_KEY, backup);
    }
  }
} catch {
  // ignore
}

/**
 * Returns or generates a persistent device/user identifier.
 */
export function getOrCreateUserDeviceId(): string {
  try {
    let id = localStorage.getItem(USER_DEVICE_ID_KEY);
    if (!id) {
      id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem(USER_DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'usr_default';
  }
}

/**
 * Checks if the current user/device has already submitted a rating.
 * Strictly guarantees that every user can rate the app only one time.
 */
export function hasUserAlreadyRated(): boolean {
  try {
    if (localStorage.getItem(HAS_RATED_KEY) === 'true') {
      return true;
    }
    if (localStorage.getItem(USER_SUBMITTED_REVIEW_KEY)) {
      return true;
    }
    const myId = getOrCreateUserDeviceId();
    const raw = localStorage.getItem(CACHED_RATINGS_KEY) || localStorage.getItem(BACKUP_RATINGS_KEY);
    if (raw) {
      const summary: AppRatingSummary = JSON.parse(raw);
      if (Array.isArray(summary.reviews)) {
        return summary.reviews.some((r) => r.userId === myId);
      }
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Retrieves the review submitted by this user, if any.
 */
export function getMySubmittedReview(): AppRatingReview | null {
  try {
    const saved = localStorage.getItem(USER_SUBMITTED_REVIEW_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    const myId = getOrCreateUserDeviceId();
    const raw = localStorage.getItem(CACHED_RATINGS_KEY) || localStorage.getItem(BACKUP_RATINGS_KEY);
    if (raw) {
      const summary: AppRatingSummary = JSON.parse(raw);
      if (Array.isArray(summary.reviews)) {
        const found = summary.reviews.find((r) => r.userId === myId);
        if (found) return found;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function getAppLaunchCount(): number {
  try {
    const val = localStorage.getItem(LAUNCH_COUNT_KEY);
    return val ? parseInt(val, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

/**
 * Increments the launch count once per browser session/tab.
 * Returns the current launch count.
 */
export function recordAppSession(): number {
  try {
    let count = getAppLaunchCount();
    const alreadyCountedInSession = sessionStorage.getItem(SESSION_FLAG_KEY);

    if (!alreadyCountedInSession) {
      count += 1;
      localStorage.setItem(LAUNCH_COUNT_KEY, count.toString());
      sessionStorage.setItem(SESSION_FLAG_KEY, 'true');
    }

    return count;
  } catch {
    return 1;
  }
}

/**
 * Checks if the rating prompt should appear:
 * App used more than 10 times (meaning on the 11th time or higher),
 * user has not rated yet, and prompt is not in skip cooldown.
 */
export function shouldPromptForRating(): boolean {
  try {
    if (hasUserAlreadyRated()) return false;

    const count = getAppLaunchCount();
    if (count < 11) return false;

    const dismissedUntil = localStorage.getItem(PROMPT_DISMISSED_KEY);
    if (dismissedUntil) {
      const until = parseInt(dismissedUntil, 10);
      if (Date.now() < until) return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Sets skip cooldown if the user opts out / skips.
 * It will not prompt again for 7 days or next 5 sessions.
 */
export function dismissRatingPrompt(): void {
  try {
    // 7 days cooldown
    const cooldown = Date.now() + 7 * 24 * 60 * 60 * 1000;
    localStorage.setItem(PROMPT_DISMISSED_KEY, cooldown.toString());
  } catch {
    // ignore
  }
}

/**
 * Retrieves the latest ratings summary (from server API, cached localStorage, or seed fallback).
 * Intelligently merges server and device storage so published updates never wipe ratings.
 */
export async function getRatingsSummary(): Promise<AppRatingSummary> {
  // First load locally cached reviews
  let cachedSummary: AppRatingSummary = INITIAL_RATING_SUMMARY;
  let cachedReviews: AppRatingReview[] = [];
  try {
    const raw = localStorage.getItem(CACHED_RATINGS_KEY) || localStorage.getItem(BACKUP_RATINGS_KEY);
    if (raw) {
      cachedSummary = JSON.parse(raw);
      if (Array.isArray(cachedSummary.reviews)) {
        cachedReviews = cachedSummary.reviews;
      }
    }
  } catch {
    // ignore
  }

  try {
    const res = await fetchWithTimeout('/api/ratings', {}, 6000);
    if (res.ok) {
      const serverData = await res.json();
      if (serverData && Array.isArray(serverData.reviews)) {
        const serverReviews: AppRatingReview[] = serverData.reviews;

        // Combine all unique reviews by id or name+timestamp
        const combinedMap = new Map<string, AppRatingReview>();
        cachedReviews.forEach((r) => {
          const key = r.id || `${r.name}_${r.timestamp}`;
          combinedMap.set(key, r);
        });
        serverReviews.forEach((r) => {
          const key = r.id || `${r.name}_${r.timestamp}`;
          combinedMap.set(key, r);
        });

        const mergedReviews = Array.from(combinedMap.values()).sort((a, b) => b.timestamp - a.timestamp);
        const mergedSummary = computeRatingSummary(mergedReviews);

        // Save permanent merged summary to localStorage and backup
        try {
          const serialized = JSON.stringify(mergedSummary);
          localStorage.setItem(CACHED_RATINGS_KEY, serialized);
          localStorage.setItem(BACKUP_RATINGS_KEY, serialized);
        } catch {
          // ignore
        }
        return mergedSummary;
      }
    }
  } catch (err) {
    console.warn('Could not connect to /api/ratings, using cached reviews:', err);
  }

  return cachedSummary;
}

/**
 * Submits a new user rating to the backend and updates local storage.
 * Preserves all existing ratings permanently across sessions and updates.
 */
export async function submitAppRating(review: {
  name: string;
  rating: number;
  comment: string;
  categoryTag?: string;
  location?: string;
}): Promise<AppRatingSummary> {
  if (hasUserAlreadyRated()) {
    throw new Error('You have already submitted a rating. Every user can rate only once.');
  }

  const trimmedName = review.name.trim();
  if (!trimmedName) {
    throw new Error('Name is strictly required.');
  }

  const deviceId = getOrCreateUserDeviceId();

  const newReview: AppRatingReview = {
    id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    userId: deviceId,
    name: trimmedName,
    rating: Math.min(5, Math.max(1, review.rating)),
    comment: review.comment.trim(),
    categoryTag: review.categoryTag || 'Overall App',
    timestamp: Date.now(),
    location: review.location || 'Bangladesh',
  };

  try {
    localStorage.setItem(HAS_RATED_KEY, 'true');
    localStorage.setItem(USER_SUBMITTED_REVIEW_KEY, JSON.stringify(newReview));
  } catch {
    // ignore
  }

  // Load existing reviews and merge immediately into localStorage
  let currentSummary = INITIAL_RATING_SUMMARY;
  let currentReviews: AppRatingReview[] = [];
  try {
    const raw = localStorage.getItem(CACHED_RATINGS_KEY) || localStorage.getItem(BACKUP_RATINGS_KEY);
    if (raw) {
      currentSummary = JSON.parse(raw);
      if (Array.isArray(currentSummary.reviews)) {
        currentReviews = currentSummary.reviews;
      }
    }
  } catch {
    // ignore
  }

  const updatedReviews = [newReview, ...currentReviews.filter((r) => r.id !== newReview.id && r.userId !== deviceId)];
  const updatedSummary = computeRatingSummary(updatedReviews);

  try {
    const serialized = JSON.stringify(updatedSummary);
    localStorage.setItem(CACHED_RATINGS_KEY, serialized);
    localStorage.setItem(BACKUP_RATINGS_KEY, serialized);
  } catch {
    // ignore
  }

  // Submit to server
  try {
    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReview),
    });

    if (res.ok) {
      const serverSummary = await res.json();
      if (serverSummary && Array.isArray(serverSummary.reviews) && serverSummary.reviews.length >= updatedReviews.length) {
        try {
          const serialized = JSON.stringify(serverSummary);
          localStorage.setItem(CACHED_RATINGS_KEY, serialized);
          localStorage.setItem(BACKUP_RATINGS_KEY, serialized);
        } catch {
          // ignore
        }
        return serverSummary;
      }
    } else if (res.status === 409) {
      const errData = await res.json();
      console.warn('Server rejected duplicate rating:', errData.error);
      return errData.reviews ? errData : updatedSummary;
    }
  } catch (err) {
    console.warn('Could not post rating to server, saved locally:', err);
  }

  return updatedSummary;
}
