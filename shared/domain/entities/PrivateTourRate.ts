/* Group size brackets for private tour prices. */
export const GROUP_SIZES = ["1 pax", "2-3 pax", "4-5 pax", "6-8 pax", "9-10 pax"] as const;

export type GroupSize = (typeof GROUP_SIZES)[number];

/* A private tour with one price for the whole group, for each group size. */
export interface PrivateTourRate {
  /* Stable id, for example coron-town-tour, or a UUID from the database. */
  id: string;
  tour: string;
  ratesPerPax: Record<GroupSize, number>;
  isBestValue?: boolean;
}
