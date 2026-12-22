import { PageMeta } from "@website/components/layout/PageMeta";
import { BookingTerms } from "@website/components/tour-packages/BookingTerms";
import { BookNowBand } from "@website/components/tour-packages/BookNowBand";
import { InclusionsStrip } from "@website/components/tour-packages/InclusionsStrip";
import { PackagesHero } from "@website/components/tour-packages/PackagesHero";
import { PackagesSection } from "@website/components/tour-packages/PackagesSection";
import { PrivateTourCoverage } from "@website/components/tour-packages/PrivateTourCoverage";
import { PrivateToursCarousel } from "@website/components/tour-packages/PrivateToursCarousel";

export function TourPackagesPage() {
  return (
    <div className="bg-ink">
      <PageMeta
        title="Tour Packages"
        description="Book premium Coron, Palawan island tours with AiLove Travel & Tours. Coron Island Tours A & B, Super Ultimate Tour, Calauit Safari, Island Escapes and more — with hotel pick-up, licensed guides, lunch and snacks included."
      />
      <PackagesHero />
      <InclusionsStrip />
      <PackagesSection />
      <PrivateToursCarousel />
      <PrivateTourCoverage />
      <BookingTerms />
      <BookNowBand />
    </div>
  );
}
