/*
  Extra answers from the website booking form, stored in bookings.details and turned into labelled
  lines for the booking page and reports. Unknown keys are ignored, so future changes to the website
  form won't break these screens.
*/
const LABELS: [key: string, label: string][] = [
  ["foodAllergy", "Food allergy"],
  ["emergencyContact", "Emergency contact"],
  ["maskAndSnorkel", "Needs mask and snorkel"],
  ["rentalAddOns", "Rental add-ons"],
  ["equipmentIssued", "Equipment issued"],
  ["otherEquipmentDetails", "Other equipment"],
  ["equipmentRemarks", "Equipment remarks"],
  ["equipmentAcknowledgement", "Equipment acknowledgement"],
  ["additionalNotes", "Additional notes"],
];

function _text(value: unknown): string {
  if (Array.isArray(value)) return value.filter((item) => typeof item === "string").join(", ");
  return typeof value === "string" ? value.trim() : "";
}

/* Answered fields only, as [label, value] pairs. */
export function websiteDetails(details: Record<string, unknown>): [string, string][] {
  return LABELS.flatMap(([key, label]): [string, string][] => {
    const value = _text(details[key]);
    return value ? [[label, value]] : [];
  });
}

/* The guest's food allergy, if given. Shown on the daily tour report. */
export function foodAllergy(details: Record<string, unknown>): string {
  const value = _text(details.foodAllergy);
  return /^(none|n\/?a|no)$/i.test(value) ? "" : value;
}
