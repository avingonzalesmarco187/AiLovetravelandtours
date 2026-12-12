/* A public Google review of the business. */
export interface Review {
  id: string;
  authorName: string;
  /* The reviewer's Google profile, if Google provides it. */
  authorUrl?: string;
  authorPhotoUrl?: string;
  /* Whole stars, 1 to 5. */
  rating: number;
  /* Empty for star-only reviews. */
  text: string;
  /* Relative time, for example "2 weeks ago". */
  relativeTime: string;
  /* Publication date (ISO 8601), if known. */
  publishedAt?: string;
  /* True when only the beginning of the review is available. The full text is on Google. */
  isExcerpt?: boolean;
  /* The business's reply, if any. */
  ownerReply?: string;
  /* Opens this review on Google Maps. */
  reviewUrl?: string;
  /* Screenshot of the review, added in the dashboard. */
  screenshotUrl?: string;
  /* Description of the screenshot for screen readers. */
  screenshotAlt?: string;
}

/* Overall Google rating and the reviews, either all of them or the 5 selected by Google. */
export interface PlaceReviews {
  placeName: string;
  /* Average rating from 1 to 5, with one decimal. */
  rating: number;
  totalReviews: number;
  reviews: Review[];
  /* All reviews on Google Maps. */
  mapsUrl: string;
  /* Google's "write a review" form for the business. */
  writeReviewUrl: string;
}

export const MAX_RATING = 5;

/* Possible star ratings for a review. */
export type StarCount = 1 | 2 | 3 | 4 | 5;

export const STAR_COUNTS: readonly StarCount[] = [5, 4, 3, 2, 1];
