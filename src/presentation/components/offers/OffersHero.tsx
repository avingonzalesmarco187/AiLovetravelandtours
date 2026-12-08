import { assetUrl } from "@/lib/assetUrl";
import { Container } from "@/presentation/components/ui/Container";
import { ParallaxBackground } from "@/presentation/components/ui/ParallaxBackground";
import { Reveal } from "@/presentation/components/ui/Reveal";

const ORB = "pointer-events-none absolute z-[1] animate-orb rounded-full opacity-35 blur-[60px]";

export function OffersHero() {
  return (
    <section className="relative flex min-h-svh items-center justify-center overflow-hidden text-center">
      <ParallaxBackground image={assetUrl("images/offers/van-offers-hero.jpg")} speed={0.35} />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-180 from-ink/75 via-ink/55 via-45% to-ink/92"
      />

      <span
        aria-hidden
        className={`${ORB} top-[12%] left-[6%] size-64 bg-[radial-gradient(circle,rgb(212_175_55/0.55),transparent_70%)]`}
      />
      <span
        aria-hidden
        className={`${ORB} right-[4%] bottom-[8%] size-80 bg-[radial-gradient(circle,rgb(212_175_55/0.35),transparent_70%)] [animation-delay:-4s]`}
      />
      <span
        aria-hidden
        className={`${ORB} top-[55%] left-[70%] size-48 bg-[radial-gradient(circle,rgb(240_214_136/0.4),transparent_70%)] [animation-delay:-8s]`}
      />

      <Container size="md" className="relative z-10 py-24">
        <Reveal effect="fade">
          <p className="mb-6 text-xs tracking-[0.45em] text-gold-light uppercase">
            Coron Luxe Travel
          </p>
        </Reveal>
        <Reveal delay={1}>
          <h1 className="mb-6 text-4xl font-semibold text-white sm:text-5xl lg:text-6xl">
            Premium Transportation &amp; Travel Services
            <br />
            <span className="text-gold-gradient">in Coron, Palawan</span>
          </h1>
        </Reveal>
        <Reveal delay={2}>
          <p className="mx-auto max-w-2xl text-base font-light text-gray-300 sm:text-lg">
            Begin your island adventure the moment you land. Choose reliable, comfortable, and
            affordable transportation and travel services — from airport transfers in luxury vans to
            fast ferry tickets and curated island experiences. Travel Coron the elegant way.
          </p>
        </Reveal>
      </Container>

      <Reveal
        effect="fade"
        delay={4}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span
          aria-hidden
          className="h-12 w-px origin-top animate-scroll-cue bg-linear-to-b from-gold to-transparent"
        />
        <span className="text-[0.65rem] tracking-[0.4em] text-gray-400 uppercase">Scroll</span>
      </Reveal>
    </section>
  );
}
