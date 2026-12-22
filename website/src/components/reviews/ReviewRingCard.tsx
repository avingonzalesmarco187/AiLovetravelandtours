import type { CSSProperties, Ref } from "react";
import type { Review } from "@shared/domain/entities/Review";
import { cx } from "@shared/lib/classnames";
import { GoogleMark } from "@shared/components/ui/GoogleMark";
import { StarRating } from "@shared/components/ui/StarRating";
import { ReviewAvatar } from "./ReviewAvatar";

export interface ReviewRingCardProps {
  review: Review;
  fallbackUrl: string;
  ref?: Ref<HTMLElement>;
  style?: CSSProperties;
  className?: string;
  /* Screen readers announce "Review 2 of 6". */
  label?: string;
}

/* A single Google review on the ring: name, stars, date, and either the text or the screenshot. */
export function ReviewRingCard({
  review,
  fallbackUrl,
  ref,
  style,
  className,
  label,
}: ReviewRingCardProps) {
  const { authorName, rating, relativeTime, text, isExcerpt, reviewUrl, authorUrl } = review;
  const { screenshotUrl, screenshotAlt } = review;
  const googleUrl = reviewUrl ?? authorUrl ?? fallbackUrl;

  return (
    <article
      ref={ref}
      style={style}
      aria-label={label}
      className={cx(
        "flex flex-col rounded-3xl border border-gold/30 bg-linear-160 from-[#1f1b12] via-[#13110c] to-[#0b0a08] p-5 shadow-[0_24px_60px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.06)] select-none sm:p-6",
        className,
      )}
    >
      <header className="flex items-center gap-3">
        <ReviewAvatar review={review} size="sm" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-white">{authorName}</h3>
          <div className="mt-0.5 flex items-center gap-2">
            <StarRating rating={rating} size="sm" />
            {relativeTime && <span className="truncate text-xs text-muted">{relativeTime}</span>}
          </div>
        </div>
        <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-white">
          <GoogleMark className="size-4" />
        </span>
      </header>

      {screenshotUrl ? (
        <a
          href={screenshotUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open the screenshot of ${authorName}'s review`}
          className="group/shot relative mt-4 block min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-white"
        >
          <img
            src={screenshotUrl}
            alt={screenshotAlt ?? `Google review by ${authorName}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-cover object-top transition-transform duration-700 ease-luxe group-hover/shot:scale-[1.03]"
          />
          <span
            data-keep-colors
            className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-3 pt-6 pb-2 text-xs font-semibold text-white"
          >
            View full screenshot ↗
          </span>
        </a>
      ) : (
        <p className="mt-4 min-h-0 flex-1 overflow-hidden mask-[linear-gradient(180deg,#000_70%,transparent)] text-sm leading-relaxed whitespace-pre-line text-gray-100">
          <span aria-hidden className="mr-1 font-serif text-2xl leading-none text-gold/70">
            “
          </span>
          {text}
        </p>
      )}

      {isExcerpt && (
        <a
          href={googleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 self-start text-xs font-semibold text-gold-light underline-offset-4 hover:text-gold hover:underline"
        >
          Read the full review on Google ↗
        </a>
      )}
    </article>
  );
}
