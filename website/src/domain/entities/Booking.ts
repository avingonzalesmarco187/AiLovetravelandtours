import type { TourPackage } from "@shared/domain/entities/TourPackage";

export const CONTACT_METHODS = ["Viber", "WhatsApp"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const GENDERS = ["Male", "Female", "Prefer not to say"] as const;
export type Gender = (typeof GENDERS)[number];

/*
  Joiners share the boat with other guests and pay per person. Private tours are priced per group.
*/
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
] as const;
export type IssuedEquipment = (typeof ISSUED_EQUIPMENT)[number];

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 100;
export const MIN_TOUR_BOOKINGS = 1;
export const MAX_TOUR_BOOKINGS = 10;

/* A single guest. id only keeps list rows stable while editing. */
export interface GuestDetails {
  id: string;
  name: string;
  age: string;
  gender: Gender | "";
  nationality: string;
}

/* One tour on one date. A booking can include several. */
export interface TourBookingLine {
  id: string;
  tourDate: string;
  tourId: string;
  bookingType: BookingType | "";
}

/* Everything the guest enters in the booking form. */
export interface BookingFormValues {
  /* Guest information */
  email: string;
  guests: GuestDetails[];
  /* Contact and tour details */
  contactNumber: string;
  contactMethod: ContactMethod | "";
  tours: TourBookingLine[];
  pickupLocation: string;
  /* Special requirements */
  foodAllergy: string;
  specialRequests: string;
  /* Complimentary equipment and rental add-ons */
  maskAndSnorkel: YesNo | "";
  rentalAddOns: RentalAddOn[];
  /* Additional information */
  emergencyContact: string;
  additionalNotes: string;
  /* Terms and conditions */
  equipmentIssued: IssuedEquipment[];
  otherEquipmentDetails: string;
  equipmentRemarks: string;
  equipmentAcknowledgement: Agreement | "";
  hasAgreedToTerms: boolean;
  isInformationConfirmed: YesNo | "";
}

export type GuestField = Exclude<keyof GuestDetails, "id">;
export type TourLineField = Exclude<keyof TourBookingLine, "id">;
/* Single-value fields. Guests and tours are edited row by row. */
export type BookingField = Exclude<keyof BookingFormValues, "guests" | "tours">;

/*
  Target of an error message: a field, or a field in a specific guest or tour row, such as
  guests.0.name.
*/
export type BookingErrorKey =
  BookingField | "guests" | `guests.${number}.${GuestField}` | `tours.${number}.${TourLineField}`;

/* Error message for each invalid field. Valid fields are omitted. */
export type BookingErrors = Partial<Record<BookingErrorKey, string>>;

/*
  A tour line matched to its package and priced. Prices are null when the tour has to be quoted by
  our team.
*/
export interface PricedTourBooking {
  tour: TourPackage;
  tourDate: string;
  bookingType: BookingType;
  /*
    Price per person for joiners. Null for private tours, which have one price for the whole group.
  */
  pricePerPax: number | null;
  subtotal: number | null;
}

export interface BookingTotal {
  /* Total of all priced tours, in pesos. */
  amount: number;
  /* True if at least one tour still requires a quote. */
  hasQuotedTours: boolean;
}

/* A complete, validated booking ready to be sent. */
export interface BookingRequest {
  values: BookingFormValues;
  tours: PricedTourBooking[];
  guestCount: number;
  total: BookingTotal;
}

export function createGuest(id: string): GuestDetails {
  return { id, name: "", age: "", gender: "", nationality: "" };
}

/* A tour row. A selected tour defaults to Joiners unless bookingType specifies otherwise. */
export function createTourLine(
  id: string,
  tourId = "",
  bookingType?: BookingType,
): TourBookingLine {
  return { id, tourDate: "", tourId, bookingType: bookingType ?? (tourId ? "Joiners" : "") };
}

/* Empty form with one guest row and one tour row, with the selected tour prefilled. */
export function createEmptyBookingForm(
  rowIds: { guest: string; tour: string },
  tourId: string,
  bookingType?: BookingType,
): BookingFormValues {
  return {
    email: "",
    guests: [createGuest(rowIds.guest)],
    contactNumber: "",
    contactMethod: "",
    tours: [createTourLine(rowIds.tour, tourId, bookingType)],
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
