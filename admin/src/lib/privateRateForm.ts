import {
  GROUP_SIZES,
  type GroupSize,
  type PrivateTourRate,
} from "@/domain/entities/PrivateTourRate";

/** A private tour's card while the owner edits it (prices stay text until saved). */
export interface PrivateRateDraft {
  tour: string;
  prices: Record<GroupSize, string>;
  isBestValue: boolean;
}

export function toRateDraft(rate?: PrivateTourRate): PrivateRateDraft {
  const prices = {} as Record<GroupSize, string>;
  for (const size of GROUP_SIZES) prices[size] = rate ? String(rate.ratesPerPax[size]) : "";
  return { tour: rate?.tour ?? "", prices, isBestValue: rate?.isBestValue === true };
}

/** The saved rate, or the first problem to fix. */
export function fromRateDraft(
  id: string,
  draft: PrivateRateDraft,
): { rate: PrivateTourRate } | { error: string } {
  const tour = draft.tour.trim();
  if (!tour) return { error: "Give the tour a name." };

  const ratesPerPax = {} as Record<GroupSize, number>;
  for (const size of GROUP_SIZES) {
    const price = Number(draft.prices[size]);
    if (draft.prices[size].trim() === "" || !Number.isInteger(price) || price <= 0) {
      return { error: `Enter a whole peso price for ${size}.` };
    }
    ratesPerPax[size] = price;
  }
  return { rate: { id, tour, ratesPerPax, ...(draft.isBestValue ? { isBestValue: true } : {}) } };
}

export function isSameDraft(first: PrivateRateDraft, second: PrivateRateDraft): boolean {
  return (
    first.tour === second.tour &&
    first.isBestValue === second.isBestValue &&
    GROUP_SIZES.every((size) => first.prices[size] === second.prices[size])
  );
}
