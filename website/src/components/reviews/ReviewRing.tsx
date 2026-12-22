import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { Review } from "@shared/domain/entities/Review";
import { cx } from "@shared/lib/classnames";
import { angleForIndex, frontIndex, normalizeAngle, ringRadius } from "@website/lib/ringMath";
import { useIsOnScreen } from "@website/hooks/useIsOnScreen";
import { usePrefersReducedMotion } from "@shared/hooks/usePrefersReducedMotion";
import { ReviewRingCard } from "./ReviewRingCard";

export interface ReviewRingProps {
  reviews: readonly Review[];
  fallbackUrl: string;
}

/* Slow continuous rotation, about 50 seconds per full turn. */
const AUTO_SPIN_DEG_PER_SECOND = 7;
/* After a drag, flick or button press, the ring settles briefly before it resumes rotating. */
const RESUME_AFTER_MS = 2200;
/* Deceleration of a flick, per frame at 60 fps. */
const FRICTION_PER_FRAME = 0.95;
/* Minimum movement before input counts as a drag, so taps on links still work. */
const DRAG_THRESHOLD_PX = 6;
/*
  Maximum number of cards on the ring. More cards would make it too deep; the rest are available
  under See all reviews.
*/
const MAX_RING_REVIEWS = 12;
const CARD_GAP_PX = 28;

const ARROW_BUTTON =
  "grid size-11 place-items-center rounded-full border border-gold/45 bg-black/75 text-lg text-gold transition-all duration-150 hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-90";

interface Drag {
  pointerId: number;
  startX: number;
  startAngle: number;
  lastX: number;
  lastTime: number;
}

/* Card width based on the ring width: large on desktop and still readable on small phones. */
function _cardWidthFor(sceneWidth: number): number {
  return Math.round(Math.min(340, Math.max(220, sceneWidth * 0.58)));
}

