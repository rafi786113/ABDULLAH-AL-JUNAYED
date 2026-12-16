/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AppRatingReview, AppRatingSummary } from '../types/rating.ts';

// New application starts with 0 ratings until real users review it
export const INITIAL_RATINGS: AppRatingReview[] = [];

export function computeRatingSummary(reviews: AppRatingReview[]): AppRatingSummary {
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  reviews.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[star] = (distribution[star] || 0) + 1;
    sum += star;
  });

  const total = reviews.length;
  const rawAvg = total > 0 ? sum / total : 0;
  const averageRating = total > 0 ? Math.round(rawAvg * 10) / 10 : 0;

  return {
    averageRating,
    totalRatings: total,
    distribution,
    reviews,
  };
}

export const INITIAL_RATING_SUMMARY: AppRatingSummary = computeRatingSummary(INITIAL_RATINGS);
