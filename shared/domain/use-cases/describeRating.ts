import {
  MAX_RATING,
  type Review,
  STAR_COUNTS,
  type StarCount,
} from "@shared/domain/entities/Review";

export type StarFill = "full" | "half" | "empty";

/*
  Five stars for a rating, rounded to the nearest half. 4.7 gives ★★★★½ and 4.8 rounds up to ★★★★★.
  Out-of-range values are clamped.
*/
export function starsFor(rating: number): StarFill[] {
  const safe = Number.isFinite(rating) ? Math.min(MAX_RATING, Math.max(0, rating)) : 0;
  const halves = Math.round(safe * 2);
  return Array.from({ length: MAX_RATING }, (_, index) => {
    const remaining = halves - index * 2;
    if (remaining >= 2) return "full";
    if (remaining === 1) return "half";
    return "empty";
  });
}

/* Always one decimal place, as Google displays it, for example 4.9. */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/* "1 review" or "128 reviews". */
export function formatReviewCount(count: number): string {
  return `${count.toLocaleString("en-PH")} review${count === 1 ? "" : "s"}`;
}

/* Number of reviews per star rating, for example { 5: 25, 4: 2, 3: 0, 2: 0, 1: 0 }. */
export function countRatings(
  reviews: readonly Pick<Review, "rating">[],
): Record<StarCount, number> {
  const counts: Record<StarCount, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const { rating } of reviews) {
    const stars = STAR_COUNTS.find((count) => count === Math.round(rating));
    if (stars) counts[stars] += 1;
  }
  return counts;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/* [days per unit, unit name], largest unit first. */
const AGE_UNITS: readonly [number, string][] = [
  [365, "year"],
  [30, "month"],
  [7, "week"],
  [1, "day"],
];

/*
  Age of a review in Google's wording: today, a day ago, 3 weeks ago, a year ago. Future dates
  (caused by clock differences) show as today.
*/
export function describeReviewAge(publishedAt: Date, now: Date): string {
  const days = Math.floor((now.getTime() - publishedAt.getTime()) / DAY_MS);
  for (const [unitDays, unit] of AGE_UNITS) {
    const amount = Math.floor(days / unitDays);
    if (amount >= 1) return amount === 1 ? `a ${unit} ago` : `${amount} ${unit}s ago`;
  }
  return "today";
}
