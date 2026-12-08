import { type RefObject, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Moves a background layer slower than the page as you scroll.
 * Writes the transform straight to the element inside requestAnimationFrame,
 * so scrolling never re-renders React.
 *
 * @param speed How strongly the layer moves (0.05 subtle → 0.35 strong).
 */
export function useParallax<TElement extends HTMLElement>(speed = 0.2): RefObject<TElement | null> {
  const ref = useRef<TElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    const section = element?.parentElement;
    if (!element || !section || prefersReducedMotion) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const offset = (rect.top - window.innerHeight / 2) * -speed * 0.3;
      element.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed, prefersReducedMotion]);

  return ref;
}
