import { describe, expect, it } from "vitest";
import { createEmptyBookingForm, type BookingRequest } from "@website/domain/entities/Booking";
import { EmailBookingRepository } from "./EmailBookingRepository";
import { websiteBookingPayload } from "./SupabaseBookingRecorder";

const TOUR = {
  id: "coron-a",
  name: "Coron Island Tour A",
  pricePerPax: 1200,
  pickupWindow: "",
  duration: "",
  description: "",
  stops: [],
  photos: [],
};

function _request(): BookingRequest {
  const values = createEmptyBookingForm({ guest: "g", tour: "t" }, "coron-a");
  values.email = " ana@x.com ";
  values.contactNumber = "0917";
  values.guests[0]!.name = "Ana Cruz";
  values.foodAllergy = "Peanuts";
  return {
    values,
    tours: [
      {
        tour: TOUR,
        tourDate: "2026-12-20",
        bookingType: "Joiners",
        pricePerPax: 1200,
        subtotal: 2400,
      },
    ],
    guestCount: 2,
    total: { amount: 2400, hasQuotedTours: false },
  };
}

describe("websiteBookingPayload", () => {
  it("sends the booking without prices, which the database looks up", () => {
    const payload = websiteBookingPayload(_request(), "key-1");
    expect(payload).toMatchObject({
      client_key: "key-1",
      customer_name: "Ana Cruz",
      email: "ana@x.com",
      phone: "0917",
      tours: [{ tour_id: "coron-a", tour_date: "2026-12-20", booking_type: "Joiners", pax: "2" }],
      details: { foodAllergy: "Peanuts" },
    });
    expect(JSON.stringify(payload)).not.toContain("1200");
  });
});

describe("EmailBookingRepository", () => {
  it("adds the reference to the email", async () => {
    const sent: string[] = [];
    const repository = new EmailBookingRepository(
      async (subject) => void sent.push(subject),
      async () => "AL2612-00042",
    );
    await expect(repository.submit(_request(), "k")).resolves.toEqual({
      reference: "AL2612-00042",
    });
    expect(sent[0]).toMatch(/^\[AL2612-00042\] /);
  });

  it("still emails the booking when it cannot be saved", async () => {
    const repository = new EmailBookingRepository(
      async () => undefined,
      async () => {
        throw new Error("offline");
      },
    );
    await expect(repository.submit(_request(), "k")).resolves.toEqual({ reference: null });
  });

  it("succeeds when saved but the email fails, and fails only when both fail", async () => {
    const failingEmail = async () => {
      throw new Error("mail down");
    };
    await expect(
      new EmailBookingRepository(failingEmail, async () => "AL2612-00001").submit(_request(), "k"),
    ).resolves.toEqual({ reference: "AL2612-00001" });
    await expect(new EmailBookingRepository(failingEmail).submit(_request(), "k")).rejects.toThrow(
      /couldn't send/,
    );
  });
});
