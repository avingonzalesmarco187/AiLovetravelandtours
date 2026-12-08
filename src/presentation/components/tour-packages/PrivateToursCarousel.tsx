import { type KeyboardEvent, useState } from "react";
import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import { cx } from "@/lib/classnames";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { useCarousel } from "@/presentation/hooks/useCarousel";
import { useIsOnScreen } from "@/presentation/hooks/useIsOnScreen";
import { usePrivateTourRates } from "@/presentation/hooks/usePrivateTourRates";
import { usePrefersReducedMotion } from "@/presentation/hooks/usePrefersReducedMotion";
import { useSwipe } from "@/presentation/hooks/useSwipe";
import { PrivateToursSectionHeading } from "./PrivateToursSectionHeading";
import { PrivateTourRateCard } from "./PrivateTourRateCard";

type SlotPosition =
  "hiddenLeft" | "farLeft" | "left" | "center" | "right" | "farRight" | "hiddenRight";

/** Where each card sits around the front card: a 3D fan. Side cards stay solid (dimmed, not see-through) so cards behind them never show through. */
const SLOT_STYLES: Record<SlotPosition, string> = {
  hiddenLeft: "pointer-events-none z-0 -translate-x-[170%] scale-[0.6] rotate-y-[40deg] opacity-0",
  farLeft:
    "z-10 -translate-x-[118%] scale-[0.72] rotate-y-[34deg] opacity-0 brightness-[0.35] sm:opacity-100",
  left: "z-20 -translate-x-[64%] scale-[0.84] rotate-y-[24deg] opacity-100 brightness-[0.55] sm:-translate-x-[72%]",
  center: "z-30 translate-x-0 scale-100 rotate-y-0 opacity-100",
  right:
    "z-20 translate-x-[64%] scale-[0.84] -rotate-y-[24deg] opacity-100 brightness-[0.55] sm:translate-x-[72%]",
  farRight:
    "z-10 translate-x-[118%] scale-[0.72] -rotate-y-[34deg] opacity-0 brightness-[0.35] sm:opacity-100",
  hiddenRight: "pointer-events-none z-0 translate-x-[170%] scale-[0.6] -rotate-y-[40deg] opacity-0",
};

const OFFSET_TO_SLOT: Record<number, SlotPosition> = {
  [-2]: "farLeft",
  [-1]: "left",
  0: "center",
  1: "right",
  2: "farRight",
};

const ROUND_BUTTON =
  "grid size-12 shrink-0 place-items-center rounded-full border border-gold/45 text-lg text-gold transition-all duration-300 ease-luxe hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-95";

/** Shortest signed distance from the front card, wrapping around (e.g. last card → -1). */
function _circularOffset(index: number, activeIndex: number, count: number): number {
  const offset = (((index - activeIndex) % count) + count) % count;
  return offset > count / 2 ? offset - count : offset;
}

function _slotFor(offset: number): SlotPosition {
  return OFFSET_TO_SLOT[offset] ?? (offset < 0 ? "hiddenLeft" : "hiddenRight");
}

/** The private tours section: heading, then the rates carousel once the rates have loaded. */
export function PrivateToursCarousel() {
  const { state, retry } = usePrivateTourRates();

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading private tour rates…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the private tour rates"
            message={state.error.message}
            onRetry={retry}
          />
        );
      case "success":
        return state.data.length === 0 ? (
          <EmptyState
            title="Private tours on request"
            message="Message us and we'll quote a private day around your group."
          />
        ) : (
          <RatesCarousel rates={state.data} />
        );
    }
  };

  return (
    <section id="private-tours" className="border-b border-hairline py-16 md:py-24 xl:py-32">
      <Container size="md">
        <PrivateToursSectionHeading title="Coron private tours & rates">
          All rates are in Philippine pesos, per person, and drop as your group grows. Swipe through
          the routes below or ask us to build a custom day around your must-sees.
        </PrivateToursSectionHeading>

        {renderBody()}

        <p className="mt-8 text-sm text-muted">
          The Ultimate Tour is our most-booked route — it combines the reef life of Reef &amp;
          Wrecks with Coron Island&apos;s signature lagoons in one full day.
        </p>
      </Container>
    </section>
  );
}

/**
 * Private tour rates as a rotating 3D card carousel.
 * Turns by itself every few seconds; arrows, dots, swipe, drag, arrow keys or a tap
 * on a side card turn it by hand. Pauses on hover, focus, off screen, or when paused.
 */
