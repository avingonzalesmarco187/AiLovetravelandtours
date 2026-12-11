import type { Destination } from "@shared/domain/entities/Destination";
import { uniqueSlug } from "./slugify";

/* Destination form values while the owner is editing. */
export interface DestinationFormValues {
  name: string;
  description: string;
  /* One highlight per line. */
  highlights: string;
}

export type DestinationFormErrors = Partial<Record<keyof DestinationFormValues | "photo", string>>;

export function toDestinationFormValues(destination?: Destination): DestinationFormValues {
  return {
    name: destination?.name ?? "",
    description: destination?.description ?? "",
    highlights: destination?.highlights.join("\n") ?? "",
  };
}

export function splitHighlights(highlights: string): string[] {
  return highlights
    .split("\n")
    .map((highlight) => highlight.trim())
    .filter(Boolean);
}

/* Fields that must be corrected before saving. An empty object means the form is valid. */
export function validateDestinationForm(
  values: DestinationFormValues,
  hasPhoto: boolean,
): DestinationFormErrors {
  const errors: DestinationFormErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Give the destination a name.";
  else if (name.length > 120) errors.name = "Keep the name under 120 characters.";

  if (!values.description.trim()) errors.description = "Describe the place in a sentence or two.";
  else if (values.description.trim().length > 2000) {
    errors.description = "Keep the description under 2,000 characters.";
  }

  const highlights = splitHighlights(values.highlights);
  if (highlights.length > 8) errors.highlights = "Use 8 highlights or fewer.";
  else if (highlights.some((highlight) => highlight.length > 40)) {
    errors.highlights = "Keep each highlight under 40 characters.";
  }

  if (!hasPhoto) errors.photo = "Add a photo of the place.";
  return errors;
}

/* New destination id that is not used yet. */
export function uniqueDestinationId(name: string, takenIds: readonly string[]): string {
  return uniqueSlug(name, takenIds, "destination");
}
