import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { privateRateAsTour } from "@website/domain/use-cases/privateTourPrice";
import { cx } from "@shared/lib/classnames";
import { circularOffset, fanPose, frontCard } from "@website/lib/fanMath";
import { BookingModal } from "@website/components/booking/BookingModal";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { useIsOnScreen } from "@website/hooks/useIsOnScreen";
import { usePrivateTourRates } from "@website/hooks/usePrivateTourRates";
import { usePrefersReducedMotion } from "@shared/hooks/usePrefersReducedMotion";
import { PrivateToursSectionHeading } from "./PrivateToursSectionHeading";
import { PrivateTourRateCard } from "./PrivateTourRateCard";

/* How quickly it settles on a card, in ms. Lower is snappier. */
const SETTLE_MS = 180;
/* How far you have to move before it counts as a drag, so taps and the Book button still work. */
const DRAG_THRESHOLD_PX = 6;
/* How far a flick carries on, in ms worth of its release speed. */
const FLICK_CARRY_MS = 260;
/* A flick never moves more than this many cards. */
const MAX_FLICK_CARDS = 3;
/* Same breakpoint as Tailwind's sm. That's where the side cards spread out. */
const WIDE_QUERY = "(min-width: 640px)";

const ROUND_BUTTON =
  "grid size-12 shrink-0 place-items-center rounded-full border border-gold/45 text-lg text-gold transition-all duration-300 ease-luxe hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-95";

interface Drag {
  pointerId: number;
  startX: number;
  startPosition: number;
  lastX: number;
  lastTime: number;
  /* Cards per ms. Positive goes towards the next card. */
  velocity: number;
}

/* Private tours section: the heading, then the carousel once the rates load. */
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
          All rates are in Philippine pesos and cover your whole group, based on its size. Swipe
          through the routes below or ask us to build a custom day around your must-sees.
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

