import { INCLUSIONS } from "@website/data/content/tourPackagesPage";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { LineIcon } from "@website/components/layout/LineIcon";

export function InclusionsStrip() {
  return (
    <section aria-label="Standard inclusions" className="pt-4">
      <Container>
        <Reveal className="rounded-3xl border border-gold/30 bg-linear-160 from-gold/8 to-ink-2 p-6 shadow-[0_20px_60px_rgb(0_0_0/0.45)] sm:p-10">
          <h2 className="mb-8 text-center font-sans text-xs font-semibold tracking-[0.22em] text-gold uppercase sm:text-sm">
            Standard Inclusions — Every Tour, Every Time
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 xl:grid-cols-8">
            {INCLUSIONS.map((item) => (
              <li
                key={item.label}
                className="flex flex-col items-center gap-3 rounded-2xl border border-gold/15 bg-white/3 px-3 py-5 text-center"
              >
                <span className="grid size-11 place-items-center rounded-xl border border-gold/35 bg-gold/8 text-gold">
                  <LineIcon name={item.icon} />
                </span>
                <span className="text-sm text-cream">{item.label}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
