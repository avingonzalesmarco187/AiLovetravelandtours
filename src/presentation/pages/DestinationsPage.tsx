import { DESTINATIONS } from "@/data/content/destinations";
import { DestinationBlock } from "@/presentation/components/destinations/DestinationBlock";
import { PageHero } from "@/presentation/components/layout/PageHero";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { Container } from "@/presentation/components/ui/Container";

export function DestinationsPage() {
  return (
    <>
      <PageMeta
        title="Destinations"
        description="Explore the top destinations in Coron including Kayangan Lake, Barracuda Lake, Twin Lagoon, Siete Pecados Marine Park, and beautiful Coron beaches."
      />
      <PageHero title="Explore Coron's Most Beautiful Destinations">
        From iconic lakes and hidden lagoons to coral-rich snorkeling spots and serene beaches,
        Coron offers unforgettable scenery at every stop.
      </PageHero>

      <section className="pb-8 md:pb-16">
        <Container>
          {DESTINATIONS.map((destination, index) => (
            <DestinationBlock
              key={destination.name}
              destination={destination}
              isReversed={index % 2 === 1}
            />
          ))}
        </Container>
      </section>
    </>
  );
}
