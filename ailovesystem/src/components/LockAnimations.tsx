import { useState } from "react";
import { cx } from "@shared/lib/classnames";
import "./LockAnimations.css";

/*
  Animated padlock. Plays the lock or unlock animation whenever locked changes, but not on the first
  render, so the icon stays still when a page first opens. The animations live in LockAnimations.css
  and are turned off for users who prefer reduced motion.
*/
export function LockIcon({
  locked,
  className,
  label,
}: {
  locked: boolean;
  className?: string;
  /*
    Label for screen readers. Leave it empty if the text next to the icon already says the same
    thing.
  */
  label?: string;
}) {
  const [previous, setPrevious] = useState(locked);
  const [playCount, setPlayCount] = useState(0);
  if (previous !== locked) {
    setPrevious(locked);
    /* A new key restarts the CSS animation, even if the state changes quickly. */
    setPlayCount(playCount + 1);
  }
  const animate = playCount > 0;

  return (
    <svg
      key={playCount}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx("lock-anim", className)}
      data-state={locked ? "locked" : "unlocked"}
      data-animate={animate}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <circle className="lock-anim__ring" cx="12" cy="14" r="9" strokeWidth={1.5} />
      <path className="lock-anim__shackle" d="M8 11V7.5a4 4 0 0 1 8 0V11" />
      <g className="lock-anim__body">
        <rect x="5" y="11" width="14" height="10" rx="2.2" fill="currentColor" fillOpacity={0.15} />
        <path d="M12 15v2.5" />
      </g>
    </svg>
  );
}
