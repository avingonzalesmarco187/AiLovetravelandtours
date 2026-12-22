import {
  AGREEMENT_OPTIONS,
  ISSUED_EQUIPMENT,
  RENTAL_ADD_ONS,
  YES_NO,
} from "@website/domain/entities/Booking";

/*
  The extra questions from the website booking form (special requirements, equipment, emergency
  contact and the terms), so a walk-in booking records the same answers. They are saved in
  bookings.details with the same keys the website uses, and the option lists come straight from the
  website so both forms always match.
*/
export { AGREEMENT_OPTIONS, ISSUED_EQUIPMENT, RENTAL_ADD_ONS, YES_NO };

export interface FormAnswers {
  foodAllergy: string;
  maskAndSnorkel: string;
  rentalAddOns: string[];
  emergencyContact: string;
  additionalNotes: string;
  equipmentIssued: string[];
  otherEquipmentDetails: string;
  equipmentRemarks: string;
  equipmentAcknowledgement: string;
  hasAgreedToTerms: boolean;
}

const TEXT_KEYS = [
  "foodAllergy",
  "maskAndSnorkel",
  "emergencyContact",
  "additionalNotes",
  "otherEquipmentDetails",
  "equipmentRemarks",
  "equipmentAcknowledgement",
] as const;

const LIST_KEYS = ["rentalAddOns", "equipmentIssued"] as const;

export function emptyFormAnswers(): FormAnswers {
  return {
    foodAllergy: "",
    maskAndSnorkel: "",
    rentalAddOns: [],
    emergencyContact: "",
    additionalNotes: "",
    equipmentIssued: [],
    otherEquipmentDetails: "",
    equipmentRemarks: "",
    equipmentAcknowledgement: "",
    hasAgreedToTerms: false,
  };
}

/* Reads saved answers. Website bookings always agreed to the terms before they could be sent. */
export function formAnswersFrom(details: Record<string, unknown>, isWebsite: boolean): FormAnswers {
  const answers = emptyFormAnswers();
  for (const key of TEXT_KEYS) {
    const value = details[key];
    if (typeof value === "string") answers[key] = value;
  }
  for (const key of LIST_KEYS) {
    const value = details[key];
    if (Array.isArray(value)) {
      answers[key] = value.filter((item): item is string => typeof item === "string");
    }
  }
  answers.hasAgreedToTerms = details.hasAgreedToTerms === true || isWebsite;
  return answers;
}

/*
  The details object to save. Keys this form doesn't know about are kept as they were, so nothing
  the website stored is lost when staff edit a booking.
*/
export function formAnswersToDetails(
  answers: FormAnswers,
  previous: Record<string, unknown>,
): Record<string, unknown> {
  const details: Record<string, unknown> = { ...previous };
  for (const key of TEXT_KEYS) details[key] = answers[key].trim();
  for (const key of LIST_KEYS) details[key] = [...answers[key]];
  details.hasAgreedToTerms = answers.hasAgreedToTerms;
  return details;
}
