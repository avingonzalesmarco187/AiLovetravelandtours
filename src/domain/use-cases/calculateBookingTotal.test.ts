import { describe, expect, it } from "vitest";
import { calculateBookingTotal, clampGuests } from "./calculateBookingTotal";

describe("clampGuests", () => {
  it("keeps valid guest counts", () => {
    expect(clampGuests(1)).toBe(1);
    expect(clampGuests(12)).toBe(12);
    expect(clampGuests(100)).toBe(100);
  });

  it("clamps to the 1–100 range", () => {
    expect(clampGuests(0)).toBe(1);
    expect(clampGuests(-5)).toBe(1);
    expect(clampGuests(250)).toBe(100);
  });

  it("drops decimals and treats invalid numbers as 1", () => {
    expect(clampGuests(3.7)).toBe(3);
    expect(clampGuests(Number.NaN)).toBe(1);
    expect(clampGuests(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe("calculateBookingTotal", () => {
  it("multiplies the per-person price by the number of guests", () => {
    expect(calculateBookingTotal(1700, 3)).toBe(5100);
  });

  it("uses the clamped guest count", () => {
    expect(calculateBookingTotal(800, 0)).toBe(800);
    expect(calculateBookingTotal(800, 500)).toBe(80_000);
  });
});