function RatesCarousel({ rates }: { rates: readonly PrivateTourRate[] }) {
  const count = rates.length;
  const { activeIndex, goTo, next, previous } = useCarousel(count);
  const [stageRef, isOnScreen] = useIsOnScreen<HTMLDivElement>();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusInside, setHasFocusInside] = useState(false);

  const canAutoPlay = !prefersReducedMotion && count > 1;
  const isRunning = canAutoPlay && !isPausedByUser && !isHovered && !hasFocusInside && isOnScreen;
  const activeTour = rates[activeIndex];

  const swipe = useSwipe({
    onSwipeLeft: next,
    onSwipeRight: previous,
    onTap: (target) => {
      const slide = target instanceof Element ? target.closest("[data-slide-index]") : null;
      const index = Number(slide?.getAttribute("data-slide-index"));
      if (slide && Number.isInteger(index) && index !== activeIndex) goTo(index);
    },
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
    }
  };

  return (
    <Reveal
      effect="zoom"
      role="region"
      aria-roledescription="carousel"
      aria-label="Private tour rates"
      // Only a real mouse pauses on hover: a tap on a phone "enters" but never leaves.
      onPointerEnter={(event) => setIsHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setIsHovered(false)}
      // Only keyboard focus pauses; clicking an arrow should not stop the rotation.
      onFocus={(event) => setHasFocusInside(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocusInside(false);
      }}
    >
      {/* Stage: every card sits in the same grid cell and is moved into its slot */}
      <div
        ref={stageRef}
        tabIndex={0}
        aria-label="Private tour cards. Use the left and right arrow keys to browse."
        onKeyDown={handleKeyDown}
        {...swipe}
        className="grid cursor-grab touch-pan-y place-items-center mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-6 select-none perspective-[1800px] focus-visible:outline-none active:cursor-grabbing"
      >
        {rates.map((rate, index) => {
          const offset = _circularOffset(index, activeIndex, count);
          const isActive = offset === 0;

          return (
            <div
              key={rate.id}
              data-slide-index={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}: ${rate.tour}`}
              aria-hidden={!isActive}
              className={cx(
                "col-start-1 row-start-1 w-[min(22rem,80vw)] transition-[translate,scale,rotate,transform,opacity,filter] duration-700 ease-luxe will-change-transform",
                SLOT_STYLES[_slotFor(offset)],
                !isActive && "cursor-pointer",
              )}
            >
              <PrivateTourRateCard rate={rate} number={index + 1} isActive={isActive} />
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
        <button
          type="button"
          aria-label="Previous tour"
          onClick={previous}
          className={ROUND_BUTTON}
        >
          ←
        </button>

        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2">
            {rates.map((rate, index) => (
              <button
                key={rate.id}
                type="button"
                aria-label={`Show ${rate.tour}`}
                aria-current={index === activeIndex}
                onClick={() => goTo(index)}
                className={cx(
                  "h-2 rounded-full transition-all duration-500 ease-luxe focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                  index === activeIndex ? "w-8 bg-gold" : "w-2 bg-gold/30 hover:bg-gold/60",
                )}
              />
            ))}
          </div>

          {/* Fills over 5 s; when it ends the carousel turns. Pausing freezes it in place. */}
          {canAutoPlay && (
            <div aria-hidden className="h-0.5 w-32 overflow-hidden rounded-full bg-hairline">
              <span
                key={activeIndex}
                onAnimationEnd={next}
                className={cx(
                  "block h-full origin-left animate-carousel-progress bg-gold",
                  !isRunning && "[animation-play-state:paused]",
                )}
              />
            </div>
          )}
        </div>

        <button type="button" aria-label="Next tour" onClick={next} className={ROUND_BUTTON}>
          →
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted">
        <p aria-live={isRunning ? "off" : "polite"} className="tabular-nums">
          <span className="text-gold">{String(activeIndex + 1).padStart(2, "0")}</span> /{" "}
          {String(count).padStart(2, "0")}
          <span className="sr-only"> — {activeTour?.tour}</span>
        </p>
        {canAutoPlay && (
          <button
            type="button"
            onClick={() => setIsPausedByUser((isPaused) => !isPaused)}
            className="rounded-full border border-hairline px-4 py-1 text-xs tracking-wide text-parchment transition-colors duration-300 hover:border-gold/60 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
          >
            {isPausedByUser ? "▶ Play" : "❚❚ Pause"}
          </button>
        )}
      </div>
    </Reveal>
  );
}
