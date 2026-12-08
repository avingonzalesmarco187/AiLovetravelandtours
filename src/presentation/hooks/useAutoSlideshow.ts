import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Cycles through `count` slides. Each slideshow gets a slightly different pace
 * (like the original site) so neighbouring cards don't change in sync.
 * Pauses while `isPaused` is true and when reduced motion is requested.
 */
export function useAutoSlideshow(count: number, isPaused = false): number {
  const [activeIndex, setActiveIndex] = useState(0);
  const [interval] = useState(() => 4200 + Math.random() * 1600);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (count < 2 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % count);
    }, interval);
    return () => window.clearInterval(timer);
  }, [count, interval, isPaused, prefersReducedMotion]);

  return activeIndex;
}
