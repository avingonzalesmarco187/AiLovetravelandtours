import { useState } from "react";
import { GOOGLE_BUSINESS } from "@website/data/content/googleBusiness";
import { cx } from "@shared/lib/classnames";
import { AppButton } from "@shared/components/ui/AppButton";
import { BUTTON_BASE, BUTTON_SIZE, BUTTON_VARIANT } from "@shared/components/ui/buttonStyles";
import { GoogleMark } from "@shared/components/ui/GoogleMark";
import { ringReviews } from "@website/domain/use-cases/ringReviews";
import { usePlaceReviews } from "@website/hooks/usePlaceReviews";
import { useReviewScreenshots } from "@website/hooks/useReviewScreenshots";
import { AllReviewsModal } from "./AllReviewsModal";
import { RatingPill } from "./RatingPill";
import { ReviewRing } from "./ReviewRing";

const PANEL =
  "rounded-3xl border border-gold/25 bg-black/70 p-6 shadow-[0_30px_80px_rgb(0_0_0/0.5)] xl:p-8";
const ITEM = "rounded-2xl border border-white/10 bg-white/5 p-4 xl:p-5";
const SKELETON_ROWS = 3;

function _renderSkeletons() {
  return (
    <div role="status">
      <span className="sr-only">Loading reviews…</span>
      <ul className="space-y-4">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <li key={index} aria-hidden className={`${ITEM} flex gap-4`}>
            <span className="size-11 shrink-0 animate-pulse rounded-full bg-white/10" />
            <span className="flex-1 space-y-2">
              <span className="block h-4 w-1/3 animate-pulse rounded bg-white/10" />
              <span className="block h-3 w-1/4 animate-pulse rounded bg-white/10" />
              <span className="block h-3 w-full animate-pulse rounded bg-white/10" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function _renderMessage(title: string, body: string) {
  return (
    <div className={`${ITEM} py-8 text-center`}>
      <p className="font-serif text-xl text-cream italic">{title}</p>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

/*
  Customer Reviews section in the home hero: the Google rating and reviews on a 3D ring. New reviews
  must be written on Google itself, as Google requires, and they appear here automatically.
*/
export function HeroReviews() {
  const { state, retry } = usePlaceReviews();
  /* Screenshots are optional. If they fail to load, the written reviews are still shown. */
  const { state: screenshotsState } = useReviewScreenshots();
  const [isAllOpen, setIsAllOpen] = useState(false);
  const [now] = useState(() => new Date());

  const screenshots = screenshotsState.status === "success" ? screenshotsState.data : [];
  const reviews =
    state.status === "success" ? ringReviews(state.data.reviews, screenshots, now) : [];
  const mapsUrl = state.status === "success" ? state.data.mapsUrl : GOOGLE_BUSINESS.mapsUrl;
  const writeReviewUrl =
    state.status === "success" ? state.data.writeReviewUrl : GOOGLE_BUSINESS.writeReviewUrl;
  /*
    Until the owner's Google sync is set up, only some reviews are available. The rest are on
    Google.
  */
  const hasEveryReview =
    state.status === "success" && state.data.reviews.length >= state.data.totalReviews;

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return _renderSkeletons();
      case "error":
        return (
          <div role="alert" className={`${ITEM} py-6 text-center`}>
            <p className="text-sm text-cream">{state.error.message}</p>
            <AppButton variant="outline" size="sm" onClick={retry} className="mt-4">
              Try again
            </AppButton>
          </div>
        );
      case "not-configured":
        return _renderMessage(
          "Loved by travelers on Google",
          "Read what our guests say about their Coron adventures.",
        );
      case "success":
        return reviews.length > 0 ? (
          <ReviewRing reviews={reviews} fallbackUrl={mapsUrl} />
        ) : (
          _renderMessage(
            "Be our first reviewer!",
            "Joined one of our tours? Tell other travelers how it went.",
          )
        );
    }
  };

  return (
    <aside
      data-keep-colors
      id="reviews"
      aria-labelledby="customer-reviews-heading"
      className={cx(PANEL, "scroll-mt-24")}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="customer-reviews-heading"
          className="font-serif text-2xl font-bold text-white xl:text-3xl"
        >
          Customer{" "}
          <em className="bg-linear-to-r from-gold-light via-gold to-gold-dark bg-clip-text text-transparent">
            Reviews
          </em>
        </h2>
        <RatingPill state={state} />
      </div>

      {renderBody()}

      <a
        href={writeReviewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cx(BUTTON_BASE, BUTTON_VARIANT.primary, BUTTON_SIZE.md, "mt-5 w-full")}
      >
        <span className="grid size-6 place-items-center rounded-full bg-white">
          <GoogleMark className="size-4" />
        </span>
        Write a review on Google
      </a>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gold/15 pt-5 text-sm">
        <span className="flex items-center gap-2 text-muted">
          <GoogleMark className="size-4" /> Reviews from Google
        </span>
        {hasEveryReview && state.status === "success" ? (
          <button
            type="button"
            onClick={() => setIsAllOpen(true)}
            className="font-semibold text-gold transition-colors hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            See all {state.data.totalReviews} reviews →
          </button>
        ) : (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold transition-colors hover:text-gold-light"
          >
            {state.status === "success"
              ? `Read all ${state.data.totalReviews} on Google ↗`
              : "See all on Google ↗"}
          </a>
        )}
      </div>

      {state.status === "success" && (
        <AllReviewsModal
          isOpen={isAllOpen}
          onClose={() => setIsAllOpen(false)}
          placeReviews={state.data}
        />
      )}
    </aside>
  );
}
