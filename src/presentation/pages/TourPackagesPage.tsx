import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { BookingTerms } from "@/presentation/components/tour-packages/BookingTerms";
import { BookNowBand } from "@/presentation/components/tour-packages/BookNowBand";
import { CoronIntro } from "@/presentation/components/tour-packages/CoronIntro";
import { GuestMemories } from "@/presentation/components/tour-packages/GuestMemories";
import { InclusionsStrip } from "@/presentation/components/tour-packages/InclusionsStrip";
import { PackagesHero } from "@/presentation/components/tour-packages/PackagesHero";
import { PackagesSection } from "@/presentation/components/tour-packages/PackagesSection";
import { PrivateTourCoverage } from "@/presentation/components/tour-packages/PrivateTourCoverage";
import { PrivateTourPerks } from "@/presentation/components/tour-packages/PrivateTourPerks";
import { PrivateToursCarousel } from "@/presentation/components/tour-packages/PrivateToursCarousel";

export function TourPackagesPage() {
  return (
    <div className="bg-ink">
      <PageMeta
        title="Tour Packages"
        description="Book premium Coron, Palawan island tours with AiLove Travel & Tours. Coron Island Tours A & B, Super Ultimate Tour, Calauit Safari, Island Escapes and more — with hotel pick-up, licensed guides, lunch and snacks included."
      />
      <PackagesHero />
      <InclusionsStrip />
      <CoronIntro />
      <PackagesSection />
      <div className="bg-ink">
        <PrivateToursCarousel />
        <PrivateTourCoverage />
        <PrivateTourPerks />
      </div>
      <GuestMemories />
      <BookNowBand />
      <BookingTerms />
    </div>
  );
}
