import type { HTMLAttributes } from "react";
import { cx } from "@/lib/classnames";

type ContainerSize = "md" | "lg";

export type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize;
};

const SIZE: Record<ContainerSize, string> = {
  md: "max-w-5xl",
  lg: "max-w-6xl",
};

/** Centers content with consistent side padding on every screen size. */
export function Container({ size = "lg", className, ...props }: ContainerProps) {
  return (
    <div className={cx("mx-auto w-full px-4 sm:px-6 lg:px-8", SIZE[size], className)} {...props} />
  );
}
