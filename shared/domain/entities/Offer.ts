/* Icon and text, for example { icon: "❄", label: "Air-conditioned" }. */
export interface IconLabel {
  icon: string;
  label: string;
}

/* The three offer types. Each has its own section on the Offers page. */
export const OFFER_KINDS = ["van", "ferry", "extra"] as const;

export type OfferKind = (typeof OFFER_KINDS)[number];

interface OfferBase {
  id: string;
  title: string;
  /* Path inside /public, or the full URL for images uploaded in the dashboard. */
  image: string;
  imageAlt: string;
}

/* Van transfer between the airport and town. */
export interface VanOffer extends OfferBase {
  kind: "van";
  price: number;
  /* For example "per person" or "one way". */
  priceUnit: string;
  badge?: string;
  routes: IconLabel[];
  features: IconLabel[];
}

/* Ferry ticket between two locations. The price is optional; without it the card shows "ask us". */
export interface FerryOffer extends OfferBase {
  kind: "ferry";
  from: string;
  to: string;
  price?: number;
  priceUnit?: string;
  features: IconLabel[];
}

/* Hotel booking, massage, motorbike rental and similar services. The price is optional. */
export interface ExtraService extends OfferBase {
  kind: "extra";
  icon: string;
  description: string;
  price?: number;
  priceUnit?: string;
}

export type Offer = VanOffer | FerryOffer | ExtraService;

/* Offers of a single type, in their original order. */
export function offersOfKind<TKind extends OfferKind>(
  offers: readonly Offer[],
  kind: TKind,
): Extract<Offer, { kind: TKind }>[] {
  return offers.filter((offer): offer is Extract<Offer, { kind: TKind }> => offer.kind === kind);
}
