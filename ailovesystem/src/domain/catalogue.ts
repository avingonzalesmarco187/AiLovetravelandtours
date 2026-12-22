import type { GroupSize } from "@shared/domain/entities/PrivateTourRate";
import { groupSizeFor } from "@website/domain/use-cases/privateTourPrice";
import type { BookingType, Pricing } from "./types";

/*
  Bookable tours with their list prices. Built from the tour_packages and private_tour_rates tables,
  followed by the website's built-in lists, in the same order the database's list_price function
  checks them.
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
  /* Price for the whole group, by group size. */
  rates: Record<GroupSize, number>;
}

export interface Catalogue {
  joiners: JoinerTour[];
  privates: PrivateTour[];
}

export interface ListPrice {
  name: string | null;
  pricing: Pricing;
  /*
    Null when the tour isn't on the price list or the group is too large, in which case the team
    quotes a price.
  */
  unitPrice: number | null;
}

/* Merges lists without repeating an id. The first list wins. */
export function mergeById<T extends { id: string }>(...lists: readonly (readonly T[])[]): T[] {
  const seen = new Set<string>();
  return lists.flat().filter((item) => !seen.has(item.id) && seen.add(item.id));
}

/*
  List price for a single tour line. This is only a preview, since the database prices the booking
  again on save (public.list_price) and that price is final.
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

/*
  Line total. Price times passengers for per-person pricing, or the price itself for group pricing.
*/
export function lineTotal(pricing: Pricing, unitPrice: number | null, pax: number): number | null {
  if (unitPrice === null) return null;
  return pricing === "per_pax" ? unitPrice * pax : unitPrice;
}
