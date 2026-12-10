import { describe, expect, it } from "vitest";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { summarizePrivateRate } from "./summarizePrivateRate";

const CORON_TOWN: PrivateTourRate = {
  id: "coron-town-tour",
  tour: "Coron Town Tour",
  ratesPerPax: {
    "1 pax": 3700,
    "2-3 pax": 2500,
    "4-5 pax": 1900,
    "6-8 pax": 1800,
    "9-10 pax": 1600,
  },
};

describe("summarizePrivateRate", () => {
  const summary = summarizePrivateRate(CORON_TOWN);

  it("starts from the biggest-group price", () => {
    expect(summary.fromPrice).toBe(1600);
  });

  it("works out the saving versus going solo", () => {
    expect(summary.maxSavingsPercent).toBe(57);
  });

  it("sizes each bar against the solo price, in group-size order", () => {
    expect(summary.lines.map((line) => line.size)).toEqual([
      "1 pax",
      "2-3 pax",
      "4-5 pax",
      "6-8 pax",
      "9-10 pax",
    ]);
    expect(summary.lines[0]?.shareOfSoloPrice).toBe(100);
    expect(summary.lines[4]?.shareOfSoloPrice).toBe(43);
  });
});
