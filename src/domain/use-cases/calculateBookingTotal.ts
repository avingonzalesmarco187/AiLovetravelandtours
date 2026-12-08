import { MAX_GUESTS, MIN_GUESTS } from "@/domain/entities/Booking";

/** Keeps a guest count whole and within the allowed range (1–100). Invalid input becomes 1. */
export function clampGuests(value: number): number {
  if (!Number.isFinite(value)) return MIN_GUESTS;
  return Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, Math.trunc(value)));
}

/** Total price for a booking: price per person × number of guests. */
export function calculateBookingTotal(pricePerPax: number, guests: number): number {
  return pricePerPax * clampGuests(guests);
}
