import { PACKAGE_STATS } from "@website/data/content/tourPackagesPage";
import { Container } from "@shared/components/ui/Container";
import { Eyebrow } from "@shared/components/ui/Eyebrow";
import { Reveal } from "@shared/components/ui/Reveal";

export function PackagesHero() {
  return (
    <section
      data-keep-colors
      className="relative overflow-hidden bg-[radial-gradient(1000px_500px_at_80%_-10%,rgb(212_175_55/0.16),transparent_60%),radial-gradient(800px_500px_at_10%_110%,rgb(20_80_90/0.35),transparent_60%),linear-gradient(160deg,#0b0a08_0%,#15130d_45%,#0d1a1c_100%)]"
    >
      {/* Gold dust */}
      <div
        aria-hidden
        className="absolute inset-[-20%] animate-drift bg-[radial-gradient(2px_2px_at_20%_30%,rgb(212_175_55/0.5),transparent_60%),radial-gradient(2px_2px_at_70%_20%,rgb(212_175_55/0.35),transparent_60%),radial-gradient(1.5px_1.5px_at_40%_70%,rgb(240_217_140/0.4),transparent_60%),radial-gradient(2px_2px_at_85%_60%,rgb(212_175_55/0.3),transparent_60%),radial-gradient(1.5px_1.5px_at_55%_45%,rgb(240_217_140/0.35),transparent_60%)]"
      />

      <Container className="relative z-10 py-20 text-center md:py-28">
        <Reveal className="mx-auto max-w-3xl">
          <Eyebrow>Coron · Palawan · Philippines</Eyebrow>
          <h1 className="mt-2 mb-6 text-5xl leading-tight font-semibold text-cream sm:text-6xl">
            Signature Island <em className="text-gold">Tour Packages</em>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted">
            Affordable packages with premium service. Every rate is per person and already includes
            hotel transfers, entrance fees, a licensed guide and boat — no hidden charges.
          </p>
        </Reveal>

        <Reveal delay={1}>
          <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-y-8 sm:grid-cols-4 sm:divide-x sm:divide-gold/20">
            {PACKAGE_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1 px-4">
                <dt className="text-xs tracking-[0.14em] text-muted uppercase">{stat.label}</dt>
                <dd className="font-serif text-3xl text-gold md:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
