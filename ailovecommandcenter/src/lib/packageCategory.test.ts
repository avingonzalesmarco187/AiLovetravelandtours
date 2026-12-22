import { describe, expect, it } from "vitest";
import { moveItem, packageCategory, pickupStart } from "./packageCategory";

describe("packageCategory", () => {
  it("sorts the built-in durations into the three filter groups", () => {
    expect(packageCategory("Full-Day Island Tour")).toBe("full-day");
    expect(packageCategory("Half-Day Town Tour")).toBe("half-day");
    expect(packageCategory("Evening Tour")).toBe("evening");
    expect(packageCategory("Sunrise Wildlife Encounter")).toBe("evening");
  });
});

describe("pickupStart", () => {
  it("returns the first time of the window", () => {
    expect(pickupStart("8:00 AM – 8:30 AM")).toBe("8:00 AM");
    expect(pickupStart("7:00 AM-8:00 AM")).toBe("7:00 AM");
    expect(pickupStart("")).toBe("");
  });
});

describe("moveItem", () => {
  it("moves an item forwards and backwards", () => {
    expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("leaves the list unchanged for positions outside it", () => {
    expect(moveItem(["a", "b"], 0, 5)).toEqual(["a", "b"]);
  });
});
