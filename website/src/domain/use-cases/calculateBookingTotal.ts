import type {
  BookingTotal,
  BookingType,
  PricedTourBooking,
  TourBookingLine,
} from "@website/domain/entities/Booking";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { privateGroupPrice } from "./privateTourPrice";

/*
  Price for a joiner tour: price per person multiplied by the number of guests. Returns null for
  private tours, which priceTourBookings prices per group.
*/
export function priceTourLine(
  pricePerPax: number,
  bookingType: BookingType,
  guestCount: number,
): number | null {
  if (bookingType === "Private") return null;
  return pricePerPax * Math.max(0, Math.trunc(guestCount));
}

/*
  Matches each tour line to its package and calculates the price. Joiners pay the package price per
  person. A private booking for a tour in privateRates (matched by id) pays one price for the whole
  group, based on group size. Any other private booking is quoted by our team. Lines without a tour
  or booking type are skipped.
*/
export function priceTourBookings(
  lines: readonly TourBookingLine[],
  catalogue: readonly TourPackage[],
  guestCount: number,
  privateRates: readonly PrivateTourRate[] = [],
): PricedTourBooking[] {
  const guests = Math.max(0, Math.trunc(guestCount));
  return lines.flatMap((line): PricedTourBooking[] => {
    const tour = catalogue.find((candidate) => candidate.id === line.tourId);
    if (!tour || line.bookingType === "") return [];

    if (line.bookingType === "Private") {
      const rate = privateRates.find((candidate) => candidate.id === tour.id);
      const subtotal = rate ? privateGroupPrice(rate, guests) : null;
      return [
        {
          tour,
          tourDate: line.tourDate,
          bookingType: line.bookingType,
          pricePerPax: null,
          subtotal,
        },
      ];
    }
    const pricePerPax = tour.pricePerPax;
    const subtotal = priceTourLine(pricePerPax, line.bookingType, guests);
    return [
      { tour, tourDate: line.tourDate, bookingType: line.bookingType, pricePerPax, subtotal },
    ];
  });
}

/* Adds up the priced tours and indicates whether any tour still requires a quote. */
export function calculateBookingTotal(tours: readonly PricedTourBooking[]): BookingTotal {
  return tours.reduce<BookingTotal>(
    (total, { subtotal }) =>
      subtotal === null
        ? { ...total, hasQuotedTours: true }
        : { ...total, amount: total.amount + subtotal },
    { amount: 0, hasQuotedTours: false },
  );
}
