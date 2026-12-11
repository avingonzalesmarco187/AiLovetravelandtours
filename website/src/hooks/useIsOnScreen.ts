import { type RefObject, useEffect, useRef, useState } from "react";

/*
  true while the element is on screen and false once it scrolls out of view. Unlike useInView, which
  fires only once, this keeps observing. Use it to pause work that is off screen.
*/
export function useIsOnScreen<TElement extends Element>(
  threshold = 0.2,
): [RefObject<TElement | null>, boolean] {
  const ref = useRef<TElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsOnScreen(entry?.isIntersecting ?? false),
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isOnScreen];
}
