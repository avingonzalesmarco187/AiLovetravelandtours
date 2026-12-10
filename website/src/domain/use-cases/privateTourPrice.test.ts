import { describe, expect, it } from "vitest";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { groupSizeFor, privatePricePerPax, privateRateAsTour } from "./privateTourPrice";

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

describe("groupSizeFor", () => {
  it("puts every group of 1 to 10 in its bracket", () => {
    expect([1, 2, 3, 4, 5, 6, 8, 9, 10].map(groupSizeFor)).toEqual([
      "1 pax",
      "2-3 pax",
      "2-3 pax",
      "4-5 pax",
      "4-5 pax",
      "6-8 pax",
      "6-8 pax",
      "9-10 pax",
      "9-10 pax",
    ]);
  });

  it("has no bracket for an empty or very large group", () => {
    expect(groupSizeFor(0)).toBeNull();
    expect(groupSizeFor(11)).toBeNull();
  });
});

describe("privatePricePerPax", () => {
  it("reads the price for the group size", () => {
    expect(privatePricePerPax(RATE, 1)).toBe(3700);
    expect(privatePricePerPax(RATE, 7)).toBe(1800);
    expect(privatePricePerPax(RATE, 12)).toBeNull();
  });
});

describe("privateRateAsTour", () => {
  it("lists the private tour under its own id with its lowest price", () => {
    expect(privateRateAsTour(RATE)).toMatchObject({
      id: "r1",
      name: "Coron Town Tour",
      pricePerPax: 1600,
    });
  });
});
