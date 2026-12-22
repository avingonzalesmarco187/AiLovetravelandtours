import type { IconLabel, Offer, OfferKind } from "@shared/domain/entities/Offer";

/* Offer form values while editing. List fields hold one item per line. */
export interface OfferFormValues {
  kind: OfferKind;
  title: string;
  imageAlt: string;
  price: string;
  priceUnit: string;
  badge: string;
  icon: string;
  description: string;
  from: string;
  to: string;
  /* One route per line, for example "✈ Airport → Coron Town". */
  routes: string;
  /* One feature per line, for example "❄ Air-conditioned". */
  features: string;
}

export type OfferFormErrors = Partial<Record<keyof OfferFormValues | "image", string>>;

/*
  Splits "❄ Air-conditioned" into an icon and a label. The icon is an empty string when there is
  none.
*/
export function linesToIconLabels(lines: string): IconLabel[] {
  return lines.split("\n").flatMap((line) => {
    const text = line.trim();
    if (!text) return [];
    const match = /^([^\p{L}\p{N}\s]+)\s+(.+)$/u.exec(text);
    return [
      match?.[1] && match[2]
        ? { icon: match[1], label: match[2].trim() }
        : { icon: "", label: text },
    ];
  });
}

export function iconLabelsToLines(items: readonly IconLabel[]): string {
  return items.map(({ icon, label }) => (icon ? `${icon} ${label}` : label)).join("\n");
}

export function toOfferFormValues(kind: OfferKind, offer?: Offer): OfferFormValues {
  const values: OfferFormValues = {
    kind,
    title: offer?.title ?? "",
    imageAlt: offer?.imageAlt ?? "",
    price: offer?.price === undefined ? "" : String(offer.price),
    priceUnit: offer?.priceUnit ?? "",
    badge: "",
    icon: "",
    description: "",
    from: "",
    to: "",
    routes: "",
    features: "",
  };
  if (!offer) return values;
  switch (offer.kind) {
    case "van":
      return {
        ...values,
        badge: offer.badge ?? "",
        routes: iconLabelsToLines(offer.routes),
        features: iconLabelsToLines(offer.features),
      };
    case "ferry":
      return {
        ...values,
        from: offer.from,
        to: offer.to,
        features: iconLabelsToLines(offer.features),
      };
    case "extra":
      return { ...values, icon: offer.icon, description: offer.description };
  }
}

/* Fields that must be corrected before saving. An empty object means the form is valid. */
export function validateOfferForm(values: OfferFormValues, hasImage: boolean): OfferFormErrors {
  const errors: OfferFormErrors = {};
  if (!values.title.trim()) errors.title = "Give the offer a title.";
  if (!hasImage) errors.image = "Add a photo.";

  const price = values.price.trim();
  if (price === "") {
    if (values.kind === "van") errors.price = "Enter the price in pesos.";
  } else if (!/^\d+$/.test(price) || Number(price) > 1_000_000) {
    errors.price = "Use a whole number of pesos, e.g. 300.";
  }

  if (values.badge.trim().length > 40) errors.badge = "Keep the badge under 40 characters.";
  if ([...values.icon.trim()].length > 4) errors.icon = "Use one emoji, e.g. 🏨";
  if (values.description.trim().length > 1000) {
    errors.description = "Keep the description under 1,000 characters.";
  }
  return errors;
}

/* Builds the offer to save from form values that have already been validated. */
export function fromOfferFormValues(id: string, values: OfferFormValues, image: string): Offer {
  const title = values.title.trim();
  const base = { id, title, image, imageAlt: values.imageAlt.trim() || title };
  const price = values.price.trim() === "" ? undefined : Number(values.price);
  const priceUnit = values.priceUnit.trim();
  const optionalPrice = price === undefined ? {} : { price, ...(priceUnit ? { priceUnit } : {}) };

  switch (values.kind) {
    case "van": {
      const badge = values.badge.trim();
      return {
        ...base,
        kind: "van",
        price: price ?? 0,
        priceUnit,
        ...(badge ? { badge } : {}),
        routes: linesToIconLabels(values.routes),
        features: linesToIconLabels(values.features),
      };
    }
    case "ferry":
      return {
        ...base,
        kind: "ferry",
        from: values.from.trim(),
        to: values.to.trim(),
        ...optionalPrice,
        features: linesToIconLabels(values.features),
      };
    case "extra":
      return {
        ...base,
        kind: "extra",
        icon: values.icon.trim(),
        description: values.description.trim(),
        ...optionalPrice,
      };
  }
}
