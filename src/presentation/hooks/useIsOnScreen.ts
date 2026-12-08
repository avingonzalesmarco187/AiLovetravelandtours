import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * `true` while the element is on screen, `false` again once it scrolls away.
 * Unlike `useInView` (animate once), this keeps watching — use it to pause work off screen.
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
