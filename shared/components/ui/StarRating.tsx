import { MAX_RATING } from "@shared/domain/entities/Review";
import { formatRating, starsFor, type StarFill } from "@shared/domain/use-cases/describeRating";
import { cx } from "@shared/lib/classnames";

type StarSize = "sm" | "md";

export interface StarRatingProps {
  rating: number;
  size?: StarSize;
  className?: string;
}

const STAR_SIZE: Record<StarSize, string> = {
  sm: "size-4",
  md: "size-5",
};

export const STAR_PATH =
  "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

/* Portion of each grey star covered by the gold layer. */
const FILL_WIDTH: Record<StarFill, string> = {
  full: "w-full",
  half: "w-1/2",
  empty: "w-0",
};

/* Five gold stars with support for half stars. Screen readers announce "Rated 4.9 out of 5". */
export function StarRating({ rating, size = "md", className }: StarRatingProps) {
  return (
    <span
      role="img"
      aria-label={`Rated ${formatRating(rating)} out of ${MAX_RATING}`}
      className={cx("inline-flex items-center gap-0.5", className)}
    >
      {starsFor(rating).map((fill, index) => (
        <span key={index} aria-hidden className={cx("relative inline-block", STAR_SIZE[size])}>
          <svg viewBox="0 0 24 24" className="absolute inset-0 size-full fill-white/15">
            <path d={STAR_PATH} />
          </svg>
          <span className={cx("absolute inset-y-0 left-0 overflow-hidden", FILL_WIDTH[fill])}>
            <svg
              viewBox="0 0 24 24"
              className={cx("fill-gold drop-shadow-[0_0_6px_rgb(212_175_55/0.5)]", STAR_SIZE[size])}
            >
              <path d={STAR_PATH} />
            </svg>
          </span>
        </span>
      ))}
    </span>
  );
}
