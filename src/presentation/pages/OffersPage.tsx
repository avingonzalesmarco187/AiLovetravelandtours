import type { ReactNode } from "react";
import { offersOfKind } from "@/domain/entities/Offer";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { ExtraServiceCard } from "@/presentation/components/offers/ExtraServiceCard";
import { FerryTicketCard } from "@/presentation/components/offers/FerryTicketCard";
import { OffersHero } from "@/presentation/components/offers/OffersHero";
import { OffersSectionHeading } from "@/presentation/components/offers/OffersSectionHeading";
import { VanOfferCard } from "@/presentation/components/offers/VanOfferCard";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { Container } from "@/presentation/components/ui/Container";
import { ParallaxBackground } from "@/presentation/components/ui/ParallaxBackground";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { useOffers } from "@/presentation/hooks/useOffers";

const FERRY_BACKGROUND =
  "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1920&q=80";

export function OffersPage() {
  const { state, retry } = useOffers();
  const offers = state.status === "success" ? state.data : [];
  const vans = offersOfKind(offers, "van");
  const ferries = offersOfKind(offers, "ferry");
  const extras = offersOfKind(offers, "extra");
  const isLoading = state.status === "loading" || state.status === "idle";

  /** A section's cards; while loading a placeholder. Sections with no offers are hidden. */
  const sectionBody = (count: number, cards: ReactNode): ReactNode =>
    isLoading ? <LoadingState label="Loading offers…" placeholders={2} /> : count > 0 && cards;

  return (
    <div className="bg-onyx text-pearl">
      <PageMeta
        title="Offers"
        description="Van transfers, fast ferry tickets, hotel booking, massage and motorcycle rental in Coron, Palawan from AiLove Travel and Tours."
      />
      <OffersHero />

      <section className="py-16 md:py-28 xl:py-32">
        <Container>
          <OffersSectionHeading eyebrow="Our Offers" title="Van" highlight="Transportation">
            Comfortable, air-conditioned rides between Francisco B. Reyes Airport and Coron Town —
            driven by professionals who know the island best.
          </OffersSectionHeading>
          {state.status === "error" ? (
            <ErrorState
              title="We couldn't load our offers"
              message={state.error.message}
              onRetry={retry}
            />
          ) : (
            sectionBody(
              vans.length,
              <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
                {vans.map((offer, index) => (
                  <VanOfferCard key={offer.id} offer={offer} delay={index} />
                ))}
              </div>,
            )
          )}
        </Container>
      </section>

      {(isLoading || ferries.length > 0) && (
        <section className="relative overflow-hidden bg-onyx-2 py-16 md:py-28 xl:py-32">
          <ParallaxBackground image={FERRY_BACKGROUND} speed={0.2} />
          <div aria-hidden className="absolute inset-0 bg-onyx/86" />
          <Container className="relative z-10">
            <OffersSectionHeading
              eyebrow="Ticketing Services"
              title="Fast Ferry"
              highlight="Tickets"
            >
              Sail between two of the Philippines&apos; most breathtaking destinations in speed and
              comfort.
            </OffersSectionHeading>
            {sectionBody(
              ferries.length,
              <div className="space-y-8">
                {ferries.map((ferry, index) => (
                  <FerryTicketCard key={ferry.id} ferry={ferry} delay={index} />
                ))}
              </div>,
            )}
          </Container>
        </section>
      )}

      {(isLoading || extras.length > 0) && (
        <section className="py-16 md:py-28 xl:py-32">
          <Container>
            <OffersSectionHeading eyebrow="Beyond the Ride" title="Extra" highlight="Services">
              Everything you need for a seamless Coron experience — arranged for you, effortlessly.
            </OffersSectionHeading>
            {sectionBody(
              extras.length,
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10 2xl:gap-12">
                {extras.map((service, index) => (
                  <ExtraServiceCard key={service.id} service={service} delay={index} />
                ))}
              </div>,
            )}
          </Container>
        </section>
      )}

      <section className="pt-8 pb-24 md:pb-32 xl:pb-40">
        <Container>
          <Reveal
            effect="zoom"
            className="rounded-3xl border border-gold/18 bg-white/3 bg-[radial-gradient(ellipse_at_top,rgb(212_175_55/0.1),transparent_60%)] px-6 py-16 text-center shadow-[0_10px_40px_rgb(0_0_0/0.45)] backdrop-blur-lg sm:px-10"
          >
            <h2 className="mb-4 text-3xl font-semibold text-white sm:text-4xl">
              Your Coron Adventure <span className="text-gold-gradient">Starts Here</span>
            </h2>
            <p className="mx-auto max-w-lg font-light text-gray-400">
              Reliable rides. Effortless tickets. Unforgettable memories. Let us take care of the
              journey — so you can enjoy the destination.
            </p>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
