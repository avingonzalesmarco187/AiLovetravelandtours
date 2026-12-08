import { describe, expect, it } from "vitest";
import type { BookingRequest } from "@/domain/entities/Booking";
import { bookingSubject, summarizeBooking } from "./summarizeBooking";

const REQUEST: BookingRequest = {
  tour: {
    id: "coron-a",
    name: "Coron Island Tour A",
    pricePerPax: 1200,
    pickupWindow: "8:00 AM – 8:30 AM",
    duration: "Full-Day Island Tour",
    description: "",
    stops: [],
    photos: [],
  },
  guests: 2,
  totalPrice: 2400,
  values: {
    fullName: "  Maria Santos ",
    contactNumber: "09171234567",
    contactMethod: "WhatsApp",
    email: "maria@example.com",
    tourDate: "2026-12-24",
    pickupLocation: "GMG Hotel",
    foodAllergy: "None",
    specialRequests: "Birthday surprise",
    additionalNotes: "",
  },
};

describe("summarizeBooking", () => {
  const summary = Object.fromEntries(summarizeBooking(REQUEST, new Date(2026, 11, 8, 9, 30)));

  it("includes the tour, price and total in pesos", () => {
    expect(summary["Tour Package"]).toBe("Coron Island Tour A — ₱1,200 php/Pax");
    expect(summary["Total Price"]).toBe("₱2,400");
    expect(summary["Number of Guests (Pax)"]).toBe("2");
  });

  it("trims guest input and fills empty notes with a dash", () => {
    expect(summary["Full Name"]).toBe("Maria Santos");
    expect(summary["Additional Notes"]).toBe("—");
  });

  it("writes the tour date in full without shifting the day", () => {
    expect(summary["Date of Tour"]).toContain("December");
    expect(summary["Date of Tour"]).toContain("24");
  });
});

describe("bookingSubject", () => {
  it("names the tour and guest count", () => {
    expect(bookingSubject(REQUEST)).toBe("🌴 New Booking Request — Coron Island Tour A (2 Pax)");
  });
});
