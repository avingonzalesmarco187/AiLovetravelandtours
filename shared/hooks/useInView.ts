import { type RefObject, useEffect, useRef, useState } from "react";

interface UseInViewOptions {
  /* How much of the element has to be visible, 0 to 1. */
  threshold?: number;
  rootMargin?: string;
}

/*
  Turns true the first time the element scrolls into view and stays true, for one time animations.
  Uses IntersectionObserver so nothing runs on every scroll.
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
