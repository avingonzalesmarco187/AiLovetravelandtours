import type { ReactNode } from "react";
import { cx } from "@shared/lib/classnames";
import { Reveal } from "@shared/components/ui/Reveal";

export interface SectionTitleProps {
  eyebrow: string;
  /* Wrap the highlighted words in <em> to show them in italic gold. */
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}

/* Gold eyebrow with a short line, a serif heading and an optional intro paragraph. */
export function SectionTitle({
  eyebrow,
  title,
  children,
  align = "left",
  as: Heading = "h2",
  className,
}: SectionTitleProps) {
  const isCentered = align === "center";
  return (
    <Reveal className={cx("max-w-2xl", isCentered && "mx-auto text-center", className)}>
      <p
        className={cx(
          "mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.28em] text-gold uppercase",
          isCentered && "justify-center",
        )}
      >
        <span aria-hidden className="h-px w-10 bg-gold" />
        {eyebrow}
        {isCentered && <span aria-hidden className="h-px w-10 bg-gold" />}
      </p>
      <Heading className="text-4xl leading-tight font-semibold text-cream md:text-5xl [&_em]:text-gold">
        {title}
      </Heading>
      {children && <p className="mt-4 text-base text-muted md:text-lg">{children}</p>}
    </Reveal>
  );
}
