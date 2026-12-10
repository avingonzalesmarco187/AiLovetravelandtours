/* A public Google review of the business. */
export interface Review {
  id: string;
  authorName: string;
  /* Reviewer's Google profile, if Google gives it to us. */
  authorUrl?: string;
  authorPhotoUrl?: string;
  /* Whole stars, 1 to 5. */
  rating: number;
  /* Empty for reviews with stars only. */
  text: string;
  /* How long ago, like "2 weeks ago". */
  relativeTime: string;
  /* When it was posted (ISO 8601), if we know. */
  publishedAt?: string;
  /* True if we only have the start of the review. The rest is on Google. */
  isExcerpt?: boolean;
  /* The business's reply, if there is one. */
  ownerReply?: string;
  /* Opens this review on Google Maps. */
  reviewUrl?: string;
  /* Screenshot of the review, added in the dashboard. */
  screenshotUrl?: string;
  /* Describes the screenshot for screen readers. */
  screenshotAlt?: string;
}

/* Overall Google rating plus the reviews. Either all of them or the 5 Google picks. */
export interface PlaceReviews {
  placeName: string;
  /* Average rating 1 to 5, one decimal. */
  rating: number;
  totalReviews: number;
  reviews: Review[];
  /* All reviews on Google Maps. */
  mapsUrl: string;
  /* Google's write a review form for the business. */
  writeReviewUrl: string;
}

export const MAX_RATING = 5;

/* Star ratings a review can have. */
export type StarCount = 1 | 2 | 3 | 4 | 5;

export const STAR_COUNTS: readonly StarCount[] = [5, 4, 3, 2, 1];
