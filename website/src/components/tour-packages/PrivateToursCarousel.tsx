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
import { SectionTitle } from "@website/components/layout/SectionTitle";
import { PrivateTourRateCard } from "./PrivateTourRateCard";

/* Time to settle on a card, in ms. Lower values feel more responsive. */
const SETTLE_MS = 180;
/* Minimum movement before input counts as a drag, so taps and the Book button still work. */
const DRAG_THRESHOLD_PX = 6;
/* How far a flick continues, in milliseconds of its release speed. */
const FLICK_CARRY_MS = 260;
/* Maximum number of cards a single flick can move. */
const MAX_FLICK_CARDS = 3;
/* Same breakpoint as Tailwind's sm, where the side cards spread out. */
const WIDE_QUERY = "(min-width: 640px)";

const ROUND_BUTTON =
  "grid size-12 shrink-0 place-items-center rounded-full border border-gold/45 text-lg text-gold transition-all duration-150 hover:-translate-y-0.5 active:scale-90 hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-95";

interface Drag {
  pointerId: number;
  startX: number;
  startPosition: number;
  lastX: number;
  lastTime: number;
  /* Cards per millisecond. Positive values move towards the next card. */
  velocity: number;
}

function _setIfChanged(
  card: HTMLElement,
  property: "filter" | "zIndex" | "pointerEvents",
  value: string,
): void {
  if (card.style[property] !== value) card.style[property] = value;
}

/* Private tours section: the heading, followed by the carousel once the rates have loaded. */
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
    <section id="private-tours" className="border-b border-hairline py-16 md:py-24 xl:py-28">
      <Container>
        <SectionTitle
          eyebrow="Private Tours"
          title={
            <>
              Coron <em>private tours &amp; rates</em>
            </>
          }
          className="mb-12"
        >
          All rates are in Philippine pesos and cover your whole group, based on its size. Swipe
          through the routes below or ask us to build a custom day around your must-sees.
        </SectionTitle>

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
  Private tour rates shown as a 3D fan of cards. The cards follow the finger or mouse while
  dragging, continue after a flick and settle on the nearest card. The carousel also advances
  automatically every few seconds, and the arrows, dots, arrow keys or a tap on a side card rotate
  it as well. Automatic rotation pauses on hover, on keyboard focus, when off screen, while dragging
  and while the booking form is open.

  Card positions are set directly on every frame without re-rendering React.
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
  /* Keeps the booked tour after closing, so the dialog can animate out with its content intact. */
  const [bookedRate, setBookedRate] = useState<PrivateTourRate | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  /* Incremented on every Book Now. A new key remounts the booking form with empty fields. */
  const [bookingSession, setBookingSession] = useState(0);

  /* Animation state read by the frame loop without triggering re-renders. */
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
      card.style.transform = `translateX(${pose.xPercent.toFixed(2)}%) rotateY(${pose.rotateYDeg.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`;
      card.style.opacity = pose.opacity.toFixed(3);
      /*
        These properties are more expensive for the browser to update, so they are only written when
        their value changes.
      */
      _setIfChanged(
        card,
        "filter",
        pose.brightness < 0.995 ? `brightness(${pose.brightness.toFixed(2)})` : "",
      );
      _setIfChanged(card, "zIndex", String(pose.zIndex));
      _setIfChanged(card, "pointerEvents", pose.opacity < 0.05 ? "none" : "auto");
    });
    state.painted = state.position;
    setActiveIndex(frontCard(state.position, count));
  }, [count]);

  /* Side cards spread out further from tablet size upwards. */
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

  /* Frame loop. Glides to the target card, except while the cards are being held. */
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

  /* Pixels of pointer movement that shift the carousel by one card. */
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
    /* Dragging to the right brings the left card to the front. */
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
    /* The pointer was held still before release, so no flick is applied. */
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
        /*
          Pause on hover only for a real mouse. On touch screens a tap triggers enter but never
          leave.
        */
        onPointerEnter={(event) => setIsHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setIsHovered(false)}
        /* Pause only for keyboard focus. Clicking an arrow should not stop the rotation. */
        onFocus={(event) => setHasFocusInside(event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setHasFocusInside(false);
        }}
      >
        {/* All cards share the same grid cell and are positioned on every frame */}
        <div
          ref={stageRef}
          tabIndex={0}
          aria-label="Private tour cards. Drag, or use the left and right arrow keys to browse."
          onKeyDown={handleKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          /* Releasing a drag over a button must not trigger it. */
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
                    "h-2 rounded-full transition-all duration-300 ease-luxe focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                    index === activeIndex ? "w-8 bg-gold" : "w-2 bg-gold/30 hover:bg-gold/60",
                  )}
                />
              ))}
            </div>

            {/* Fills over 5 seconds, then the carousel advances. Pausing freezes the progress. */}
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
