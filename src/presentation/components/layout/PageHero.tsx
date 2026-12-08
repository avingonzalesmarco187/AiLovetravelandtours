import type { ReactNode } from "react";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";

export interface PageHeroProps {
  title: ReactNode;
  children: ReactNode;
}

/** Title band at the top of the inner pages (About, Destinations, Contact). */
export function PageHero({ title, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden pt-24 pb-16 md:pt-32">
      <Container>
        <Reveal>
          <h1 className="mb-4 text-4xl font-bold text-gold sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="max-w-3xl text-lg text-sand">{children}</p>
        </Reveal>
      </Container>
    </section>
  );
}
