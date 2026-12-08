import type { TourPackage } from "./TourPackage";

export const CONTACT_METHODS = ["Viber", "WhatsApp"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const GENDERS = ["Male", "Female", "Prefer not to say"] as const;
export type Gender = (typeof GENDERS)[number];

/** Joiners share the boat with other guests at the per-person rate; private tours are quoted. */
export const BOOKING_TYPES = ["Joiners", "Private"] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const YES_NO = ["Yes", "No"] as const;
export type YesNo = (typeof YES_NO)[number];

export const AGREEMENT_OPTIONS = ["Agree", "Disagree"] as const;
export type Agreement = (typeof AGREEMENT_OPTIONS)[number];

export const RENTAL_ADD_ONS = [
  "GoPro",
  "Drone",
  "Kayak",
  "Crystal Kayak",
  "Fins",
  "Towel",
  "Mask & Snorkel",
] as const;
export type RentalAddOn = (typeof RENTAL_ADD_ONS)[number];

export const ISSUED_EQUIPMENT = [
  "Mask & Snorkel",
  "Fins",
  "Life Vest",
  "GoPro / Action Camera",
  "GoPro Battery & Charger",
  "Dry Bag",
  "Other",
  "Additional Item 1",
  "Additional Item 2",
  "Additional Item 3",
] as const;
export type IssuedEquipment = (typeof ISSUED_EQUIPMENT)[number];

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 100;
export const MIN_TOUR_BOOKINGS = 1;
export const MAX_TOUR_BOOKINGS = 10;

/** One person joining the tour. `id` only keeps list rows stable while editing. */
export interface GuestDetails {
  id: string;
  name: string;
  age: string;
  gender: Gender | "";
  nationality: string;
}

/** One tour on one date. A booking can hold several. */
export interface TourBookingLine {
  id: string;
  tourDate: string;
  tourId: string;
  bookingType: BookingType | "";
}

/** Everything the guest fills in on the booking form. */
export interface BookingFormValues {
  // Guest information
  email: string;
  guests: GuestDetails[];
  // Contact & tour details
  contactNumber: string;
  contactMethod: ContactMethod | "";
  tours: TourBookingLine[];
  pickupLocation: string;
  // Special requirements
  foodAllergy: string;
  specialRequests: string;
  // Complimentary equipment & rental add-ons
  maskAndSnorkel: YesNo | "";
  rentalAddOns: RentalAddOn[];
  // Additional information
  emergencyContact: string;
  additionalNotes: string;
  // Terms and conditions
  equipmentIssued: IssuedEquipment[];
  otherEquipmentDetails: string;
  equipmentRemarks: string;
  equipmentAcknowledgement: Agreement | "";
  hasAgreedToTerms: boolean;
  isInformationConfirmed: YesNo | "";
}

export type GuestField = Exclude<keyof GuestDetails, "id">;
export type TourLineField = Exclude<keyof TourBookingLine, "id">;
/** Fields that hold a single value (the guest and tour lists are edited row by row). */
export type BookingField = Exclude<keyof BookingFormValues, "guests" | "tours">;

/** Where an error belongs: a field, or a field inside one guest / tour row (e.g. "guests.0.name"). */
export type BookingErrorKey =
  BookingField | "guests" | `guests.${number}.${GuestField}` | `tours.${number}.${TourLineField}`;

/** Error message per invalid field; valid fields are left out. */
export type BookingErrors = Partial<Record<BookingErrorKey, string>>;

/** A tour line matched to its package and priced. `subtotal` is null when our team quotes it. */
export interface PricedTourBooking {
  tour: TourPackage;
  tourDate: string;
  bookingType: BookingType;
  subtotal: number | null;
}

export interface BookingTotal {
  /** Sum of every priced tour, in pesos. */
  amount: number;
  /** True when at least one tour (a private tour) still needs a quote. */
  hasQuotedTours: boolean;
}

/** A complete, validated booking ready to be sent to the business. */
export interface BookingRequest {
  values: BookingFormValues;
  tours: PricedTourBooking[];
  guestCount: number;
  total: BookingTotal;
}

export function createGuest(id: string): GuestDetails {
  return { id, name: "", age: "", gender: "", nationality: "" };
}

export function createTourLine(id: string, tourId = ""): TourBookingLine {
  return { id, tourDate: "", tourId, bookingType: tourId ? "Joiners" : "" };
}

/** A blank form with one guest row and one tour row (pre-filled with the chosen tour). */
export function createEmptyBookingForm(
  rowIds: { guest: string; tour: string },
  tourId: string,
): BookingFormValues {
  return {
    email: "",
    guests: [createGuest(rowIds.guest)],
    contactNumber: "",
    contactMethod: "",
    tours: [createTourLine(rowIds.tour, tourId)],
    pickupLocation: "",
    foodAllergy: "",
    specialRequests: "",
    maskAndSnorkel: "",
    rentalAddOns: [],
    emergencyContact: "",
    additionalNotes: "",
    equipmentIssued: [],
    otherEquipmentDetails: "",
    equipmentRemarks: "",
    equipmentAcknowledgement: "",
    hasAgreedToTerms: false,
    isInformationConfirmed: "",
  };
}
