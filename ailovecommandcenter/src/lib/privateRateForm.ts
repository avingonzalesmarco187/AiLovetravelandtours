import {
  GROUP_SIZES,
  type GroupSize,
  type PrivateTourRate,
} from "@shared/domain/entities/PrivateTourRate";

/* Private tour form values while editing. Prices are kept as text until the form is saved. */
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

/* Either the rate to save or the first validation error. */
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

/* "2-3 pax" is shown as "2–3 pax". */
export function groupLabel(size: string): string {
  return size.replace("-", "–");
}
