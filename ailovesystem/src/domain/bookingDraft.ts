import { isIsoDate } from "@forecast/lib/dates";
import { parseAmount, roundCentavos, sumAmounts } from "@forecast/lib/money";
import { type Catalogue, lineTotal, listPrice } from "./catalogue";
import {
  emptyFormAnswers,
  type FormAnswers,
  formAnswersFrom,
  formAnswersToDetails,
} from "./formAnswers";
import type { Booking, BookingType, Pricing, PriceSource } from "./types";

/*
  State for the booking form, used for new walk-in bookings and for edits. Values stay as typed text
  until the booking is saved. The totals shown while typing are only a preview, because the database
  validates and prices the booking again on save.
*/

export interface GuestDraft {
  key: string;
  name: string;
  age: string;
  gender: string;
  nationality: string;
}

export interface TourDraft {
  key: string;
  /*
    Id of the saved line, so the database keeps its price when nothing about the line has changed.
  */
  id?: string;
  /* Empty for a tour that isn't on the price list. */
  tourId: string;
  tourName: string;
  tourDate: string;
  bookingType: BookingType;
  pax: string;
  priceSource: PriceSource;
  pricing: Pricing;
  /* Manual price, as typed. */
  unitPrice: string;
  /* The line as it was loaded, used to tell whether its saved price still applies. */
  saved?: { tourId: string; bookingType: BookingType; pax: number; unitPrice: number | null };
}

export interface AdjustmentDraft {
  key: string;
  kind: "charge" | "discount";
  label: string;
  amount: string;
}

export interface BookingDraft {
  customerName: string;
  email: string;
  phone: string;
  contactMethod: string;
  pickupLocation: string;
  specialRequests: string;
  remarks: string;
  guests: GuestDraft[];
  tours: TourDraft[];
  adjustments: AdjustmentDraft[];
  /* Answers to the same extra questions as the website booking form. */
  answers: FormAnswers;
  /* The saved details, so keys the form does not show are kept on save. */
  savedDetails: Record<string, unknown>;
}

export type DraftErrors = Partial<Record<string, string>>;

let _keyCounter = 0;
export function newRowKey(): string {
  _keyCounter += 1;
  return `row-${_keyCounter}`;
}

export function emptyGuestDraft(name = ""): GuestDraft {
  return { key: newRowKey(), name, age: "", gender: "", nationality: "" };
}

/*
  Like the website form, the booking is under the first guest's name and every tour carries one
  passenger per guest, so neither is typed separately.
*/
export function syncWithGuests(draft: BookingDraft): BookingDraft {
  const pax = String(Math.max(1, draft.guests.length));
  return {
    ...draft,
    customerName: draft.guests[0]?.name.trim() ?? "",
    tours: draft.tours.map((tour) => (tour.pax === pax ? tour : { ...tour, pax })),
  };
}

export function emptyTourDraft(tourDate: string): TourDraft {
  return {
    key: newRowKey(),
    tourId: "",
    tourName: "",
    tourDate,
    bookingType: "Joiners",
    pax: "1",
    priceSource: "list",
    pricing: "per_pax",
    unitPrice: "",
  };
}

export function emptyDraft(tourDate: string): BookingDraft {
  return {
    customerName: "",
    email: "",
    phone: "",
    contactMethod: "",
    pickupLocation: "",
    specialRequests: "",
    remarks: "",
    guests: [emptyGuestDraft()],
    tours: [emptyTourDraft(tourDate)],
    adjustments: [],
    answers: emptyFormAnswers(),
    savedDetails: {},
  };
}

export function draftFromBooking(booking: Booking): BookingDraft {
  return syncWithGuests({
    customerName: booking.customerName,
    email: booking.email,
    phone: booking.phone,
    contactMethod: booking.contactMethod,
    pickupLocation: booking.pickupLocation,
    specialRequests: booking.specialRequests,
    remarks: booking.remarks,
    guests: (booking.guests.length > 0
      ? booking.guests
      : [{ name: booking.customerName, age: null, gender: "", nationality: "" }]
    ).map((guest) => ({
      key: newRowKey(),
      name: guest.name,
      age: guest.age === null ? "" : String(guest.age),
      gender: guest.gender,
      nationality: guest.nationality,
    })),
    tours: booking.tours.map((tour) => ({
      key: newRowKey(),
      id: tour.id,
      tourId: tour.tourId,
      tourName: tour.tourName,
      tourDate: tour.tourDate,
      bookingType: tour.bookingType,
      pax: String(tour.pax),
      priceSource: tour.priceSource,
      pricing: tour.pricing,
      unitPrice: tour.unitPrice === null ? "" : String(tour.unitPrice),
      saved: {
        tourId: tour.tourId,
        bookingType: tour.bookingType,
        pax: tour.pax,
        unitPrice: tour.unitPrice,
      },
    })),
    adjustments: booking.adjustments.map((adjustment) => ({
      key: newRowKey(),
      kind: adjustment.kind,
      label: adjustment.label,
      amount: String(adjustment.amount),
    })),
    answers: formAnswersFrom(booking.details, booking.source === "website"),
    savedDetails: booking.details,
  });
}

function _pax(text: string): number {
  return /^\d{1,3}$/.test(text) ? Number(text) : 0;
}

export interface TourPreview {
  name: string;
  pricing: Pricing;
  unitPrice: number | null;
  lineTotal: number | null;
}

