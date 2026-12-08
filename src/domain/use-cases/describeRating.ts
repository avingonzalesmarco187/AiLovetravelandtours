import { MAX_RATING, type Review, STAR_COUNTS, type StarCount } from "@/domain/entities/Review";

export type StarFill = "full" | "half" | "empty";

/**
 * Five stars for a rating, rounded to the nearest half star.
 * 4.7 → ★★★★½, 4.8 → ★★★★★ (rounds up), out-of-range values are clamped.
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

/** "4.9" — always one decimal, the way Google shows it. */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/** "1 review" / "128 reviews". */
export function formatReviewCount(count: number): string {
  return `${count.toLocaleString("en-PH")} review${count === 1 ? "" : "s"}`;
}

/** How many reviews gave each number of stars: { 5: 25, 4: 2, 3: 0, 2: 0, 1: 0 }. */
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

/** [days per unit, unit name], biggest first. */
const AGE_UNITS: readonly [number, string][] = [
  [365, "year"],
  [30, "month"],
  [7, "week"],
  [1, "day"],
];

/**
 * Google-style age of a review: "today", "a day ago", "3 weeks ago", "a year ago".
 * Dates in the future (clock differences) read as "today".
 */
export function describeReviewAge(publishedAt: Date, now: Date): string {
  const days = Math.floor((now.getTime() - publishedAt.getTime()) / DAY_MS);
  for (const [unitDays, unit] of AGE_UNITS) {
    const amount = Math.floor(days / unitDays);
    if (amount >= 1) return amount === 1 ? `a ${unit} ago` : `${amount} ${unit}s ago`;
  }
  return "today";
}
