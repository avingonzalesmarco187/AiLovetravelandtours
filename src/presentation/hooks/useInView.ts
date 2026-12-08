import { type RefObject, useEffect, useRef, useState } from "react";

interface UseInViewOptions {
  /** Share of the element that must be visible (0–1). */
  threshold?: number;
  rootMargin?: string;
}

/**
 * Becomes `true` the first time the element scrolls into view, then stays `true`
 * (animate once). Uses IntersectionObserver, so nothing runs on every scroll event.
 */
export function useInView<TElement extends Element>({
  threshold = 0.12,
  rootMargin = "0px 0px -40px 0px",
}: UseInViewOptions = {}): [RefObject<TElement | null>, boolean] {
  const ref = useRef<TElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || isInView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [isInView, threshold, rootMargin]);

  return [ref, isInView];
}
