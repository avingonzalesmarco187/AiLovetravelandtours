import { type GroupSize, type PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { summarizePrivateRate } from "./summarizePrivateRate";

/* Group size bracket for this many guests. Null for 0 guests or more than 10. */
export function groupSizeFor(guestCount: number): GroupSize | null {
  const guests = Math.trunc(guestCount);
  if (guests < 1) return null;
  if (guests === 1) return "1 pax";
  if (guests <= 3) return "2-3 pax";
  if (guests <= 5) return "4-5 pax";
  if (guests <= 8) return "6-8 pax";
  if (guests <= 10) return "9-10 pax";
  return null;
}

/*
  What the whole group pays for this private tour. The price list has one price per group size, and
  that's the total for the group, not per guest. Null if the group's too big and we quote it.
*/
export function privateGroupPrice(rate: PrivateTourRate, guestCount: number): number | null {
  const size = groupSizeFor(guestCount);
  return size ? rate.ratesPerPax[size] : null;
}

/*
  Turns a private tour into an item for the booking form's tour dropdown. Keeps the rate's id so we
  can look the group prices up again later. The price shown is the cheapest one.
*/
export function privateRateAsTour(rate: PrivateTourRate): TourPackage {
  return {
    id: rate.id,
    name: rate.tour,
    pricePerPax: summarizePrivateRate(rate).fromPrice,
    pickupWindow: "",
    duration: "Private tour",
    description: "",
    stops: [],
    photos: [],
  };
}
