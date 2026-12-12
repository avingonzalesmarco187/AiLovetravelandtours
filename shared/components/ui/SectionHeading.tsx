import type { ReactNode } from "react";
import { cx } from "@shared/lib/classnames";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";

type HeadingAlign = "center" | "left";
type HeadingTone = "gold" | "cream";

export interface SectionHeadingProps {
  title: ReactNode;
  eyebrow?: string;
  subtitle?: ReactNode;
  align?: HeadingAlign;
  tone?: HeadingTone;
  /* Thin gold line under the title. */
  withDivider?: boolean;
  className?: string;
}

const ALIGN: Record<HeadingAlign, string> = {
  center: "mx-auto text-center",
  left: "text-left",
};

const TONE: Record<HeadingTone, string> = {
  gold: "uppercase tracking-wide text-gold",
  cream: "text-cream [&_em]:text-gold",
};

export function SectionHeading({
  title,
  eyebrow,
  subtitle,
  align = "center",
  tone = "cream",
  withDivider = false,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal className={cx("mb-12 max-w-3xl", ALIGN[align], className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={cx("mb-4 text-4xl font-semibold md:text-5xl", TONE[tone])}>{title}</h2>
      {withDivider && (
        <div className="mx-auto my-6 h-0.5 w-16 bg-linear-90 from-transparent via-gold to-transparent" />
      )}
      {subtitle && <p className="text-base text-muted md:text-lg">{subtitle}</p>}
    </Reveal>
  );
}
