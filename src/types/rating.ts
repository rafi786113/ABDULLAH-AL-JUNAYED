/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AppRatingReview {
  id: string;
  userId?: string;
  name: string;
  rating: number; // 1 to 5
  comment: string;
  categoryTag?: string;
  timestamp: number;
  location?: string;
}

export interface AppRatingSummary {
  averageRating: number;
  totalRatings: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  reviews: AppRatingReview[];
}