/*
  Price of one line as the database will save it. A manual price is used as typed. The saved price
  is kept when the tour, type and passengers haven't changed. Otherwise the list price applies.
*/
export function previewTour(tour: TourDraft, catalogue: Catalogue): TourPreview {
  const pax = _pax(tour.pax);
  const list = listPrice(catalogue, tour.tourId, tour.bookingType, pax);
  const name = tour.tourName.trim() || list.name || "Tour";
  if (tour.priceSource === "manual") {
    const unitPrice = parseAmount(tour.unitPrice);
    return {
      name,
      pricing: tour.pricing,
      unitPrice,
      lineTotal: lineTotal(tour.pricing, unitPrice, pax),
    };
  }
  const isUnchanged =
    tour.saved !== undefined &&
    tour.saved.tourId === tour.tourId &&
    tour.saved.bookingType === tour.bookingType &&
    tour.saved.pax === pax;
  const unitPrice = isUnchanged && tour.saved ? tour.saved.unitPrice : list.unitPrice;
  return {
    name,
    pricing: list.pricing,
    unitPrice,
    lineTotal: lineTotal(list.pricing, unitPrice, pax),
  };
}

export interface DraftTotals {
  toursTotal: number;
  charges: number;
  discounts: number;
  /*
    Package price times passengers (or the group price), plus additional charges, minus discounts.
  */
  total: number;
  needsQuote: boolean;
}

export function previewTotals(draft: BookingDraft, catalogue: Catalogue): DraftTotals {
  const lines = draft.tours.map((tour) => previewTour(tour, catalogue));
  const amounts = (kind: AdjustmentDraft["kind"]) =>
    sumAmounts(
      draft.adjustments
        .filter((adjustment) => adjustment.kind === kind)
        .map((adjustment) => parseAmount(adjustment.amount) ?? 0),
    );
  const toursTotal = sumAmounts(lines.map((line) => line.lineTotal ?? 0));
  const charges = amounts("charge");
  const discounts = amounts("discount");
  return {
    toursTotal,
    charges,
    discounts,
    total: roundCentavos(toursTotal + charges - discounts),
    needsQuote: lines.some((line) => line.unitPrice === null),
  };
}

/* Validates the form before it is submitted. The database repeats every check. */
export function validateDraft(draft: BookingDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (draft.guests.length === 0) errors.guests = "Add at least one guest.";
  if (draft.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!draft.phone.trim() && !draft.email.trim()) {
    errors.phone = "Enter a contact number or an email address.";
  }
  if (draft.tours.length === 0) errors.tours = "Add at least one tour.";
  draft.tours.forEach((tour, index) => {
    if (!isIsoDate(tour.tourDate)) errors[`tours.${index}.tourDate`] = "Choose the tour date.";
    if (!tour.tourId && !tour.tourName.trim()) errors[`tours.${index}.tour`] = "Choose a tour.";
    const pax = _pax(tour.pax);
    if (pax < 1 || pax > 100) errors[`tours.${index}.pax`] = "1 to 100 passengers.";
    if (tour.priceSource === "manual" && parseAmount(tour.unitPrice) === null) {
      errors[`tours.${index}.unitPrice`] = "Enter the price, for example 1500 or 1500.50.";
    }
  });
  draft.guests.forEach((guest, index) => {
    if (!guest.name.trim())
      errors[`guests.${index}.name`] =
        index === 0 ? "Enter the lead guest's name." : "Enter the guest's name or remove the row.";
    if (guest.age && (!/^\d{1,3}$/.test(guest.age) || Number(guest.age) > 130)) {
      errors[`guests.${index}.age`] = "Age must be a number up to 130.";
    }
  });
  draft.adjustments.forEach((adjustment, index) => {
    if (!adjustment.label.trim()) errors[`adjustments.${index}.label`] = "Describe this item.";
    const amount = parseAmount(adjustment.amount);
    if (amount === null || amount <= 0) {
      errors[`adjustments.${index}.amount`] = "Enter an amount above ₱0.";
    }
  });
  return errors;
}

/* Payload for the save_booking database function. */
export function draftToPayload(
  draft: BookingDraft,
  options: { id?: string; clientKey?: string },
): Record<string, unknown> {
  return {
    id: options.id ?? "",
    client_key: options.clientKey ?? "",
    customer_name: draft.customerName.trim(),
    email: draft.email.trim(),
    phone: draft.phone.trim(),
    contact_method: draft.contactMethod.trim(),
    pickup_location: draft.pickupLocation.trim(),
    special_requests: draft.specialRequests.trim(),
    remarks: draft.remarks.trim(),
    details: formAnswersToDetails(draft.answers, draft.savedDetails),
    guests: draft.guests.map((guest) => ({
      name: guest.name.trim(),
      age: guest.age.trim(),
      gender: guest.gender.trim(),
      nationality: guest.nationality.trim(),
    })),
    tours: draft.tours.map((tour) => ({
      id: tour.id ?? "",
      tour_id: tour.tourId,
      tour_name: tour.tourName.trim(),
      tour_date: tour.tourDate,
      booking_type: tour.bookingType,
      pax: tour.pax.trim(),
      price_source: tour.priceSource,
      pricing: tour.pricing,
      unit_price:
        tour.priceSource === "manual" ? String(parseAmount(tour.unitPrice) ?? tour.unitPrice) : "",
    })),
  };
}
