import type { HTMLAttributes } from "react";
import { cx } from "@shared/lib/classnames";

type PillVariant = "gold" | "sea" | "dark";
type PillSize = "sm" | "md";

export type PillProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: PillVariant;
  size?: PillSize;
};

const VARIANT: Record<PillVariant, string> = {
  gold: "border-gold/28 bg-gold/6 text-gold-light hover:bg-gold/16",
  sea: "border-aqua/25 bg-turquoise/12 text-sand",
  dark: "border-gold/30 bg-ink/55 text-cream hover:-translate-y-0.5 hover:border-gold hover:bg-gold/14",
};

const SIZE: Record<PillSize, string> = {
  sm: "px-4 py-1 text-xs",
  md: "px-4 py-2 text-sm",
};

/* Rounded tag for highlights, features and inclusions. */
export function Pill({ variant = "gold", size = "md", className, ...props }: PillProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-full border transition-all duration-200 ease-luxe",
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...props}
    />
  );
}
