import { EXTRA_SERVICES, VAN_OFFERS } from "@/data/content/offers";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { ExtraServiceCard } from "@/presentation/components/offers/ExtraServiceCard";
import { FerryTicketCard } from "@/presentation/components/offers/FerryTicketCard";
import { OffersHero } from "@/presentation/components/offers/OffersHero";
import { OffersSectionHeading } from "@/presentation/components/offers/OffersSectionHeading";
import { VanOfferCard } from "@/presentation/components/offers/VanOfferCard";
import { Container } from "@/presentation/components/ui/Container";
import { ParallaxBackground } from "@/presentation/components/ui/ParallaxBackground";
import { Reveal } from "@/presentation/components/ui/Reveal";

const FERRY_BACKGROUND =
  "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1920&q=80";

export function OffersPage() {
  return (
    <div className="bg-onyx text-pearl">
      <PageMeta
        title="Offers"
        description="Van transfers, fast ferry tickets, hotel booking, massage and motorcycle rental in Coron, Palawan from AiLove Travel and Tours."
      />
      <OffersHero />

      <section className="py-16 md:py-28">
        <Container>
          <OffersSectionHeading eyebrow="Our Offers" title="Van" highlight="Transportation">
            Comfortable, air-conditioned rides between Francisco B. Reyes Airport and Coron Town —
            driven by professionals who know the island best.
          </OffersSectionHeading>
          <div className="grid gap-8 md:grid-cols-2">
            {VAN_OFFERS.map((offer, index) => (
              <VanOfferCard key={offer.title} offer={offer} delay={index} />
            ))}
          </div>
        </Container>
      </section>

      <section className="relative overflow-hidden bg-onyx-2 py-16 md:py-28">
        <ParallaxBackground image={FERRY_BACKGROUND} speed={0.2} />
        <div aria-hidden className="absolute inset-0 bg-onyx/86" />
        <Container className="relative z-10">
          <OffersSectionHeading eyebrow="Ticketing Services" title="Fast Ferry" highlight="Tickets">
            Sail between two of the Philippines&apos; most breathtaking destinations in speed and
            comfort.
          </OffersSectionHeading>
          <FerryTicketCard />
        </Container>
      </section>

      <section className="py-16 md:py-28">
        <Container>
          <OffersSectionHeading eyebrow="Beyond the Ride" title="Extra" highlight="Services">
            Everything you need for a seamless Coron experience — arranged for you, effortlessly.
          </OffersSectionHeading>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {EXTRA_SERVICES.map((service, index) => (
              <ExtraServiceCard key={service.title} service={service} delay={index} />
            ))}
          </div>
        </Container>
      </section>

      <section className="pt-8 pb-24 md:pb-32">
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
