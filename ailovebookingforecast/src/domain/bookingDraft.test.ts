import { describe, expect, it } from "vitest";
import {
  draftFromBooking,
  draftToPayload,
  emptyDraft,
  emptyGuestDraft,
  previewTotals,
  syncWithGuests,
  validateDraft,
} from "./bookingDraft";
import type { Catalogue } from "./catalogue";
import { booking } from "./fixtures";

const TWO_GUESTS = {
  guests: [
    { name: "Ana Cruz", age: 30, gender: "Female", nationality: "PH" },
    { name: "Ben Cruz", age: 32, gender: "Male", nationality: "PH" },
  ],
};

const CATALOGUE: Catalogue = {
  joiners: [{ id: "coron-a", name: "Coron Island Tour A", price: 1200 }],
  privates: [
    {
      id: "reef-and-wrecks",
      name: "Reef & Wrecks",
      rates: { "1 pax": 6850, "2-3 pax": 4550, "4-5 pax": 3300, "6-8 pax": 2900, "9-10 pax": 2700 },
    },
  ],
};

describe("booking form", () => {
  it("previews price × passengers + charges − discounts", () => {
    const start = emptyDraft("2026-12-11");
    const draft = syncWithGuests({
      ...start,
      phone: "0917",
      guests: [emptyGuestDraft("Walk In"), emptyGuestDraft("Guest 2"), emptyGuestDraft("Guest 3")],
      tours: [
        { ...start.tours[0]!, tourId: "coron-a" },
        { ...start.tours[0]!, key: "x", tourId: "reef-and-wrecks", bookingType: "Private" },
      ],
    });
    expect(draft.customerName).toBe("Walk In");
    expect(draft.tours.map((tour) => tour.pax)).toEqual(["3", "3"]);
    draft.adjustments = [
      { key: "c", kind: "charge", label: "GoPro", amount: "500" },
      { key: "d", kind: "discount", label: "Promo", amount: "100.25" },
    ];
    expect(previewTotals(draft, CATALOGUE)).toEqual({
      toursTotal: 3600 + 4550,
      charges: 500,
      discounts: 100.25,
      total: 8549.75,
      needsQuote: false,
    });
    expect(validateDraft(draft)).toEqual({});
  });

  it("keeps a saved price while the line is unchanged", () => {
    const draft = draftFromBooking(booking(TWO_GUESTS));
    const changedCatalogue = { ...CATALOGUE, joiners: [] };
    expect(previewTotals(draft, changedCatalogue).toursTotal).toBe(2400);
    draft.tours[0]!.pax = "3";
    expect(previewTotals(draft, changedCatalogue).needsQuote).toBe(true);
  });

  it("flags missing and invalid fields", () => {
    const draft = emptyDraft("");
    draft.adjustments = [{ key: "a", kind: "charge", label: "", amount: "-5" }];
    const errors = validateDraft(draft);
    expect(Object.keys(errors).sort()).toEqual(
      [
        "adjustments.0.amount",
        "adjustments.0.label",
        "guests.0.name",
        "phone",
        "tours.0.tour",
        "tours.0.tourDate",
      ].sort(),
    );
  });

  it("builds the save_booking payload", () => {
    const draft = draftFromBooking(booking(TWO_GUESTS));
    draft.tours[0]!.priceSource = "manual";
    draft.tours[0]!.unitPrice = "₱1,500.50";
    const payload = draftToPayload(draft, { id: "b1" });
    expect(payload).toMatchObject({ id: "b1", customer_name: "Ana Cruz" });
    expect((payload.tours as Record<string, unknown>[])[0]).toMatchObject({
      id: "t1",
      price_source: "manual",
      unit_price: "1500.5",
      pax: "2",
    });
  });

  it("uses the booking name as the lead guest when no guests were saved", () => {
    const draft = draftFromBooking(booking());
    expect(draft.guests.map((guest) => guest.name)).toEqual(["Ana Cruz"]);
    expect(draft.tours[0]!.pax).toBe("1");
  });
});
