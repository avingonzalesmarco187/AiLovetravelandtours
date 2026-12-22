import {
  type ExtraService,
  type FerryOffer,
  type IconLabel,
  type Offer,
  OFFER_KINDS,
  type OfferKind,
  type VanOffer,
} from "@shared/domain/entities/Offer";
import { isRecord, readNumber, readString } from "@shared/lib/jsonGuards";

/*
  A row from public.offers (see ailovecommandcenter/backend/schema.sql). Columns that an offer type does not use
  are left empty.
*/
export interface OfferRow {
  id: string;
  kind: OfferKind;
  title: string;
  image: string;
  image_alt: string;
  price: number | null;
  price_unit: string;
  badge: string | null;
  icon: string;
  description: string;
  route_from: string;
  route_to: string;
  routes: IconLabel[];
  features: IconLabel[];
  sort_order: number;
}

function _readIconLabels(value: unknown): IconLabel[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    const label = readString(item.label);
    return label ? [{ icon: readString(item.icon) ?? "", label }] : [];
  });
}

function _readKind(value: unknown): OfferKind | undefined {
  return OFFER_KINDS.find((kind) => kind === value);
}

/* Converts a row into an offer. Returns null if a field required by the page is missing. */
export function parseOfferRow(row: unknown): Offer | null {
  if (!isRecord(row)) return null;
  const id = readString(row.id);
  const kind = _readKind(row.kind);
  const title = readString(row.title);
  const image = readString(row.image);
  if (!id || !kind || !title || !image) return null;

  const base = { id, title, image, imageAlt: readString(row.image_alt) ?? title };
  const price = readNumber(row.price);
  const priceUnit = readString(row.price_unit);
  const optionalPrice = price === undefined ? {} : { price, ...(priceUnit ? { priceUnit } : {}) };

  switch (kind) {
    case "van": {
      /* Van offers always display a price. */
      if (price === undefined) return null;
      const badge = readString(row.badge);
      const van: VanOffer = {
        ...base,
        kind,
        price,
        priceUnit: priceUnit ?? "",
        ...(badge ? { badge } : {}),
        routes: _readIconLabels(row.routes),
        features: _readIconLabels(row.features),
      };
      return van;
    }
    case "ferry": {
      const ferry: FerryOffer = {
        ...base,
        kind,
        from: readString(row.route_from) ?? "",
        to: readString(row.route_to) ?? "",
        ...optionalPrice,
        features: _readIconLabels(row.features),
      };
      return ferry;
    }
    case "extra": {
      const extra: ExtraService = {
        ...base,
        kind,
        icon: readString(row.icon) ?? "",
        description: readString(row.description) ?? "",
        ...optionalPrice,
      };
      return extra;
    }
  }
}

function _cleanIconLabels(items: readonly IconLabel[]): IconLabel[] {
  return items
    .map(({ icon, label }) => ({ icon: icon.trim(), label: label.trim() }))
    .filter((item) => item.label !== "");
}

export function toOfferRow(offer: Offer, sortOrder: number): OfferRow {
  const empty = {
    price: null,
    price_unit: "",
    badge: null,
    icon: "",
    description: "",
    route_from: "",
    route_to: "",
    routes: [],
    features: [],
  };
  const base = {
    ...empty,
    id: offer.id,
    kind: offer.kind,
    title: offer.title.trim(),
    image: offer.image,
    image_alt: offer.imageAlt.trim(),
    sort_order: sortOrder,
  };

  switch (offer.kind) {
    case "van":
      return {
        ...base,
        price: Math.round(offer.price),
        price_unit: offer.priceUnit.trim(),
        badge: offer.badge?.trim() || null,
        routes: _cleanIconLabels(offer.routes),
        features: _cleanIconLabels(offer.features),
      };
    case "ferry":
      return {
        ...base,
        price: offer.price === undefined ? null : Math.round(offer.price),
        price_unit: offer.priceUnit?.trim() ?? "",
        route_from: offer.from.trim(),
        route_to: offer.to.trim(),
        features: _cleanIconLabels(offer.features),
      };
    case "extra":
      return {
        ...base,
        price: offer.price === undefined ? null : Math.round(offer.price),
        price_unit: offer.priceUnit?.trim() ?? "",
        icon: offer.icon.trim(),
        description: offer.description.trim(),
      };
  }
}
