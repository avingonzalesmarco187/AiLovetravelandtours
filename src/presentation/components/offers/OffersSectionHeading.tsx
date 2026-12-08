import type { ReactNode } from "react";
import { Reveal } from "@/presentation/components/ui/Reveal";

export interface OffersSectionHeadingProps {
  eyebrow: string;
  title: string;
  highlight: string;
  children: ReactNode;
}

/** Heading style used on the Offers page: small eyebrow, title with a gold word, short intro. */
export function OffersSectionHeading({
  eyebrow,
  title,
  highlight,
  children,
}: OffersSectionHeadingProps) {
  return (
    <Reveal className="mx-auto mb-16 max-w-2xl text-center">
      <p className="mb-4 text-xs tracking-[0.4em] text-gold uppercase">{eyebrow}</p>
      <h2 className="mb-4 text-3xl font-semibold text-white sm:text-4xl">
        {title} <span className="text-gold-gradient">{highlight}</span>
      </h2>
      <p className="font-light text-gray-400">{children}</p>
    </Reveal>
  );
}
