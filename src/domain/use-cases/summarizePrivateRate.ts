import {
  GROUP_SIZES,
  type GroupSize,
  type PrivateTourRate,
} from "@/domain/entities/PrivateTourRate";

export interface PrivateRateLine {
  size: GroupSize;
  pricePerPax: number;
  /** Price as a share of the solo (1 pax) price, 0–100. Drives the price bars. */
  shareOfSoloPrice: number;
}

export interface PrivateRateSummary {
  /** Lowest per-person price (the biggest group). */
  fromPrice: number;
  /** How much cheaper per person the biggest group is than going solo, in whole percent. */
  maxSavingsPercent: number;
  lines: PrivateRateLine[];
}

/** Works out the "from" price, the group saving and the bar sizes for one private tour. */
export function summarizePrivateRate({ ratesPerPax }: PrivateTourRate): PrivateRateSummary {
  const prices = GROUP_SIZES.map((size) => ratesPerPax[size]);
  const soloPrice = Math.max(...prices);
  const fromPrice = Math.min(...prices);

  return {
    fromPrice,
    maxSavingsPercent: soloPrice > 0 ? Math.round((1 - fromPrice / soloPrice) * 100) : 0,
    lines: GROUP_SIZES.map((size) => ({
      size,
      pricePerPax: ratesPerPax[size],
      shareOfSoloPrice: soloPrice > 0 ? Math.round((ratesPerPax[size] / soloPrice) * 100) : 0,
    })),
  };
}
