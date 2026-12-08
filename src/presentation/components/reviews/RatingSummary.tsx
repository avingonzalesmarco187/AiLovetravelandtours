import type { PlaceReviews } from "@/domain/entities/Review";
import { STAR_COUNTS } from "@/domain/entities/Review";
import { countRatings, formatRating, formatReviewCount } from "@/domain/use-cases/describeRating";
import { StarRating } from "@/presentation/components/ui/StarRating";

export interface RatingSummaryProps {
  placeReviews: PlaceReviews;
}

/**
 * Google-style summary: the average and, when the site has every review, a bar per star
 * count (5 ████████ … 1 ▏). With only Google's pick of 5 the bars would mislead, so they hide.
 */
export function RatingSummary({ placeReviews }: RatingSummaryProps) {
  const { rating, totalReviews, reviews } = placeReviews;
  const hasEveryReview = reviews.length >= totalReviews;
  const counts = countRatings(reviews);
  const largest = Math.max(1, ...Object.values(counts));

  return (
    <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:gap-10">
      {hasEveryReview && (
        <dl className="flex-1 space-y-1.5" aria-label="Reviews by star rating">
          {STAR_COUNTS.map((stars) => (
            <div key={stars} className="flex items-center gap-3 text-sm">
              <dt className="w-3 text-right text-muted tabular-nums">{stars}</dt>
              <dd className="flex flex-1 items-center gap-3">
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full origin-left animate-[carousel-progress_0.9s_var(--ease-luxe)_both] rounded-full bg-linear-to-r from-gold-dark via-gold to-gold-light"
                    style={{ width: `${(counts[stars] / largest) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-xs text-muted tabular-nums">
                  {counts[stars]}
                  <span className="sr-only"> reviews with {stars} stars</span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="text-center sm:min-w-40">
        <p className="font-serif text-6xl leading-none font-bold text-cream">
          {formatRating(rating)}
        </p>
        <StarRating rating={rating} className="mt-3 justify-center" />
        <p className="mt-2 text-sm text-muted">{formatReviewCount(totalReviews)}</p>
      </div>
    </div>
  );
}
