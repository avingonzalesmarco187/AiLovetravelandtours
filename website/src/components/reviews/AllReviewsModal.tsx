import { useState } from "react";
import { createPortal } from "react-dom";
import { type PlaceReviews, STAR_COUNTS, type StarCount } from "@shared/domain/entities/Review";
import { countRatings } from "@shared/domain/use-cases/describeRating";
import { cx } from "@shared/lib/classnames";
import { Modal } from "@shared/components/ui/Modal";
import { RatingSummary } from "./RatingSummary";
import { ReviewListItem } from "./ReviewListItem";

export interface AllReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  placeReviews: PlaceReviews;
}

type StarFilter = StarCount | "all";

const CHIP =
  "rounded-full border px-4 py-1.5 text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const CHIP_ACTIVE = "border-gold bg-gold text-ink font-semibold";
const CHIP_IDLE = "border-white/15 text-sand/85 hover:border-gold/60 hover:text-gold";

/*
  All available reviews in a Google-style layout: rating bars, star filters and the full list.
  Rendered into <body> so the hero's animation and clipping do not affect it.
*/
export function AllReviewsModal({ isOpen, onClose, placeReviews }: AllReviewsModalProps) {
  const [filter, setFilter] = useState<StarFilter>("all");
  const { reviews, writeReviewUrl, mapsUrl, totalReviews } = placeReviews;
  const counts = countRatings(reviews);
  const shown = filter === "all" ? reviews : reviews.filter(({ rating }) => rating === filter);
  const filters: StarFilter[] = ["all", ...STAR_COUNTS.filter((stars) => counts[stars] > 0)];

  return createPortal(
    <Modal isOpen={isOpen} onClose={onClose} title="Customer Reviews" subtitle="From Google">
      <RatingSummary placeReviews={placeReviews} />

      <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
        <a
          href={writeReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-linear-135 from-gold-light to-gold px-5 py-2.5 text-sm font-semibold text-ink shadow-[0_8px_20px_rgb(212_175_55/0.3)] transition-transform duration-300 hover:-translate-y-0.5"
        >
          ✎ Write a review on Google
        </a>
      </div>

      {filters.length > 2 && (
        <div role="group" aria-label="Filter by stars" className="mt-6 flex flex-wrap gap-2">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
              className={cx(CHIP, filter === option ? CHIP_ACTIVE : CHIP_IDLE)}
            >
              {option === "all" ? "All" : `${option} ★`}
              <span className="ml-1.5 text-xs opacity-70">
                {option === "all" ? reviews.length : counts[option]}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-2">
        {shown.map((review) => (
          <ReviewListItem key={review.id} review={review} />
        ))}
      </div>

      {reviews.length < totalReviews && (
        <p className="mt-4 text-center text-sm text-muted">
          Showing {reviews.length} of {totalReviews}.{" "}
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold hover:text-gold-light"
          >
            Read them all on Google ↗
          </a>
        </p>
      )}
    </Modal>,
    document.body,
  );
}
