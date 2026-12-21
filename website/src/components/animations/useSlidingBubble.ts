import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/* Attribute that marks each item the bubble can slide to. Its value is the item's key. */
export const BUBBLE_KEY_ATTRIBUTE = "data-bubble-key";

export interface SlidingBubble {
  /* Put on the list that holds the items. It must be position: relative. */
  listRef: RefObject<HTMLUListElement | null>;
  /* Where to draw the bubble, or null while there is nothing under it. */
  place: { left: number; width: number } | null;
  /* False until the bubble is first drawn, so it appears in place instead of sliding in. */
  canSlide: boolean;
}

/*
  A pill that sits under the active item of a row and slides left or right when another item
  becomes active, for example after a click. Give each item the attribute data-bubble-key with
  its key.
*/
export function useSlidingBubble(activeKey: string | null): SlidingBubble {
  const listRef = useRef<HTMLUListElement>(null);
  const [place, setPlace] = useState<SlidingBubble["place"]>(null);
  const [canSlide, setCanSlide] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const item = activeKey
        ? list.querySelector<HTMLElement>(`[${BUBBLE_KEY_ATTRIBUTE}="${CSS.escape(activeKey)}"]`)
        : null;
      setPlace(item ? { left: item.offsetLeft, width: item.offsetWidth } : null);
    };
    measure();
    /* Item widths change when the web font loads or the window is resized. */
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeKey]);

  useLayoutEffect(() => {
    if (!place || canSlide) return;
    const frame = requestAnimationFrame(() => setCanSlide(true));
    return () => cancelAnimationFrame(frame);
  }, [place, canSlide]);

  return { listRef, place, canSlide };
}
