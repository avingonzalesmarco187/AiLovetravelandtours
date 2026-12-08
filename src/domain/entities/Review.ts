/** One public review of the business, as published on Google. */
export interface Review {
  id: string;
  authorName: string;
  /** The reviewer's Google profile, when Google shares it. */
  authorUrl?: string;
  authorPhotoUrl?: string;
  /** Whole stars, 1–5. */
  rating: number;
  /** Empty for star-only reviews. */
  text: string;
  /** How long ago it was posted, e.g. "2 weeks ago". */
  relativeTime: string;
  /** When it was posted (ISO 8601), when known. */
  publishedAt?: string;
  /** True when only the start of the review is shown; the full text is on Google. */
  isExcerpt?: boolean;
  /** The business's public answer to the review, when there is one. */
  ownerReply?: string;
  /** Opens this review on Google Maps. */
  reviewUrl?: string;
  /** A screenshot of the review on Google, added in the admin dashboard. */
  screenshotUrl?: string;
  /** Describes the screenshot for screen readers. */
  screenshotAlt?: string;
}

/** The business's overall Google rating plus its reviews (all of them, or Google's pick of 5). */
export interface PlaceReviews {
  placeName: string;
  /** Average rating, 1–5, with one decimal. */
  rating: number;
  totalReviews: number;
  reviews: Review[];
  /** All reviews on Google Maps. */
  mapsUrl: string;
  /** Google's "write a review" form for this business. */
  writeReviewUrl: string;
}

export const MAX_RATING = 5;

/** Whole-star ratings a review can have. */
export type StarCount = 1 | 2 | 3 | 4 | 5;

export const STAR_COUNTS: readonly StarCount[] = [5, 4, 3, 2, 1];
