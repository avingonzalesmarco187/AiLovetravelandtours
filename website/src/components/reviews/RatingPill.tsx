import { formatRating, formatReviewCount } from "@shared/domain/use-cases/describeRating";
import { STAR_PATH } from "@shared/components/ui/StarRating";
import type { PlaceReviewsState } from "@website/hooks/usePlaceReviews";

export interface RatingPillProps {
  state: PlaceReviewsState;
}

/* "4.9 ★ (128 reviews)" linking to the Google listing. Hidden until a rating is available. */
export function RatingPill({ state }: RatingPillProps) {
  if (state.status !== "success" || state.data.totalReviews === 0) return null;
  const { rating, totalReviews, mapsUrl } = state.data;

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-keep-colors
      aria-label={`Rated ${formatRating(rating)} out of 5 from ${formatReviewCount(totalReviews)} on Google`}
      className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-black/65 px-4 py-2 text-sm transition-colors duration-150 hover:border-gold"
    >
      <span className="font-serif text-lg leading-none font-bold text-gold">
        {formatRating(rating)}
      </span>
      <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-gold" fill="currentColor">
        <path d={STAR_PATH} />
      </svg>
      <span className="text-sand/80">({formatReviewCount(totalReviews)})</span>
    </a>
  );
}
