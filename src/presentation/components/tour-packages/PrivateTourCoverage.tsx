import { PRIVATE_TOUR_EXCLUSIONS, PRIVATE_TOUR_INCLUSIONS } from "@/data/content/privateTourRates";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { PrivateToursSectionHeading } from "./PrivateToursSectionHeading";

const CHECK_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth={1.8}
    aria-hidden
    className="mt-1 size-4 flex-none stroke-gold"
  >
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const DASH_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth={1.8}
    aria-hidden
    className="mt-1 size-4 flex-none stroke-muted"
  >
    <path d="M5 12h14" />
  </svg>
);

/** What a private tour includes and what it doesn't. */
export function PrivateTourCoverage() {
  return (
    <section className="border-b border-hairline py-16 md:py-24 xl:py-32">
      <Container size="md">
        <PrivateToursSectionHeading title="What's covered on the day">
          We keep it simple: everything you need for a full day on the water is built into the rate,
          no surprise add-ons at the dock.
        </PrivateToursSectionHeading>

        <div className="grid gap-6 md:grid-cols-2 lg:gap-10">
          <Reveal className="rounded border border-hairline bg-charcoal px-8 py-8">
            <h3 className="mb-6 text-xl text-gold-pale italic">Inclusions</h3>
            <ul className="grid gap-4">
              {PRIVATE_TOUR_INCLUSIONS.map((item) => (
                <li key={item} className="flex items-start gap-4 text-linen">
                  {CHECK_ICON}
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={1} className="rounded border border-hairline px-8 py-8">
            <h3 className="mb-6 text-xl text-gold-pale italic">Not included</h3>
            <ul className="grid gap-4">
              {PRIVATE_TOUR_EXCLUSIONS.map(({ item, note }) => (
                <li key={item} className="flex items-start gap-4 text-muted">
                  {DASH_ICON}
                  <span>
                    {item}
                    {note && <span className="text-gold/85"> — {note}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
