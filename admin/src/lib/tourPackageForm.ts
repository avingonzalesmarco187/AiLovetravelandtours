import type { TourPackage } from "@/domain/entities/TourPackage";
import { slugify } from "./slugify";

/** What the package form holds while the owner types (numbers stay text until saved). */
export interface TourPackageFormValues {
  name: string;
  price: string;
  duration: string;
  pickupWindow: string;
  badge: string;
  description: string;
  /** One stop per line. */
  stops: string;
}

export type TourPackageFormErrors = Partial<Record<keyof TourPackageFormValues, string>>;

export function toFormValues(tourPackage?: TourPackage): TourPackageFormValues {
  return {
    name: tourPackage?.name ?? "",
    price: tourPackage ? String(tourPackage.pricePerPax) : "",
    duration: tourPackage?.duration ?? "Full-Day Island Tour",
    pickupWindow: tourPackage?.pickupWindow ?? "8:00 AM – 8:30 AM",
    badge: tourPackage?.badge ?? "",
    description: tourPackage?.description ?? "",
    stops: tourPackage?.stops.join("\n") ?? "",
  };
}

export function splitStops(stops: string): string[] {
  return stops
    .split("\n")
    .map((stop) => stop.trim())
    .filter(Boolean);
}

/** Problems to fix before saving; empty when the package can be saved. */
export function validateTourPackageForm(values: TourPackageFormValues): TourPackageFormErrors {
  const errors: TourPackageFormErrors = {};
  if (!values.name.trim()) errors.name = "Give the package a name.";
  else if (values.name.trim().length > 120) errors.name = "Keep the name under 120 characters.";

  const price = Number(values.price);
  if (values.price.trim() === "" || !Number.isFinite(price)) {
    errors.price = "Enter the price per person in pesos.";
  } else if (price < 0 || price > 1_000_000 || !Number.isInteger(price)) {
    errors.price = "Use a whole number of pesos, e.g. 1500.";
  }

  if (values.badge.trim().length > 40) errors.badge = "Keep the badge under 40 characters.";
  if (values.description.trim().length > 2000) {
    errors.description = "Keep the description under 2,000 characters.";
  }
  if (splitStops(values.stops).length === 0) errors.stops = "Add at least one stop.";
  return errors;
}

/** An id for a new package from its name that no other package uses ("tour", "tour-2", …). */
export function uniquePackageId(name: string, takenIds: readonly string[]): string {
  const base = slugify(name) || "tour";
  let id = base;
  for (let suffix = 2; takenIds.includes(id); suffix++) id = `${base.slice(0, 55)}-${suffix}`;
  return id;
}
