import { cx } from "@shared/lib/classnames";
import type { SlidingBubble as SlidingBubbleState } from "./useSlidingBubble";

type BubbleState = Pick<SlidingBubbleState, "place" | "canSlide">;

export interface SlidingBubbleProps {
  place: BubbleState["place"];
  canSlide: BubbleState["canSlide"];
  className?: string;
}

/* The moving pill from useSlidingBubble. Render it first inside the list so the items sit on top. */
export function SlidingBubble({ place, canSlide, className }: SlidingBubbleProps) {
  if (!place) return null;
  return (
    <span
      aria-hidden
      style={{ left: place.left, width: place.width }}
      className={cx(
        "pointer-events-none absolute inset-y-0 rounded-full",
        canSlide && "transition-[left,width] duration-500 ease-luxe motion-reduce:transition-none",
        className,
      )}
    />
  );
}
