import { useCallback, useState } from "react";

interface UseCarouselResult {
  activeIndex: number;
  goTo: (index: number) => void;
  next: () => void;
  previous: () => void;
}

/** Which of `count` slides is in front, with wrap-around navigation in both directions. */
export function useCarousel(count: number): UseCarouselResult {
  const [activeIndex, setActiveIndex] = useState(0);

  const wrap = useCallback((index: number) => ((index % count) + count) % count, [count]);

  const goTo = useCallback((index: number) => setActiveIndex(wrap(index)), [wrap]);
  const next = useCallback(() => setActiveIndex((index) => wrap(index + 1)), [wrap]);
  const previous = useCallback(() => setActiveIndex((index) => wrap(index - 1)), [wrap]);

  return { activeIndex, goTo, next, previous };
}
