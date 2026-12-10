import type { HTMLAttributes } from "react";
import { cx } from "@shared/lib/classnames";

type EyebrowVariant = "pill" | "plain";

export type EyebrowProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: EyebrowVariant;
};

const VARIANT: Record<EyebrowVariant, string> = {
  pill: "rounded-full border border-gold/35 bg-gold/6 px-6 py-2 text-xs font-semibold tracking-[0.32em] text-gold",
  plain: "text-sm tracking-[0.2em] text-gold-soft",
};

/* Small uppercase label that sits above a heading. */
export function Eyebrow({ variant = "pill", className, ...props }: EyebrowProps) {
  return (
    <span className={cx("mb-4 inline-block uppercase", VARIANT[variant], className)} {...props} />
  );
}
