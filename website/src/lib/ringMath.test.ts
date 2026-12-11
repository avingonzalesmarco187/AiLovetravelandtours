import { describe, expect, it } from "vitest";
import { angleForIndex, frontIndex, normalizeAngle, ringRadius } from "./ringMath";

describe("normalizeAngle", () => {
  it("wraps any angle into -180 … 180", () => {
    expect(normalizeAngle(0)).toBe(0);
    expect(normalizeAngle(190)).toBe(-170);
    expect(normalizeAngle(-190)).toBe(170);
    expect(normalizeAngle(720 + 45)).toBe(45);
  });
});

describe("frontIndex", () => {
  it("finds the card facing the viewer", () => {
    expect(frontIndex(0, 6)).toBe(0);
    expect(frontIndex(-60, 6)).toBe(1);
    expect(frontIndex(-50, 6)).toBe(1);
    expect(frontIndex(60, 6)).toBe(5);
    expect(frontIndex(-360 * 3 - 120, 6)).toBe(2);
  });
});

describe("angleForIndex", () => {
  it("takes the shortest way round", () => {
    expect(angleForIndex(1, 0, 6)).toBe(-60);
    expect(angleForIndex(5, 0, 6)).toBe(60);
    /*
      The ring has already turned three times, so it should stay near the current angle instead of
      unwinding.
    */
    expect(angleForIndex(0, 1080 + 10, 6)).toBe(1080);
  });
});

describe("ringRadius", () => {
  it("spaces cards so they don't overlap, with a minimum for small rings", () => {
    expect(ringRadius(300, 6, 24)).toBeCloseTo((150 + 12) / Math.tan(Math.PI / 6));
    expect(ringRadius(300, 3, 24)).toBe(225);
    expect(ringRadius(300, 1, 24)).toBe(0);
  });
});
