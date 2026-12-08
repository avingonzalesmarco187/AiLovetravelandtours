/** Group-size brackets used for private tour pricing. */
export const GROUP_SIZES = ["1 pax", "2-3 pax", "4-5 pax", "6-8 pax", "9-10 pax"] as const;

export type GroupSize = (typeof GROUP_SIZES)[number];

/** A private tour with a per-person rate for each group size. */
export interface PrivateTourRate {
  /** Stable id, e.g. "coron-town-tour" or a database UUID. */
  id: string;
  tour: string;
  ratesPerPax: Record<GroupSize, number>;
  isBestValue?: boolean;
}
