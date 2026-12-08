import type { Review } from "@/domain/entities/Review";
import type { ReviewScreenshot } from "@/domain/entities/ReviewScreenshot";
import { describeReviewAge } from "./describeRating";

/** A review screenshot as a card on the review ring. */
export function screenshotToReview(screenshot: ReviewScreenshot, now: Date): Review {
  const publishedAt = screenshot.reviewedOn
    ? new Date(`${screenshot.reviewedOn}T12:00:00`)
    : undefined;
  return {
    id: `screenshot-${screenshot.id}`,
    authorName: screenshot.authorName,
    rating: screenshot.rating,
    text: "",
    relativeTime: publishedAt ? describeReviewAge(publishedAt, now) : "",
    ...(publishedAt ? { publishedAt: publishedAt.toISOString() } : {}),
    screenshotUrl: screenshot.imageUrl,
    screenshotAlt:
      screenshot.altText || `Google review by ${screenshot.authorName}, ${screenshot.rating} stars`,
  };
}

function _time(review: Review): number {
  return review.publishedAt ? Date.parse(review.publishedAt) : Number.NEGATIVE_INFINITY;
}

/**
 * The cards for the review ring: written reviews plus screenshots, newest first.
 * Star-only reviews are left out (they count in the rating, but say nothing to read).
 */
export function ringReviews(
  reviews: readonly Review[],
  screenshots: readonly ReviewScreenshot[],
  now: Date,
): Review[] {
  const cards = [
    ...reviews.filter((review) => review.text !== ""),
    ...screenshots.map((screenshot) => screenshotToReview(screenshot, now)),
  ];
  // Stable sort: reviews without a date keep their place at the end.
  return cards.sort((first, second) => _time(second) - _time(first));
}
