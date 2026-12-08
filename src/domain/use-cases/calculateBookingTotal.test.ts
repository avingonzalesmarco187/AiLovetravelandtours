import { describe, expect, it } from "vitest";
import type { TourBookingLine } from "@/domain/entities/Booking";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { calculateBookingTotal, priceTourBookings, priceTourLine } from "./calculateBookingTotal";

const TOUR_A: TourPackage = {
  id: "coron-a",
  name: "Coron Island Tour A",
  pricePerPax: 1700,
  pickupWindow: "8:00 AM",
  duration: "Full day",
  description: "",
  stops: [],
  photos: [],
};
const TOUR_B: TourPackage = {
  ...TOUR_A,
  id: "coron-b",
  name: "Coron Island Tour B",
  pricePerPax: 800,
};

const line = (overrides: Partial<TourBookingLine>): TourBookingLine => ({
  id: "t1",
  tourDate: "2026-12-24",
  tourId: "coron-a",
  bookingType: "Joiners",
  ...overrides,
});

describe("priceTourLine", () => {
  it("multiplies the per-person price by the guests for joiners", () => {
    expect(priceTourLine(1700, "Joiners", 3)).toBe(5100);
  });

  it("leaves private tours to be quoted", () => {
    expect(priceTourLine(1700, "Private", 3)).toBeNull();
  });
});

describe("priceTourBookings", () => {
  it("matches lines to packages and skips unfinished lines", () => {
    const priced = priceTourBookings(
      [line({}), line({ id: "t2", tourId: "" }), line({ id: "t3", bookingType: "" })],
      [TOUR_A, TOUR_B],
      2,
    );
    expect(priced).toHaveLength(1);
    expect(priced[0]?.tour.name).toBe("Coron Island Tour A");
    expect(priced[0]?.subtotal).toBe(3400);
  });
});

describe("calculateBookingTotal", () => {
  it("adds every priced tour", () => {
    const priced = priceTourBookings(
      [line({}), line({ id: "t2", tourId: "coron-b" })],
      [TOUR_A, TOUR_B],
      2,
    );
    expect(calculateBookingTotal(priced)).toEqual({ amount: 5000, hasQuotedTours: false });
  });

  it("flags private tours that still need a quote", () => {
    const priced = priceTourBookings(
      [line({}), line({ id: "t2", bookingType: "Private" })],
      [TOUR_A],
      1,
    );
    expect(calculateBookingTotal(priced)).toEqual({ amount: 1700, hasQuotedTours: true });
  });
});
