import { ROUTES } from "@/data/content/navigation";
import { SITE_INFO } from "@/data/content/siteInfo";
import { AppLinkButton } from "@/presentation/components/ui/AppLinkButton";
import { Container } from "@/presentation/components/ui/Container";
import { Eyebrow } from "@/presentation/components/ui/Eyebrow";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { HeroReviews } from "@/presentation/components/reviews/HeroReviews";

const WAVE =
  "absolute bottom-0 left-0 h-28 w-[200%] bg-[radial-gradient(circle_at_50%_0,rgb(85_230_193/0.18),transparent_60%)]";

export function HomeHero() {
  return (
    <section className="relative grid min-h-[92svh] items-center overflow-clip md:min-h-svh">
      <div
        aria-hidden
        className="absolute inset-0 scale-105 bg-linear-180 from-black/42 to-black/62"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-deep-sea to-transparent"
      />

      <Container className="relative z-10 grid items-center gap-12 py-16 lg:grid-cols-2 xl:gap-16">
        <Reveal className="max-w-3xl">
          <Eyebrow variant="plain">Luxury Island Travel Experience</Eyebrow>
          <h1 className="mb-4 text-5xl leading-[1.06] font-bold text-white sm:text-6xl lg:text-7xl">
            Discover Paradise in Coron, Palawan
          </h1>
          <p className="mb-4 max-w-2xl text-lg text-gray-100">
            Experience crystal-clear lakes, hidden lagoons, vibrant coral reefs, and unforgettable
            island adventures with AiLove Travel and Tours.
          </p>
          <p className="mb-8 font-bold text-gold">
            {SITE_INFO.name} - {SITE_INFO.tagline}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <AppLinkButton to={ROUTES.tourPackages} size="lg">
              Explore Tour Packages
            </AppLinkButton>
            <AppLinkButton to={ROUTES.contactUs} variant="light" size="lg">
              Contact Us
            </AppLinkButton>
          </div>
        </Reveal>

        <Reveal
          effect="right"
          delay={2}
          className="w-full max-w-2xl justify-self-center lg:max-w-none"
        >
          <HeroReviews />
        </Reveal>
      </Container>

      <div aria-hidden className={`${WAVE} animate-wave opacity-30`} />
      <div aria-hidden className={`${WAVE} bottom-2 animate-wave-slow opacity-16`} />
    </section>
  );
}
