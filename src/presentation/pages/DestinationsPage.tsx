import { SITE_INFO } from "@/data/content/siteInfo";
import { DestinationBlock } from "@/presentation/components/destinations/DestinationBlock";
import { PageHero } from "@/presentation/components/layout/PageHero";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { Container } from "@/presentation/components/ui/Container";
import { useDestinations } from "@/presentation/hooks/useDestinations";

export function DestinationsPage() {
  const { state, retry } = useDestinations();

  const _renderContent = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading destinations…" placeholders={2} />;
      case "error":
        return (
          <ErrorState
            title="We couldn't load our destinations"
            message={state.error.message}
            onRetry={retry}
          />
        );
      case "success":
        if (state.data.length === 0) {
          return (
            <EmptyState
              title="New destinations coming soon"
              message="We're updating this page. Message us and we'll tell you about Coron's best spots."
              action={
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="text-gold underline underline-offset-4"
                >
                  {SITE_INFO.email}
                </a>
              }
            />
          );
        }
        return state.data.map((destination, index) => (
          <DestinationBlock
            key={destination.id}
            destination={destination}
            isReversed={index % 2 === 1}
          />
        ));
    }
  };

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
        <Container>{_renderContent()}</Container>
      </section>
    </>
  );
}
