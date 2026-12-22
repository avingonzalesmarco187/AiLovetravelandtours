import { describe, expect, it } from "vitest";
import { OFFERS } from "@shared/data/content/offers";
import {
  fromOfferFormValues,
  iconLabelsToLines,
  linesToIconLabels,
  toOfferFormValues,
  validateOfferForm,
} from "./offerForm";

describe("icon + label lines", () => {
  it("splits a leading emoji from the text", () => {
    expect(linesToIconLabels("❄ Air-conditioned\n\n🧑‍✈️ Professional Driver\nNo icon")).toEqual([
      { icon: "❄", label: "Air-conditioned" },
      { icon: "🧑‍✈️", label: "Professional Driver" },
      { icon: "", label: "No icon" },
    ]);
  });

  it("round-trips", () => {
    const items = [
      { icon: "✈", label: "Airport → Coron Town" },
      { icon: "", label: "Hotel pick-up" },
    ];
    expect(linesToIconLabels(iconLabelsToLines(items))).toEqual(items);
  });
});

describe("offer form", () => {
  it("round-trips every built-in offer through the form", () => {
    for (const offer of OFFERS) {
      const values = toOfferFormValues(offer.kind, offer);
      expect(validateOfferForm(values, true)).toEqual({});
      expect(fromOfferFormValues(offer.id, values, offer.image)).toEqual(offer);
    }
  });

  it("needs a title, a photo and (for vans) a price", () => {
    const errors = validateOfferForm(toOfferFormValues("van"), false);
    expect(Object.keys(errors).sort()).toEqual(["image", "price", "title"]);
    expect(validateOfferForm({ ...toOfferFormValues("extra"), title: "Spa" }, true)).toEqual({});
  });

  it("refuses prices that aren't whole pesos", () => {
    const values = { ...toOfferFormValues("ferry"), title: "Ferry", price: "12.50" };
    expect(validateOfferForm(values, true).price).toBeDefined();
  });

  it("saves an optional price only when filled in", () => {
    const values = { ...toOfferFormValues("extra"), title: "Spa", icon: "💆" };
    expect(fromOfferFormValues("x", values, "a.jpg")).not.toHaveProperty("price");
    expect(
      fromOfferFormValues("x", { ...values, price: "800", priceUnit: "per hour" }, "a.jpg"),
    ).toMatchObject({ price: 800, priceUnit: "per hour" });
  });
});
