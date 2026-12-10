import { describe, expect, it } from "vitest";
import type { TourBookingLine } from "@website/domain/entities/Booking";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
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

describe("priceTourBookings for private tours", () => {
  const RATE: PrivateTourRate = {
    id: "coron-a",
    tour: "Coron Island Tour A",
    ratesPerPax: {
      "1 pax": 6100,
      "2-3 pax": 3800,
      "4-5 pax": 2900,
      "6-8 pax": 2600,
      "9-10 pax": 2400,
    },
  };
  const privateLine = line({ bookingType: "Private" });

  it("charges the group size price once for the whole group", () => {
    expect(priceTourBookings([privateLine], [TOUR_A], 1, [RATE])[0]?.subtotal).toBe(6100);
    expect(priceTourBookings([privateLine], [TOUR_A], 2, [RATE])[0]?.subtotal).toBe(3800);
    const [priced] = priceTourBookings([privateLine], [TOUR_A], 3, [RATE]);
    expect(priced?.subtotal).toBe(3800);
    expect(priced?.pricePerPax).toBeNull();
    expect(priceTourBookings([privateLine], [TOUR_A], 10, [RATE])[0]?.subtotal).toBe(2400);
  });

  it("leaves groups over 10, and tours without private rates, to be quoted", () => {
    expect(priceTourBookings([privateLine], [TOUR_A], 11, [RATE])[0]?.subtotal).toBeNull();
    expect(priceTourBookings([privateLine], [TOUR_A], 3)[0]?.subtotal).toBeNull();
  });

  it("still charges joiners the package price", () => {
    const [priced] = priceTourBookings([line({})], [TOUR_A], 3, [RATE]);
    expect(priced?.pricePerPax).toBe(1700);
    expect(priced?.subtotal).toBe(5100);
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
