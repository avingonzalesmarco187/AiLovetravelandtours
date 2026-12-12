import type { HTMLAttributes } from "react";
import { cx } from "@shared/lib/classnames";

type ContainerSize = "md" | "lg";

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize;
};

const SIZE: Record<ContainerSize, string> = {
  /* Limited to 1600px for text-heavy sections, so lines stay readable on large screens. */
  md: "max-w-site-narrow",
  /* Full site width (90% of the screen), matching the header and footer. */
  lg: "max-w-site",
};

/* 5% padding on each side. All content aligned with the page edge uses this. */
export const CONTAINER_GUTTER = "px-[5vw]";

/* Centers content with consistent side padding on every screen size. */
export function Container({ size = "lg", className, ...props }: ContainerProps) {
  return (
    <div className={cx("mx-auto w-full", CONTAINER_GUTTER, SIZE[size], className)} {...props} />
  );
}
