import { describe, expect, it } from "vitest";
import {
  draftFromBooking,
  draftToPayload,
  emptyDraft,
  previewTotals,
  validateDraft,
} from "./bookingDraft";
import type { Catalogue } from "./catalogue";
import { booking } from "./fixtures";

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
    const draft = emptyDraft("2026-12-11");
    draft.customerName = "Walk In";
    draft.phone = "0917";
    draft.tours = [
      { ...draft.tours[0]!, tourId: "coron-a", pax: "3" },
      { ...draft.tours[0]!, key: "x", tourId: "reef-and-wrecks", bookingType: "Private", pax: "2" },
    ];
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
    const draft = draftFromBooking(booking());
    const changedCatalogue = { ...CATALOGUE, joiners: [] };
    expect(previewTotals(draft, changedCatalogue).toursTotal).toBe(2400);
    draft.tours[0]!.pax = "3";
    expect(previewTotals(draft, changedCatalogue).needsQuote).toBe(true);
  });

  it("flags missing and invalid fields", () => {
    const draft = emptyDraft("");
    draft.tours[0]!.pax = "0";
    draft.adjustments = [{ key: "a", kind: "charge", label: "", amount: "-5" }];
    const errors = validateDraft(draft);
    expect(Object.keys(errors).sort()).toEqual(
      [
        "adjustments.0.amount",
        "adjustments.0.label",
        "customerName",
        "phone",
        "tours.0.pax",
        "tours.0.tour",
        "tours.0.tourDate",
      ].sort(),
    );
  });

  it("builds the save_booking payload", () => {
    const draft = draftFromBooking(booking());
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
});
