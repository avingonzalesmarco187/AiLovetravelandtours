import type { BookingErrors, BookingFormValues } from "@/domain/entities/Booking";

const CONTACT_NUMBER_PATTERN = /^[\d\s()+-]{7,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Checks the booking form and returns a message for every invalid field.
 * An empty object means the form is valid.
 *
 * @param today ISO date ("YYYY-MM-DD") — tours cannot be booked in the past.
 */
export function validateBookingForm(values: BookingFormValues, today: string): BookingErrors {
  const errors: BookingErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name.";
  }
  if (!CONTACT_NUMBER_PATTERN.test(values.contactNumber.trim())) {
    errors.contactNumber = "Please enter a valid contact number.";
  }
  if (values.contactMethod === "") {
    errors.contactMethod = "Please choose Viber or WhatsApp.";
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.tourDate === "") {
    errors.tourDate = "Please choose your tour date.";
  } else if (values.tourDate < today) {
    errors.tourDate = "Please choose today or a future date.";
  }
  if (values.pickupLocation.trim().length < 2) {
    errors.pickupLocation = "Please tell us where to pick you up.";
  }
  if (values.foodAllergy.trim().length < 1) {
    errors.foodAllergy = 'Please list any food allergies, or write "None".';
  }
  if (values.specialRequests.trim().length < 1) {
    errors.specialRequests = 'Please enter a request, or write "None".';
  }

  return errors;
}

export function hasErrors(errors: BookingErrors): boolean {
  return Object.keys(errors).length > 0;
}
