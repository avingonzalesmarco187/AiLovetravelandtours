import { describe, expect, it } from "vitest";
import { circularOffset, fanPose, frontCard } from "./fanMath";

describe("circularOffset", () => {
  it("takes the short way around", () => {
    expect(circularOffset(1, 0, 8)).toBe(1);
    expect(circularOffset(7, 0, 8)).toBe(-1);
    expect(circularOffset(0, 7.5, 8)).toBe(0.5);
  });
});

describe("fanPose", () => {
  it("puts the front card straight and full size", () => {
    expect(fanPose(0, true)).toMatchObject({ xPercent: 0, scale: 1, rotateYDeg: 0, zIndex: 30 });
  });

  it("mirrors the left and right sides", () => {
    expect(fanPose(1, true)).toMatchObject({ xPercent: 72, rotateYDeg: -24 });
    expect(fanPose(-1, true)).toMatchObject({ xPercent: -72, rotateYDeg: 24 });
  });

  it("blends smoothly between two places", () => {
    const halfway = fanPose(0.5, true);
    expect(halfway.xPercent).toBeCloseTo(36);
    expect(halfway.scale).toBeCloseTo(0.92);
  });

  it("hides the outer cards on narrow screens and far-away cards everywhere", () => {
    expect(fanPose(2, false).opacity).toBe(0);
    expect(fanPose(2, true).opacity).toBe(1);
    expect(fanPose(5, true).opacity).toBe(0);
  });
});

describe("frontCard", () => {
  it("rounds to the nearest card and wraps around", () => {
    expect(frontCard(0.4, 8)).toBe(0);
    expect(frontCard(0.6, 8)).toBe(1);
    expect(frontCard(-1, 8)).toBe(7);
    expect(frontCard(17, 8)).toBe(1);
  });
});
