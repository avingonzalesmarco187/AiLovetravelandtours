/** A small icon + text pair, e.g. { icon: "❄", label: "Air-conditioned" }. */
export interface IconLabel {
  icon: string;
  label: string;
}

/** The three kinds of offer, one section each on the Offers page. */
export const OFFER_KINDS = ["van", "ferry", "extra"] as const;

export type OfferKind = (typeof OFFER_KINDS)[number];

interface OfferBase {
  id: string;
  title: string;
  /** Path inside /public, or a full URL for a photo uploaded in the dashboard. */
  image: string;
  imageAlt: string;
}

/** Airport ↔ town van transfer. */
export interface VanOffer extends OfferBase {
  kind: "van";
  price: number;
  /** e.g. "per person", "one way". */
  priceUnit: string;
  badge?: string;
  routes: IconLabel[];
  features: IconLabel[];
}

/** A ferry ticket between two places. The price is optional ("ask us" when missing). */
export interface FerryOffer extends OfferBase {
  kind: "ferry";
  from: string;
  to: string;
  price?: number;
  priceUnit?: string;
  features: IconLabel[];
}

/** Hotel booking, massage, motorcycle rental and similar. The price is optional. */
export interface ExtraService extends OfferBase {
  kind: "extra";
  icon: string;
  description: string;
  price?: number;
  priceUnit?: string;
}

export type Offer = VanOffer | FerryOffer | ExtraService;

/** The offers of one kind, keeping their order. */
export function offersOfKind<TKind extends OfferKind>(
  offers: readonly Offer[],
  kind: TKind,
): Extract<Offer, { kind: TKind }>[] {
  return offers.filter((offer): offer is Extract<Offer, { kind: TKind }> => offer.kind === kind);
}
