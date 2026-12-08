import type { HTMLAttributes } from "react";
import { cx } from "@/lib/classnames";

type ContainerSize = "md" | "lg";

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize;
};

const SIZE: Record<ContainerSize, string> = {
  /** Up to 1600px: text-heavy sections, so lines don't get too long on huge screens. */
  md: "max-w-site-narrow",
  /** The full site width (90% of the screen), shared with the header and footer. */
  lg: "max-w-site",
};

/** Side padding: 5% of the screen width on each side. Shared by everything that lines up with the page edge. */
export const CONTAINER_GUTTER = "px-[5vw]";

/** Centers content with consistent side padding on every screen size. */
export function Container({ size = "lg", className, ...props }: ContainerProps) {
  return (
    <div className={cx("mx-auto w-full", CONTAINER_GUTTER, SIZE[size], className)} {...props} />
  );
}
