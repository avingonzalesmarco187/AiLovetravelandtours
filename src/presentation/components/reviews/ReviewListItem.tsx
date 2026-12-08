import { useState } from "react";
import type { Review } from "@/domain/entities/Review";
import { cx } from "@/lib/classnames";
import { StarRating } from "@/presentation/components/ui/StarRating";
import { ReviewAvatar } from "./ReviewAvatar";

export interface ReviewListItemProps {
  review: Review;
}

/** Reviews longer than this start collapsed with a "More" toggle, like on Google. */
const LONG_REVIEW_CHARACTERS = 260;

/** One review in the full list: who, stars, when, the text and the business's reply. */
export function ReviewListItem({ review }: ReviewListItemProps) {
  const { authorName, rating, relativeTime, text, ownerReply, isExcerpt } = review;
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = text.length > LONG_REVIEW_CHARACTERS;

  return (
    <article className="border-b border-white/10 py-6 last:border-b-0">
      <header className="flex items-center gap-4">
        <ReviewAvatar review={review} size="sm" />
        <div className="min-w-0">
          <h4 className="truncate font-semibold text-white">{authorName}</h4>
          <div className="mt-0.5 flex items-center gap-2">
            <StarRating rating={rating} size="sm" />
            {relativeTime && <span className="text-xs text-muted">{relativeTime}</span>}
          </div>
        </div>
      </header>

      {text && (
        <>
          <p
            className={cx(
              "mt-3 leading-relaxed whitespace-pre-line text-gray-100",
              isLong && !isExpanded && "line-clamp-4",
            )}
          >
            {text}
          </p>
          {isLong && (
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded((expanded) => !expanded)}
              className="mt-1 text-sm font-semibold text-gold-light underline-offset-4 hover:text-gold hover:underline focus-visible:outline-2 focus-visible:outline-gold"
            >
              {isExpanded ? "Less" : "More"}
            </button>
          )}
          {isExcerpt && (review.reviewUrl ?? review.authorUrl) && (
            <a
              href={review.reviewUrl ?? review.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm font-semibold text-gold-light underline-offset-4 hover:text-gold hover:underline"
            >
              Read the full review on Google ↗
            </a>
          )}
        </>
      )}

      {ownerReply && (
        <div className="mt-4 rounded-xl border-l-2 border-gold/60 bg-white/5 px-4 py-3">
          <p className="text-xs font-semibold tracking-wide text-gold uppercase">
            Response from the owner
          </p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-sand/90">
            {ownerReply}
          </p>
        </div>
      )}
    </article>
  );
}
