import type { BookingRequest, BookingTotal, GuestDetails } from "@/domain/entities/Booking";
import { formatPeso } from "@/lib/formatPeso";

/** Human-readable label → value pairs, in the order the business wants to read them. */
export type BookingSummary = [label: string, value: string][];

const EMPTY = "—";

/** Writes an ISO date in full. Parsed as a local date so "2026-12-24" never shifts a day. */
export function formatTourDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return date.toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** "₱2,400", "₱2,400 + private tour quote" or "To be quoted by our team". */
export function formatBookingTotal({ amount, hasQuotedTours }: BookingTotal): string {
  if (!hasQuotedTours) return formatPeso(amount);
  if (amount === 0) return "To be quoted by our team";
  return `${formatPeso(amount)} + private tour quote`;
}

function _text(value: string): string {
  return value.trim() || EMPTY;
}

function _list(items: readonly string[]): string {
  return items.length > 0 ? items.join(", ") : "None";
}

function _numbered(lines: readonly string[]): string {
  return lines.length > 0 ? lines.map((line, index) => `${index + 1}. ${line}`).join("\n") : EMPTY;
}

function _describeGuest({ name, age, gender, nationality }: GuestDetails): string {
  const details = [age.trim() && `${age.trim()} yrs`, gender, nationality.trim()].filter(Boolean);
  return details.length > 0 ? `${name.trim()} — ${details.join(", ")}` : name.trim();
}

export function bookingSubject({ tours, guestCount }: BookingRequest): string {
  const [first, ...others] = tours;
  const tourLabel = first
    ? `${first.tour.name}${others.length > 0 ? ` + ${others.length} more` : ""}`
    : "Tour";
  return `🌴 New Booking Request — ${tourLabel} (${guestCount} Pax)`;
}

/** Turns a booking into the lines of the email the business receives. */
export function summarizeBooking(request: BookingRequest, submittedAt: Date): BookingSummary {
  const { values, tours, guestCount, total } = request;

  const tourLines = tours.map(({ tour, tourDate, bookingType, subtotal }) => {
    const price = subtotal === null ? "private rate to be quoted" : formatPeso(subtotal);
    return `${tour.name} (${bookingType}) — ${formatTourDate(tourDate)} — ${price}`;
  });

  return [
    ["Guest Email Address", values.email.trim()],
    ["Guests", _numbered(values.guests.map(_describeGuest))],
    ["Number of Guests (Pax)", String(guestCount)],
    ["Mobile / Phone Number", values.contactNumber.trim()],
    ["Preferred Contact Method", values.contactMethod],
    ["Tour Bookings", _numbered(tourLines)],
    ["Pickup Location / Hotel and Room Number", values.pickupLocation.trim()],
    ["Food Allergy / Dietary Requirements", _text(values.foodAllergy)],
    ["Special Request", _text(values.specialRequests)],
    ["Mask and Snorkel (Complimentary)", values.maskAndSnorkel],
    ["Equipment & Rental Add-ons", _list(values.rentalAddOns)],
    ["Emergency Contact", _text(values.emergencyContact)],
    ["Additional Notes", _text(values.additionalNotes)],
    ["Equipment Issued", _list(values.equipmentIssued)],
    ["Other Equipment Details", _text(values.otherEquipmentDetails)],
    ["Remarks / Equipment Condition", _text(values.equipmentRemarks)],
    ["Equipment Acknowledgement", values.equipmentAcknowledgement],
    ["Agreed to Terms and Conditions", values.hasAgreedToTerms ? "Yes" : "No"],
    ["Information Confirmed Accurate", values.isInformationConfirmed],
    ["Total Price", formatBookingTotal(total)],
    [
      "Submitted On",
      submittedAt.toLocaleString("en-PH", { dateStyle: "full", timeStyle: "short" }),
    ],
  ];
}
