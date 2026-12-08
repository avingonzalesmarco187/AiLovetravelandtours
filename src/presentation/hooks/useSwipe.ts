import { type PointerEvent, useRef } from "react";

interface UseSwipeOptions {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  /** Called for a press that barely moved (a tap or click), with the element pressed. */
  onTap?: (target: EventTarget) => void;
  /** Distance in px a pointer must travel sideways to count as a swipe. */
  threshold?: number;
}

interface SwipeHandlers {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
}

const TAP_TOLERANCE = 8;

/**
 * Sideways swipe (touch) and drag (mouse) detection.
 * Pair the element with `touch-pan-y` so vertical page scrolling still works.
 */
export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  onTap,
  threshold = 48,
}: UseSwipeOptions): SwipeHandlers {
  const start = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (event) => {
      if (event.button !== 0) return;
      start.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event) => {
      if (!start.current) return;
      const deltaX = event.clientX - start.current.x;
      const deltaY = event.clientY - start.current.y;
      start.current = null;

      if (Math.abs(deltaX) >= threshold && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) onSwipeLeft();
        else onSwipeRight();
      } else if (Math.abs(deltaX) < TAP_TOLERANCE && Math.abs(deltaY) < TAP_TOLERANCE) {
        onTap?.(event.target);
      }
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}
