import type { BookingErrors, BookingFormValues } from "@website/domain/entities/Booking";

const CONTACT_NUMBER_PATTERN = /^[\d\s()+-]{7,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_AGE = 120;

function _isValidAge(age: string): boolean {
  const trimmed = age.trim();
  if (!/^\d+$/.test(trimmed)) return false;
  return Number(trimmed) <= MAX_AGE;
}

/*
  Validates the booking form and returns a message for each invalid field. An empty object means the
  form is valid. today is a YYYY-MM-DD date; tours cannot be booked in the past.
*/
export function validateBookingForm(values: BookingFormValues, today: string): BookingErrors {
  const errors: BookingErrors = {};

  /* Guest information */
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.guests.length === 0) {
    errors.guests = "Please add at least one guest.";
  }
  values.guests.forEach((guest, index) => {
    if (guest.name.trim().length < 2) {
      errors[`guests.${index}.name`] = "Please enter the guest's full name.";
    }
    if (guest.age.trim() !== "" && !_isValidAge(guest.age)) {
      errors[`guests.${index}.age`] = "Please enter a valid age.";
    }
  });

  /* Contact and tour details */
  if (!CONTACT_NUMBER_PATTERN.test(values.contactNumber.trim())) {
    errors.contactNumber = "Please enter a valid mobile or phone number.";
  }
  if (values.contactMethod === "") {
    errors.contactMethod = "Please choose Viber or WhatsApp.";
  }
  values.tours.forEach((line, index) => {
    if (line.tourDate === "") {
      errors[`tours.${index}.tourDate`] = "Please choose your tour date.";
    } else if (line.tourDate < today) {
      errors[`tours.${index}.tourDate`] = "Please choose today or a future date.";
    }
    if (line.tourId === "") {
      errors[`tours.${index}.tourId`] = "Please choose a tour.";
    }
    if (line.bookingType === "") {
      errors[`tours.${index}.bookingType`] = "Please choose a booking type.";
    }
  });
  if (values.pickupLocation.trim().length < 2) {
    errors.pickupLocation = "Please tell us your hotel and room number.";
  }

  /* Equipment */
  if (values.maskAndSnorkel === "") {
    errors.maskAndSnorkel = "Please choose Yes or No.";
  }

  /* Terms and conditions */
  if (values.equipmentAcknowledgement === "") {
    errors.equipmentAcknowledgement = "Please choose Agree or Disagree.";
  } else if (values.equipmentAcknowledgement === "Disagree") {
    errors.equipmentAcknowledgement = "You need to agree to the equipment terms to book.";
  }
  if (!values.hasAgreedToTerms) {
    errors.hasAgreedToTerms = "Please agree to the Terms and Conditions.";
  }
  if (values.isInformationConfirmed === "") {
    errors.isInformationConfirmed = "Please choose Yes or No.";
  } else if (values.isInformationConfirmed === "No") {
    errors.isInformationConfirmed = "Please confirm your information is accurate to continue.";
  }

  return errors;
}

export function hasErrors(errors: BookingErrors): boolean {
  return Object.keys(errors).length > 0;
}
