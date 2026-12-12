import type { GroupSize } from "@shared/domain/entities/PrivateTourRate";
import { groupSizeFor } from "@website/domain/use-cases/privateTourPrice";
import type { BookingType, Pricing } from "./types";

/*
  Tours that can be booked, with their list prices. Built from the dashboard's tour_packages and
  private_tour_rates tables, followed by the website's built-in lists, in the same order the
  database's list_price function checks them.
*/
export interface JoinerTour {
  id: string;
  name: string;
  /* Price per person. */
  price: number;
}

export interface PrivateTour {
  id: string;
  name: string;
  /* One price for the whole group, for each group size. */
  rates: Record<GroupSize, number>;
}

export interface Catalogue {
  joiners: JoinerTour[];
  privates: PrivateTour[];
}

export interface ListPrice {
  name: string | null;
  pricing: Pricing;
  /* Null when the tour is not on the price list or the group is too big: the team quotes it. */
  unitPrice: number | null;
}

/* Joins lists without repeating an id. The first list wins. */
export function mergeById<T extends { id: string }>(...lists: readonly (readonly T[])[]): T[] {
  const seen = new Set<string>();
  return lists.flat().filter((item) => !seen.has(item.id) && seen.add(item.id));
}

/*
  List price for one tour line. Preview only: the database prices the booking again when it is
  saved (public.list_price), and that price is the one that counts.
*/
export function listPrice(
  catalogue: Catalogue,
  tourId: string,
  bookingType: BookingType,
  pax: number,
): ListPrice {
  if (bookingType === "Joiners") {
    const tour = catalogue.joiners.find((candidate) => candidate.id === tourId);
    return { name: tour?.name ?? null, pricing: "per_pax", unitPrice: tour?.price ?? null };
  }
  const tour = catalogue.privates.find((candidate) => candidate.id === tourId);
  const size = groupSizeFor(pax);
  return {
    name: tour?.name ?? null,
    pricing: "per_group",
    unitPrice: tour && size ? (tour.rates[size] ?? null) : null,
  };
}

/* Line total: price × passengers for per-person prices, the price itself for group prices. */
export function lineTotal(pricing: Pricing, unitPrice: number | null, pax: number): number | null {
  if (unitPrice === null) return null;
  return pricing === "per_pax" ? unitPrice * pax : unitPrice;
}