/*
  Private tour rates as a 3D fan of cards. The cards follow your finger or mouse while dragging,
  keep gliding after a flick and settle on the nearest card. It also turns by itself every few
  seconds, and the arrows, dots, arrow keys or tapping a side card turn it too. Auto turning stops
  on hover, keyboard focus, off screen, while dragging and while the booking form is open.

  Card positions are set directly every frame, no React re-render.
*/
function RatesCarousel({ rates }: { rates: readonly PrivateTourRate[] }) {
  const count = rates.length;
  const [stageRef, isOnScreen] = useIsOnScreen<HTMLDivElement>();
  const prefersReducedMotion = usePrefersReducedMotion();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusInside, setHasFocusInside] = useState(false);
  /*
    Keep the booked tour after closing so the dialog can animate out with its content still there.
  */
  const [bookedRate, setBookedRate] = useState<PrivateTourRate | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  /* Goes up on every Book Now. New key means the booking form remounts empty. */
  const [bookingSession, setBookingSession] = useState(0);

  /* Animation state the frame loop reads without causing re-renders. */
  const motion = useRef({
    position: 0,
    target: 0,
    drag: null as Drag | null,
    didDrag: false,
    isWide: true,
    painted: Number.NaN,
  });

  const canAutoPlay = !prefersReducedMotion && count > 1;
  const isRunning =
    canAutoPlay &&
    !isPausedByUser &&
    !isHovered &&
    !hasFocusInside &&
    !isDragging &&
    !isBookingOpen &&
    isOnScreen;
  const activeTour = rates[activeIndex];

  const paint = useCallback(() => {
    const state = motion.current;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const pose = fanPose(circularOffset(index, state.position, count), state.isWide);
      card.style.transform = `translateX(${pose.xPercent}%) rotateY(${pose.rotateYDeg}deg) scale(${pose.scale})`;
      card.style.opacity = String(pose.opacity);
      card.style.filter = pose.brightness < 1 ? `brightness(${pose.brightness})` : "";
      card.style.zIndex = String(pose.zIndex);
      card.style.pointerEvents = pose.opacity < 0.05 ? "none" : "auto";
    });
    state.painted = state.position;
    setActiveIndex(frontCard(state.position, count));
  }, [count]);

  /* Side cards spread out more from tablet size up. */
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const update = () => {
      motion.current.isWide = query.matches;
      paint();
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [paint]);

  /* Frame loop. Glide to the target card, except while a finger is holding the cards. */
  useEffect(() => {
    if (!isOnScreen) return;
    const state = motion.current;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(64, now - last);
      last = now;
      if (!state.drag) {
        const remaining = state.target - state.position;
        state.position =
          prefersReducedMotion || Math.abs(remaining) < 0.001
            ? state.target
            : state.position + remaining * Math.min(1, elapsed / SETTLE_MS);
      }
      if (state.position !== state.painted) paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isOnScreen, prefersReducedMotion, paint]);

  const goTo = useCallback(
    (index: number) => {
      const state = motion.current;
      const from = Math.round(state.target);
      state.target = from + circularOffset(index, from, count);
    },
    [count],
  );
  const turnBy = useCallback((step: 1 | -1) => {
    const state = motion.current;
    state.target = Math.round(state.target) + step;
  }, []);
  const next = useCallback(() => turnBy(1), [turnBy]);

  const openBooking = (rate: PrivateTourRate) => {
    setBookedRate(rate);
    setBookingSession((session) => session + 1);
    setIsBookingOpen(true);
  };

  /* How many px a finger moves to shift one card. */
  const pixelsPerCard = () => {
    const width = cardRefs.current[0]?.offsetWidth ?? 320;
    return width * (motion.current.isWide ? 0.72 : 0.64);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const state = motion.current;
    state.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: state.position,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    state.didDrag = false;
    state.target = state.position;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    const drag = state.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!state.didDrag) {
      if (Math.abs(distance) < DRAG_THRESHOLD_PX) return;
      state.didDrag = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const perCard = pixelsPerCard();
    /* Dragging right brings the left card to the front. */
    state.position = drag.startPosition - distance / perCard;
    state.target = state.position;
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    drag.velocity = -(event.clientX - drag.lastX) / perCard / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    const drag = state.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    state.drag = null;
    if (!state.didDrag) return;
    /* Finger held still before letting go, so don't fling the cards. */
    const velocity = event.timeStamp - drag.lastTime > 80 ? 0 : drag.velocity;
    const carried = Math.max(
      -MAX_FLICK_CARDS,
      Math.min(MAX_FLICK_CARDS, velocity * FLICK_CARRY_MS),
    );
    state.target = Math.round(state.position + carried);
    setIsDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") turnBy(1);
    else if (event.key === "ArrowLeft") turnBy(-1);
    else return;
    event.preventDefault();
  };

  return (
    <>
      <Reveal
        effect="zoom"
        role="region"
        aria-roledescription="carousel"
        aria-label="Private tour rates"
        /* Only pause on hover for a real mouse. On phones a tap "enters" but never leaves. */
        onPointerEnter={(event) => setIsHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setIsHovered(false)}
        /* Only pause for keyboard focus. Clicking an arrow shouldn't stop it turning. */
        onFocus={(event) => setHasFocusInside(event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setHasFocusInside(false);
        }}
      >
        {/* Every card sits in the same grid cell and gets moved into place each frame */}
        <div
          ref={stageRef}
          tabIndex={0}
          aria-label="Private tour cards. Drag, or use the left and right arrow keys to browse."
          onKeyDown={handleKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          /* Ending a drag on top of a button shouldn't press it. */
          onClickCapture={(event) => {
            if (!motion.current.didDrag) return;
            motion.current.didDrag = false;
            event.preventDefault();
            event.stopPropagation();
          }}
          className="grid cursor-grab touch-pan-y place-items-center mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-6 select-none perspective-[1800px] focus-visible:outline-none active:cursor-grabbing"
        >
          {rates.map((rate, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={rate.id}
                ref={(card) => {
                  cardRefs.current[index] = card;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}: ${rate.tour}`}
                aria-hidden={!isActive}
                /* Tapping a side card brings it to the front. */
                onClick={() => {
                  if (!isActive) goTo(index);
                }}
                className={cx(
                  "col-start-1 row-start-1 w-[min(22rem,80vw)] will-change-transform",
                  !isActive && "cursor-pointer",
                )}
              >
                <PrivateTourRateCard
                  rate={rate}
                  number={index + 1}
                  isActive={isActive}
                  onBook={openBooking}
                />
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
          <button
            type="button"
            aria-label="Previous tour"
            onClick={() => turnBy(-1)}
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

            {/* Fills up over 5 s, then the carousel turns. Pausing freezes it. */}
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

          <button
            type="button"
            aria-label="Next tour"
            onClick={() => turnBy(1)}
            className={ROUND_BUTTON}
          >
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

      {bookedRate && bookingSession > 0 && (
        <BookingModal
          key={bookingSession}
          tour={privateRateAsTour(bookedRate)}
          catalogue={rates.map(privateRateAsTour)}
          privateRates={rates}
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          onBackToPackages={() => setIsBookingOpen(false)}
        />
      )}
    </>
  );
}
