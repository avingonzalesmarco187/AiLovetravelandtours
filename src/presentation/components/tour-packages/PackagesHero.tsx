import { PACKAGE_PROMISES, PACKAGE_STATS } from "@/data/content/tourPackagesPage";
import { cx } from "@/lib/classnames";
import { Container } from "@/presentation/components/ui/Container";
import { Eyebrow } from "@/presentation/components/ui/Eyebrow";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { JumpToPackagesButton } from "./JumpToPackagesButton";

const FLOAT_DELAY = ["[animation-delay:0s]", "[animation-delay:1.4s]", "[animation-delay:2.6s]"];

export function PackagesHero() {
  return (
    <section className="relative flex min-h-[82svh] items-center overflow-hidden bg-[radial-gradient(1000px_500px_at_80%_-10%,rgb(212_175_55/0.16),transparent_60%),radial-gradient(800px_500px_at_10%_110%,rgb(20_80_90/0.35),transparent_60%),linear-gradient(160deg,#0b0a08_0%,#15130d_45%,#0d1a1c_100%)]">
      {/* Gold dust */}
      <div
        aria-hidden
        className="absolute inset-[-20%] animate-drift bg-[radial-gradient(2px_2px_at_20%_30%,rgb(212_175_55/0.5),transparent_60%),radial-gradient(2px_2px_at_70%_20%,rgb(212_175_55/0.35),transparent_60%),radial-gradient(1.5px_1.5px_at_40%_70%,rgb(240_217_140/0.4),transparent_60%),radial-gradient(2px_2px_at_85%_60%,rgb(212_175_55/0.3),transparent_60%),radial-gradient(1.5px_1.5px_at_55%_45%,rgb(240_217_140/0.35),transparent_60%)]"
      />

      <Container className="relative z-10 grid items-center gap-16 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
        <Reveal>
          <Eyebrow>Coron · Palawan · Philippines</Eyebrow>
          <h1 className="mt-2 mb-6 text-4xl font-semibold text-cream sm:text-5xl">
            Signature Island <em className="text-gold">Tour Packages</em>
          </h1>
          <JumpToPackagesButton>Explore Tour Packages</JumpToPackagesButton>
          <dl className="mt-12 flex flex-wrap gap-8 sm:gap-10">
            {PACKAGE_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-xs tracking-[0.14em] text-muted uppercase">{stat.label}</dt>
                <dd className="font-serif text-3xl text-gold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {PACKAGE_PROMISES.map((promise, index) => (
            <div
              key={promise.title}
              className={cx(
                "min-h-32 animate-floaty rounded-2xl border border-gold/28 bg-linear-145 from-gold/10 to-ink-2/85 p-6 shadow-[0_20px_60px_rgb(0_0_0/0.5)] backdrop-blur-sm",
                FLOAT_DELAY[index],
                index === 1 && "lg:ml-8",
              )}
            >
              <h3 className="mb-2 text-lg text-gold">{promise.title}</h3>
              <p className="text-sm text-muted">{promise.description}</p>
            </div>
          ))}
        </div>
      </Container>

      <span
        aria-hidden
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 animate-floaty text-xs tracking-[0.3em] text-gold uppercase opacity-80 [animation-duration:3s]"
      >
        Scroll ▾
      </span>
    </section>
  );
}
