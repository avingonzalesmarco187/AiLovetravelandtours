import { ROUTES } from "@website/data/content/navigation";
import { HOME_STATS } from "@website/data/content/homeHighlights";
import { assetUrl } from "@shared/lib/assetUrl";
import { AppLinkButton } from "@shared/components/ui/AppLinkButton";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { HeroReviews } from "@website/components/reviews/HeroReviews";

export function HomeHero() {
  return (
    <section className="relative overflow-clip">
      <img
        fetchPriority="high"
        decoding="async"
        src={assetUrl("images/home/coron-island-drone-view.jpg")}
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-cover"
      />
      {/* Darkens the photo, more on the left where the text sits. */}
      <div aria-hidden className="absolute inset-0 bg-linear-90 from-ink/92 via-ink/70 to-ink/45" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ink to-transparent"
      />

      <Container className="relative z-10 grid items-center gap-12 pt-12 pb-20 lg:grid-cols-2 lg:pt-16 lg:pb-24 xl:gap-16">
        <Reveal className="max-w-2xl">
          <p className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-[0.28em] text-gold uppercase">
            <span aria-hidden className="h-px w-10 bg-gold" />
            Luxury Island Travel Experience
          </p>
          <h1 className="mb-6 text-5xl leading-[1.08] font-semibold text-cream sm:text-6xl xl:text-7xl">
            Discover Paradise in <em className="text-gold">Coron, Palawan</em>
          </h1>
          <p className="mb-8 max-w-xl text-lg text-gray-200">
            Experience crystal-clear lakes, hidden lagoons, vibrant coral reefs, and unforgettable
            island adventures with AiLove Travel and Tours.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <AppLinkButton to={ROUTES.tourPackages} size="lg">
              Explore Tour Packages
            </AppLinkButton>
            <AppLinkButton to={ROUTES.contactUs} variant="light" size="lg">
              Contact Us
            </AppLinkButton>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/12 pt-8">
            {HOME_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-muted sm:text-sm">{stat.label}</dt>
                <dd className="font-serif text-2xl text-gold sm:text-3xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal
          effect="right"
          delay={2}
          className="w-full max-w-2xl justify-self-center lg:max-w-none"
        >
          <HeroReviews />
        </Reveal>
      </Container>
    </section>
  );
}
