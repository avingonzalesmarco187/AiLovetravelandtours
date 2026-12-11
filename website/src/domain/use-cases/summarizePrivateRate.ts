import {
  GROUP_SIZES,
  type GroupSize,
  type PrivateTourRate,
} from "@shared/domain/entities/PrivateTourRate";

export interface PrivateRateLine {
  size: GroupSize;
  /* Total price for the whole group. */
  price: number;
  /* Price as a percentage of the solo (1 pax) price. Used for the bar widths. */
  shareOfSoloPrice: number;
}

export interface PrivateRateSummary {
  /* Lowest price on the list, which is the largest group size. */
  fromPrice: number;
  lines: PrivateRateLine[];
}

/* Calculates the starting price and the bar widths for a private tour. */
export function summarizePrivateRate({ ratesPerPax }: PrivateTourRate): PrivateRateSummary {
  const prices = GROUP_SIZES.map((size) => ratesPerPax[size]);
  const soloPrice = Math.max(...prices);
  const fromPrice = Math.min(...prices);

  return {
    fromPrice,
    lines: GROUP_SIZES.map((size) => ({
      size,
      price: ratesPerPax[size],
      shareOfSoloPrice: soloPrice > 0 ? Math.round((ratesPerPax[size] / soloPrice) * 100) : 0,
    })),
  };
}
