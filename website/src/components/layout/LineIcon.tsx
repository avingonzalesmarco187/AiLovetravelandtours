import type { ReactNode } from "react";
import { cx } from "@shared/lib/classnames";

/* Thin outline icons used across the website. All are drawn on a 24×24 grid. */
const PATHS = {
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  heart: (
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.4a4.3 4.3 0 017.5 2.4C19.5 15.4 12 20 12 20z" />
  ),
  tag: (
    <>
      <path d="M3.5 12.5V4.5a1 1 0 011-1h8l8 8-9 9-8-8z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </>
  ),
  headset: (
    <>
      <path d="M4 14v-2a8 8 0 0116 0v2" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" />
      <path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  palm: (
    <>
      <path d="M12 21c0-5 .5-8 2-11" />
      <path d="M14 10c-2-3-5.5-3.5-8-2 2.5.5 4.5 1.5 6 3" />
      <path d="M14 10c1-3.5 4.5-5 7.5-4-2.5 1-4.5 2.5-5.5 4.5" />
      <path d="M14 10c3 0 5.5 2 6 5-2-1.5-4-2.5-6.5-3" />
      <path d="M4 21h16" />
    </>
  ),
  van: (
    <>
      <path d="M3 16V7a1 1 0 011-1h11l5 5v5" />
      <path d="M3 16h18M15 6v5h5" />
      <circle cx="7.5" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 8a1 1 0 011-1h16a1 1 0 011 1v2a2 2 0 000 4v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a2 2 0 000-4z" />
      <path d="M14 7v10" strokeDasharray="2 2" />
    </>
  ),
  guide: (
    <>
      <circle cx="12" cy="7.5" r="3.5" />
      <path d="M5 20.5c.8-3.8 3.6-6 7-6s6.2 2.2 7 6" />
    </>
  ),
  boat: (
    <>
      <path d="M3 15h18l-2.5 4.5h-13z" />
      <path d="M12 3v12M12 4l6 9h-6" />
    </>
  ),
  lifebuoy: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6" />
    </>
  ),
  lunch: (
    <>
      <path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10" />
      <path d="M17 21V3c-2 1-3 4-3 7h3" />
    </>
  ),
  snack: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="9" cy="9" r=".8" />
      <circle cx="15" cy="10" r=".8" />
      <circle cx="10" cy="15" r=".8" />
      <circle cx="15" cy="15" r=".8" />
    </>
  ),
  firstAid: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="M9 6V4h6v2M12 10v6M9 13h6" />
    </>
  ),
  check: <path d="M20 6L9 17l-5-5" />,
  dash: <path d="M5 12h14" />,
  sparkle: <path d="M12 3l2 6.5L20.5 12 14 14l-2 7-2-7-6.5-2L10 9.5z" />,
  snorkel: (
    <>
      <circle cx="6.5" cy="15" r="3.5" />
      <circle cx="17.5" cy="15" r="3.5" />
      <path d="M10 15h4M8 15V9a2 2 0 012-2h4a2 2 0 012 2" />
    </>
  ),
  drone: (
    <>
      <rect x="4" y="10" width="16" height="4" rx="1" />
      <circle cx="4" cy="6" r="2" />
      <circle cx="20" cy="6" r="2" />
      <circle cx="4" cy="18" r="2" />
      <circle cx="20" cy="18" r="2" />
    </>
  ),
  facebook: <path d="M14 8h3V4h-3a4 4 0 00-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z" />,
  phone: (
    <path d="M5 3.5h3.5l1.5 4.5-2.2 1.4a11 11 0 006.3 6.3l1.4-2.2 4.5 1.5V19a1.5 1.5 0 01-1.5 1.5A16.5 16.5 0 013.5 5 1.5 1.5 0 015 3.5z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
} satisfies Record<string, ReactNode>;

export type LineIconName = keyof typeof PATHS;

export interface LineIconProps {
  name: LineIconName;
  className?: string;
}

export function LineIcon({ name, className }: LineIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cx("size-5 flex-none", className)}
    >
      {PATHS[name]}
    </svg>
  );
}
