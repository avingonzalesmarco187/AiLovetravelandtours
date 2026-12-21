import { HomeHero } from "@website/components/home/HomeHero";
import { PopularPackages } from "@website/components/home/PopularPackages";
import { WhyChooseUs } from "@website/components/home/WhyChooseUs";
import { PageMeta } from "@website/components/layout/PageMeta";
import { BookNowBand } from "@website/components/tour-packages/BookNowBand";

export function HomePage() {
  return (
    <div className="bg-ink">
      <PageMeta description="AiLove Travel and Tours offers premium Coron, Palawan travel experiences with breathtaking island destinations, luxury branding, and unforgettable adventures." />
      <HomeHero />
      <WhyChooseUs />
      <PopularPackages />
      <BookNowBand />
    </div>
  );
}
