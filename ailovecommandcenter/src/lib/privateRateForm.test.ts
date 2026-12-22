import { describe, expect, it } from "vitest";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { fromRateDraft, toRateDraft } from "./privateRateForm";

const RATE: PrivateTourRate = {
  id: "r1",
  tour: "Coron Town Tour",
  ratesPerPax: {
    "1 pax": 3700,
    "2-3 pax": 2500,
    "4-5 pax": 1900,
    "6-8 pax": 1800,
    "9-10 pax": 1600,
  },
};

describe("private rate drafts", () => {
  it("round-trips a rate", () => {
    expect(fromRateDraft("r1", toRateDraft(RATE))).toEqual({ rate: RATE });
    expect(fromRateDraft("r1", { ...toRateDraft(RATE), isBestValue: true })).toEqual({
      rate: { ...RATE, isBestValue: true },
    });
  });

  it("names the first problem", () => {
    expect(fromRateDraft("r1", { ...toRateDraft(RATE), tour: " " })).toEqual({
      error: "Give the tour a name.",
    });
    const draft = toRateDraft(RATE);
    expect(fromRateDraft("r1", { ...draft, prices: { ...draft.prices, "4-5 pax": "0" } })).toEqual({
      error: "Enter a whole peso price for 4-5 pax.",
    });
  });
});
