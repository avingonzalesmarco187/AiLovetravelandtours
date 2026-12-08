import type { ReactNode } from "react";
import { Reveal } from "@/presentation/components/ui/Reveal";

export interface PrivateToursSectionHeadingProps {
  title: string;
  children: ReactNode;
}

/** Italic, left-aligned heading used by the private-tour sections. */
export function PrivateToursSectionHeading({ title, children }: PrivateToursSectionHeadingProps) {
  return (
    <Reveal className="mb-12 max-w-[60ch]">
      <h2 className="text-3xl font-medium text-cream italic md:text-4xl">{title}</h2>
      <p className="mt-4 text-muted">{children}</p>
    </Reveal>
  );
}
