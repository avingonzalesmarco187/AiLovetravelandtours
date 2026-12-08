import { PRIVATE_TOUR_RATES } from "@/data/content/privateTourRates";
import { GROUP_SIZES } from "@/domain/entities/PrivateTourRate";
import { cx } from "@/lib/classnames";
import { formatPeso } from "@/lib/formatPeso";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { PrivateToursSectionHeading } from "./PrivateToursSectionHeading";

const BEST_VALUE_TAG = (
  <span className="ml-2 inline-block rounded-full border border-gold-dark px-2 text-[0.68rem] tracking-wide text-gold not-italic">
    Best value
  </span>
);

/**
 * Private tour rates. A real table on tablets and up;
 * on phones each row becomes a card with "group size → price" lines.
 */
export function PrivateToursTable() {
  return (
    <section id="private-tours" className="border-b border-hairline py-16 md:py-24">
      <Container size="md">
        <PrivateToursSectionHeading title="Coron private tours & rates">
          All rates are in Philippine pesos, per person, and drop as your group grows. Pick a route
          below or ask us to build a custom day around your must-sees.
        </PrivateToursSectionHeading>

        <Reveal className="md:overflow-x-auto md:rounded md:border md:border-hairline">
          <table className="w-full border-collapse text-sm md:text-base">
            <caption className="mb-4 text-left text-sm text-muted">
              Per-person rate by group size
            </caption>
            <thead className="hidden md:table-header-group">
              <tr className="bg-linear-180 from-gold-pale to-gold-muted text-ink">
                <th scope="col" className="px-4 py-4 text-left text-sm font-medium tracking-wide">
                  Tour
                </th>
                {GROUP_SIZES.map((size) => (
                  <th
                    key={size}
                    scope="col"
                    className="px-4 py-4 text-center text-sm font-medium tracking-wide"
                  >
                    {size}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {PRIVATE_TOUR_RATES.map((row) => (
                <tr
                  key={row.tour}
                  className="mb-4 block rounded border border-hairline bg-charcoal px-6 py-4 transition-colors md:mb-0 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0 md:hover:bg-gold-muted/5"
                >
                  <th
                    scope="row"
                    className={cx(
                      "mb-2 block border-b border-hairline pb-2 text-left font-serif text-lg font-medium italic md:mb-0 md:table-cell md:px-4 md:py-4 md:font-sans md:text-base md:not-italic",
                      row.isBestValue ? "text-gold-pale" : "text-cream",
                    )}
                  >
                    {row.tour}
                    {row.isBestValue && BEST_VALUE_TAG}
                  </th>
                  {GROUP_SIZES.map((size) => (
                    <td
                      key={size}
                      className="flex justify-between py-1 text-parchment tabular-nums md:table-cell md:px-4 md:py-4 md:text-center"
                    >
                      <span className="text-sm text-muted md:hidden">{size}</span>
                      {formatPeso(row.ratesPerPax[size])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        <p className="mt-6 text-sm text-muted">
          The Ultimate Tour is our most-booked route — it combines the reef life of Reef &amp;
          Wrecks with Coron Island&apos;s signature lagoons in one full day.
        </p>
      </Container>
    </section>
  );
}
