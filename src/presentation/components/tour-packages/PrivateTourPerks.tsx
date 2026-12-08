import type { ReactNode } from "react";
import { PRIVATE_TOUR_PERKS } from "@/data/content/tourPackagesPage";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { PrivateToursSectionHeading } from "./PrivateToursSectionHeading";

type PerkIcon = (typeof PRIVATE_TOUR_PERKS)[number]["icon"];

const ICONS: Record<PerkIcon, ReactNode> = {
  snorkel: (
    <>
      <circle cx="6.5" cy="15" r="3.5" />
      <circle cx="17.5" cy="15" r="3.5" />
      <path d="M10 15h4M8 15V9a2 2 0 012-2h4a2 2 0 012 2" />
    </>
  ),
  drone: (
    <>
      <rect x="4" y="10" width="16" height="4" rx="1" />
      <circle cx="4" cy="6" r="2" />
      <circle cx="20" cy="6" r="2" />
      <circle cx="4" cy="18" r="2" />
      <circle cx="20" cy="18" r="2" />
    </>
  ),
};

export function PrivateTourPerks() {
  return (
    <section className="border-b border-hairline py-16 md:py-24 xl:py-32">
      <Container size="md">
        <PrivateToursSectionHeading title="Exclusive perks">
          Two small touches that make a private tour feel like the treat it should be.
        </PrivateToursSectionHeading>

        <div className="grid gap-6 md:grid-cols-2 lg:gap-10">
          {PRIVATE_TOUR_PERKS.map((perk, index) => (
            <Reveal
              key={perk.title}
              delay={index}
              className="flex items-start gap-6 rounded border border-gold-dim bg-linear-160 from-gold-muted/7 to-transparent to-60% p-8"
            >
              <div className="grid size-12 flex-none place-items-center rounded-full border border-gold-dim">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth={1.6}
                  aria-hidden
                  className="size-6 stroke-gold-pale"
                >
                  {ICONS[perk.icon]}
                </svg>
              </div>
              <div>
                <h4 className="mb-2 text-lg font-semibold text-gold-pale italic">{perk.title}</h4>
                <p className="text-sm text-muted">{perk.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
