import {
  PRIVATE_TOUR_EXCLUSIONS,
  PRIVATE_TOUR_INCLUSIONS,
} from "@shared/data/content/privateTourRates";
import { PRIVATE_TOUR_PERKS } from "@website/data/content/tourPackagesPage";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { LineIcon } from "@website/components/layout/LineIcon";
import { SectionTitle } from "@website/components/layout/SectionTitle";

const CARD = "rounded-2xl border p-8";
const CARD_TITLE = "mb-6 flex items-center gap-3 text-xl text-cream";
const CARD_ICON = "grid size-10 place-items-center rounded-xl border";

/* What a private tour includes, what it does not, and the extras. */
export function PrivateTourCoverage() {
  return (
    <section className="border-b border-hairline py-16 md:py-24 xl:py-28">
      <Container>
        <SectionTitle
          eyebrow="Good to Know"
          title={
            <>
              What&apos;s <em>covered</em> on the day
            </>
          }
          className="mb-12"
        >
          Everything you need for a full day on the water is built into the rate — no surprise
          add-ons at the dock.
        </SectionTitle>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className={`${CARD} border-gold/25 bg-white/3`}>
            <h3 className={CARD_TITLE}>
              <span className={`${CARD_ICON} border-gold/35 bg-gold/8 text-gold`}>
                <LineIcon name="check" />
              </span>
              Inclusions
            </h3>
            <ul className="grid gap-3">
              {PRIVATE_TOUR_INCLUSIONS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-linen">
                  <LineIcon name="check" className="mt-0.5 size-4 text-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={1} className={`${CARD} border-hairline`}>
            <h3 className={CARD_TITLE}>
              <span className={`${CARD_ICON} border-white/15 text-muted`}>
                <LineIcon name="dash" />
              </span>
              Not included
            </h3>
            <ul className="grid gap-3">
              {PRIVATE_TOUR_EXCLUSIONS.map(({ item, note }) => (
                <li key={item} className="flex items-start gap-3 text-sm text-muted">
                  <LineIcon name="dash" className="mt-0.5 size-4" />
                  <span>
                    {item}
                    {note && <span className="text-gold/85"> ({note})</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            delay={2}
            className={`${CARD} border-gold/40 bg-linear-160 from-gold/12 to-transparent to-70% md:col-span-2 lg:col-span-1`}
          >
            <h3 className={CARD_TITLE}>
              <span className={`${CARD_ICON} border-gold/35 bg-gold/8 text-gold`}>
                <LineIcon name="sparkle" />
              </span>
              Exclusive perks
            </h3>
            <ul className="grid gap-6">
              {PRIVATE_TOUR_PERKS.map((perk) => (
                <li key={perk.title} className="flex items-start gap-4">
                  <LineIcon name={perk.icon} className="mt-0.5 size-6 text-gold-pale" />
                  <div>
                    <h4 className="mb-1 font-sans text-base font-semibold text-cream">
                      {perk.title}
                    </h4>
                    <p className="text-sm text-muted">{perk.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
