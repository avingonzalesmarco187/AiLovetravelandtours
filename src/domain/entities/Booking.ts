import type { TourPackage } from "./TourPackage";

export const CONTACT_METHODS = ["Viber", "WhatsApp"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 100;

/** What the guest types into the booking form. */
export interface BookingFormValues {
  fullName: string;
  contactNumber: string;
  contactMethod: ContactMethod | "";
  email: string;
  tourDate: string;
  pickupLocation: string;
  foodAllergy: string;
  specialRequests: string;
  additionalNotes: string;
}

export type BookingField = keyof BookingFormValues;

/** Field → error message, only for fields that are invalid. */
export type BookingErrors = Partial<Record<BookingField, string>>;

/** A complete, validated booking ready to be sent to the business. */
export interface BookingRequest {
  tour: TourPackage;
  guests: number;
  totalPrice: number;
  values: BookingFormValues;
}

export const EMPTY_BOOKING_FORM: BookingFormValues = {
  fullName: "",
  contactNumber: "",
  contactMethod: "",
  email: "",
  tourDate: "",
  pickupLocation: "",
  foodAllergy: "",
  specialRequests: "",
  additionalNotes: "",
};
