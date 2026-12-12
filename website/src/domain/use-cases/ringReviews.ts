import type { Review } from "@shared/domain/entities/Review";
import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import { describeReviewAge } from "@shared/domain/use-cases/describeRating";

/* A review screenshot shown as a card on the ring. */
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

/*
  Cards for the review ring, combining written reviews and screenshots, newest first. Star-only
  reviews are skipped because they have no text to show (they still count towards the rating).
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
  /* Stable sort; reviews without a date stay at the end. */
  return cards.sort((first, second) => _time(second) - _time(first));
}
