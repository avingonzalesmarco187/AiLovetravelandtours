import type {
  BookingTotal,
  BookingType,
  PricedTourBooking,
  TourBookingLine,
} from "@/domain/entities/Booking";
import type { TourPackage } from "@/domain/entities/TourPackage";

/** Price of one tour: per-person rate × guests for joiners; null for private tours (quoted by our team). */
export function priceTourLine(
  pricePerPax: number,
  bookingType: BookingType,
  guestCount: number,
): number | null {
  if (bookingType === "Private") return null;
  return pricePerPax * Math.max(0, Math.trunc(guestCount));
}

/**
 * Matches each tour line to its package and prices it.
 * Lines without a tour or booking type yet are left out.
 */
export function priceTourBookings(
  lines: readonly TourBookingLine[],
  catalogue: readonly TourPackage[],
  guestCount: number,
): PricedTourBooking[] {
  return lines.flatMap((line) => {
    const tour = catalogue.find((candidate) => candidate.id === line.tourId);
    if (!tour || line.bookingType === "") return [];
    return [
      {
        tour,
        tourDate: line.tourDate,
        bookingType: line.bookingType,
        subtotal: priceTourLine(tour.pricePerPax, line.bookingType, guestCount),
      },
    ];
  });
}

/** Adds up the priced tours and notes whether any still need a quote. */
export function calculateBookingTotal(tours: readonly PricedTourBooking[]): BookingTotal {
  return tours.reduce<BookingTotal>(
    (total, { subtotal }) =>
      subtotal === null
        ? { ...total, hasQuotedTours: true }
        : { ...total, amount: total.amount + subtotal },
    { amount: 0, hasQuotedTours: false },
  );
}
