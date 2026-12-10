import { describe, expect, it } from "vitest";
import { type BookingRequest, createEmptyBookingForm } from "@website/domain/entities/Booking";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { bookingSubject, formatBookingTotal, summarizeBooking } from "./summarizeBooking";

const TOUR: TourPackage = {
  id: "coron-a",
  name: "Coron Island Tour A",
  pricePerPax: 1200,
  pickupWindow: "8:00 AM – 8:30 AM",
  duration: "Full-Day Island Tour",
  description: "",
  stops: [],
  photos: [],
};

const REQUEST: BookingRequest = {
  values: {
    ...createEmptyBookingForm({ guest: "g1", tour: "t1" }, TOUR.id),
    email: "maria@example.com",
    guests: [
      { id: "g1", name: "  Maria Santos ", age: "29", gender: "Female", nationality: "Filipino" },
      { id: "g2", name: "Ana Cruz", age: "", gender: "", nationality: "" },
    ],
    contactNumber: "09171234567",
    contactMethod: "WhatsApp",
    pickupLocation: "GMG Hotel, Room 204",
    maskAndSnorkel: "Yes",
    rentalAddOns: ["GoPro", "Drone"],
    equipmentAcknowledgement: "Agree",
    hasAgreedToTerms: true,
    isInformationConfirmed: "Yes",
  },
  tours: [
    {
      tour: TOUR,
      tourDate: "2026-12-24",
      bookingType: "Joiners",
      pricePerPax: 1200,
      subtotal: 2400,
    },
    {
      tour: { ...TOUR, name: "Dugong Watching" },
      tourDate: "2026-12-25",
      bookingType: "Private",
      pricePerPax: null,
      subtotal: null,
    },
  ],
  guestCount: 2,
  total: { amount: 2400, hasQuotedTours: true },
};

describe("summarizeBooking", () => {
  const summary = Object.fromEntries(summarizeBooking(REQUEST, new Date(2026, 11, 8, 9, 30)));

  it("lists every guest with their details, trimmed", () => {
    expect(summary["Guests"]).toBe("1. Maria Santos — 29 yrs, Female, Filipino\n2. Ana Cruz");
    expect(summary["Number of Guests (Pax)"]).toBe("2");
  });

  it("lists every tour with its date and price", () => {
    expect(summary["Tour Bookings"]).toContain("1. Coron Island Tour A (Joiners) — ");
    expect(summary["Tour Bookings"]).toContain("December 24, 2026 — ₱2,400");
    expect(summary["Tour Bookings"]).toContain("2. Dugong Watching (Private)");
    expect(summary["Tour Bookings"]).toContain("private rate to be quoted");
  });

  it("fills empty answers and lists", () => {
    expect(summary["Additional Notes"]).toBe("—");
    expect(summary["Equipment Issued"]).toBe("None");
    expect(summary["Equipment & Rental Add-ons"]).toBe("GoPro, Drone");
    expect(summary["Agreed to Terms and Conditions"]).toBe("Yes");
  });

  it("shows the total with the pending quote", () => {
    expect(summary["Total Price"]).toBe("₱2,400 + private tour quote");
  });
});

describe("formatBookingTotal", () => {
  it("handles priced, mixed and fully quoted bookings", () => {
    expect(formatBookingTotal({ amount: 3400, hasQuotedTours: false })).toBe("₱3,400");
    expect(formatBookingTotal({ amount: 0, hasQuotedTours: true })).toBe(
      "To be quoted by our team",
    );
  });
});

describe("bookingSubject", () => {
  it("names the first tour, how many more, and the guest count", () => {
    expect(bookingSubject(REQUEST)).toBe(
      "🌴 New Booking Request — Coron Island Tour A + 1 more (2 Pax)",
    );
  });
});
