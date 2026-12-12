import type { BookingTotal, PricedTourBooking } from "@website/domain/entities/Booking";
import { formatBookingTotal } from "@website/domain/use-cases/summarizeBooking";
import { formatPeso } from "@shared/lib/formatPeso";

export interface BookingTotalCardProps {
  tours: readonly PricedTourBooking[];
  guestCount: number;
  total: BookingTotal;
}

const CARD_LABEL = "text-xs tracking-[0.16em] text-muted uppercase";

/* Live total with one line per tour and the guest count on the right. */
export function BookingTotalCard({ tours, guestCount, total }: BookingTotalCardProps) {
  const formattedTotal = formatBookingTotal(total);
  const guestLabel = `${guestCount} guest${guestCount === 1 ? "" : "s"}`;

  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-gold/35 bg-gold/8 px-6 py-4">
      <div aria-live="polite" className="min-w-48 flex-1">
        <p className={CARD_LABEL}>Total Amount</p>
        {/* key restarts the bump animation whenever the total changes */}
        <p key={formattedTotal} className="animate-bump font-serif text-3xl text-gold">
          {formattedTotal}
        </p>
        {tours.length === 0 ? (
          <p className="text-xs text-muted">Choose a tour and booking type to see your total.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-xs text-muted">
            {tours.map(({ tour, bookingType, pricePerPax, subtotal }, index) => (
              <li key={`${tour.id}-${index}`}>
                {tour.name} ({bookingType}) ·{" "}
                {subtotal === null
                  ? "quoted by our team"
                  : pricePerPax === null
                    ? `${formatPeso(subtotal)} for the group of ${guestCount}`
                    : `${formatPeso(pricePerPax)} × ${guestLabel}`}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="sm:text-right">
        <p className={CARD_LABEL}>Number of Guests (Pax)</p>
        <p key={guestCount} className="animate-bump font-serif text-3xl text-cream">
          {guestCount}
        </p>
      </div>
    </div>
  );
}
