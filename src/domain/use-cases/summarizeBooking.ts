import type { BookingRequest } from "@/domain/entities/Booking";
import { formatPeso } from "@/lib/formatPeso";

/** Human-readable label → value pairs, in the order the business wants to read them. */
export type BookingSummary = [label: string, value: string][];

function formatTourDate(isoDate: string): string {
  // Parse as a local date so "2026-12-24" never shifts a day because of time zones.
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return date.toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function bookingSubject({ tour, guests }: BookingRequest): string {
  return `🌴 New Booking Request — ${tour.name} (${guests} Pax)`;
}

/** Turns a booking into the lines of the email the business receives. */
export function summarizeBooking(request: BookingRequest, submittedAt: Date): BookingSummary {
  const { tour, guests, totalPrice, values } = request;

  return [
    ["Tour Package", `${tour.name} — ${formatPeso(tour.pricePerPax)} php/Pax`],
    ["Full Name", values.fullName.trim()],
    ["Email Address", values.email.trim()],
    ["Contact Number", values.contactNumber.trim()],
    ["Preferred Contact Method", values.contactMethod],
    ["Number of Guests (Pax)", String(guests)],
    ["Date of Tour", formatTourDate(values.tourDate)],
    ["Pickup Location or Hotel", values.pickupLocation.trim()],
    ["Food Allergy", values.foodAllergy.trim()],
    ["Special Requests", values.specialRequests.trim()],
    ["Total Price", formatPeso(totalPrice)],
    ["Additional Notes", values.additionalNotes.trim() || "—"],
    [
      "Submitted On",
      submittedAt.toLocaleString("en-PH", { dateStyle: "full", timeStyle: "short" }),
    ],
  ];
}
