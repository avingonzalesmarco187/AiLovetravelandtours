import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@shared/hooks/usePrefersReducedMotion";

/*
  Cycles through count slides. Each slideshow runs at a slightly different speed, so neighbouring
  cards do not change at the same moment. Pauses while isPaused is true or when reduced motion is
  preferred.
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
