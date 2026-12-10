import { describe, expect, it } from "vitest";
import { OFFERS } from "@shared/data/content/offers";
import { parseOfferRow, toOfferRow } from "./offerRows";

describe("offer rows", () => {
  it("round-trips every built-in offer", () => {
    for (const [index, offer] of OFFERS.entries()) {
      expect(parseOfferRow(toOfferRow(offer, index))).toEqual(offer);
    }
  });

  it("keeps only the columns each kind uses", () => {
    const van = OFFERS.find((offer) => offer.kind === "van");
    if (!van) throw new Error("no van");
    const row = toOfferRow(van, 0);
    expect(row).toMatchObject({ kind: "van", route_from: "", description: "", icon: "" });
  });

  it("adds an optional price to ferries and extras, and drops a blank badge", () => {
    const ferry = parseOfferRow({
      id: "f",
      kind: "ferry",
      title: "Ferry",
      image: "a.jpg",
      price: 1800,
      price_unit: "per person",
      route_from: "Coron",
      route_to: "El Nido",
      badge: "",
    });
    expect(ferry).toMatchObject({ price: 1800, priceUnit: "per person", from: "Coron" });
    expect(ferry).not.toHaveProperty("badge");
  });

  it("skips broken rows", () => {
    expect(parseOfferRow({ id: "v", kind: "van", title: "Van", image: "a.jpg" })).toBeNull();
    expect(parseOfferRow({ id: "x", kind: "boat", title: "?", image: "a.jpg" })).toBeNull();
    expect(parseOfferRow({ id: "e", kind: "extra", title: "No image" })).toBeNull();
  });
});