/*
  Google reviews on a 3D ring that rotates slowly from left to right. Visitors can drag and spin it
  with a finger or the mouse; it glides to a stop and then resumes rotating. The arrows, dots and
  arrow keys also rotate it. Automatic rotation pauses on hover, when the ring is off screen, and
  for visitors who prefer reduced motion (they can still rotate it manually).

  The animation sets the card transforms directly on every frame instead of re-rendering React,
  which keeps it smooth on phones.
*/
export function ReviewRing({ reviews, fallbackUrl }: ReviewRingProps) {
  const ringReviews = reviews.slice(0, MAX_RING_REVIEWS);
  const count = ringReviews.length;
  const step = 360 / count;

  const [wrapperRef, isOnScreen] = useIsOnScreen<HTMLDivElement>(0.1);
  const prefersReducedMotion = usePrefersReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [cardWidth, setCardWidth] = useState(300);
  const [front, setFront] = useState(0);

  /* Animation state read by the frame loop without triggering re-renders. */
  const motion = useRef({
    angle: 0,
    velocity: 0,
    target: null as number | null,
    resumeAt: 0,
    isHovered: false,
    drag: null as Drag | null,
    didDrag: false,
    front: 0,
  });
  const radius = ringRadius(cardWidth, count, CARD_GAP_PX);
  const isAutoSpinAllowed = !prefersReducedMotion;

  /* Card size follows the panel width (device rotation, window resizing, font loading). */
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setCardWidth(_cardWidthFor(entry.contentRect.width));
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const state = motion.current;

    ringRef.current?.style.setProperty("transform", `translateZ(${-radius}px)`);

    /*
      Runs on every frame, so it only updates transform and opacity, which the GPU can handle
      without extra work. Cards further around the ring are dimmed through opacity alone; a
      brightness filter or z-index would force the browser to recalculate styles on every frame. The
      3D scene already keeps the front card on top.
    */
    const paint = () => {
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const angle = normalizeAngle(index * step + state.angle);
        /* 1 when facing the viewer, 0 when side-on, negative when facing away. */
        const facing = Math.cos((angle * Math.PI) / 180);
        const shade = 0.5 + 0.5 * Math.max(0, facing);
        card.style.transform = `rotateY(${angle.toFixed(2)}deg) translateZ(${radius}px)`;
        card.style.opacity = Math.max(0, (0.2 + 0.8 * facing) * shade).toFixed(3);
        const pointerEvents = facing > 0.7 ? "auto" : "none";
        if (card.style.pointerEvents !== pointerEvents) card.style.pointerEvents = pointerEvents;
      });
      const nowFront = frontIndex(state.angle, count);
      if (nowFront !== state.front) {
        state.front = nowFront;
        setFront(nowFront);
      }
    };

    paint();
    if (!isOnScreen) return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(64, now - last);
      last = now;
      if (!state.drag) {
        if (state.target !== null) {
          const remaining = state.target - state.angle;
          state.angle += remaining * Math.min(1, elapsed / 150);
          if (Math.abs(remaining) < 0.05) {
            state.angle = state.target;
            state.target = null;
          }
        } else if (Math.abs(state.velocity) > 0.002) {
          state.angle += state.velocity * elapsed;
          state.velocity *= FRICTION_PER_FRAME ** (elapsed / 16.7);
        } else if (isAutoSpinAllowed && now >= state.resumeAt && !state.isHovered) {
          state.angle += (AUTO_SPIN_DEG_PER_SECOND * elapsed) / 1000;
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isOnScreen, isAutoSpinAllowed, radius, step, count]);

  const pauseThenResume = () => {
    motion.current.resumeAt = performance.now() + RESUME_AFTER_MS;
  };

  const turnTo = (index: number) => {
    const state = motion.current;
    state.velocity = 0;
    state.target = angleForIndex(index, state.angle, count);
    pauseThenResume();
  };

  /* Next brings the card on the right to the front. */
  const turnBy = (direction: 1 | -1) => turnTo((front + direction + count) % count);

  const degreesPerPixel = 180 / (Math.PI * Math.max(radius, 1));

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const state = motion.current;
    state.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startAngle: state.angle,
      lastX: event.clientX,
      lastTime: event.timeStamp,
    };
    state.didDrag = false;
    state.target = null;
    state.velocity = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    const drag = state.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!state.didDrag) {
      if (Math.abs(distance) < DRAG_THRESHOLD_PX) return;
      state.didDrag = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    state.angle = drag.startAngle + distance * degreesPerPixel;
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    state.velocity = ((event.clientX - drag.lastX) * degreesPerPixel) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    if (!state.drag || state.drag.pointerId !== event.pointerId) return;
    /* The pointer was held still before release, so no flick is applied. */
    if (event.timeStamp - state.drag.lastTime > 80) state.velocity = 0;
    if (!state.didDrag) state.velocity = 0;
    state.drag = null;
    pauseThenResume();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") turnBy(1);
    else if (event.key === "ArrowLeft") turnBy(-1);
    else return;
    event.preventDefault();
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div
        ref={sceneRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Customer reviews from Google. Drag or use the arrow keys to turn."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") motion.current.isHovered = true;
        }}
        onPointerLeave={() => {
          motion.current.isHovered = false;
        }}
        /* Releasing a drag over a link must not open it. */
        onClickCapture={(event) => {
          if (!motion.current.didDrag) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        className="relative cursor-grab touch-pan-y overflow-hidden mask-[linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] py-6 perspective-[1400px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold active:cursor-grabbing"
      >
        <div ref={ringRef} className="relative mx-auto h-64 transform-3d sm:h-68">
          {ringReviews.map((review, index) => (
            <ReviewRingCard
              key={review.id}
              ref={(card) => {
                cardRefs.current[index] = card;
              }}
              review={review}
              fallbackUrl={fallbackUrl}
              label={`Review ${index + 1} of ${count}`}
              className="absolute top-0 left-1/2 h-full will-change-transform backface-hidden"
              style={{ width: cardWidth, marginLeft: -cardWidth / 2 }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Previous review"
          onClick={() => turnBy(-1)}
          data-keep-colors
          className={ARROW_BUTTON}
        >
          ←
        </button>
        <div className="flex items-center gap-1.5">
          {ringReviews.map((review, index) => (
            <button
              key={review.id}
              type="button"
              aria-label={`Show review ${index + 1}: ${review.authorName}`}
              aria-current={index === front}
              onClick={() => turnTo(index)}
              className={cx(
                "h-2 rounded-full transition-all duration-300 ease-luxe",
                index === front ? "w-6 bg-gold" : "w-2 bg-white/25 hover:bg-gold/60",
              )}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next review"
          onClick={() => turnBy(1)}
          data-keep-colors
          className={ARROW_BUTTON}
        >
          →
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {`Showing review ${front + 1} of ${count}, by ${ringReviews[front]?.authorName ?? ""}.`}
      </p>
    </div>
  );
}
