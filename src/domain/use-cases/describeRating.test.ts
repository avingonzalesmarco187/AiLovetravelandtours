import { describe, expect, it } from "vitest";
import {
  countRatings,
  describeReviewAge,
  formatRating,
  formatReviewCount,
  starsFor,
} from "./describeRating";

describe("starsFor", () => {
  it("fills whole stars and rounds to the nearest half", () => {
    expect(starsFor(5)).toEqual(["full", "full", "full", "full", "full"]);
    expect(starsFor(4.7)).toEqual(["full", "full", "full", "full", "half"]);
    expect(starsFor(4.8)).toEqual(["full", "full", "full", "full", "full"]);
    expect(starsFor(3.2)).toEqual(["full", "full", "full", "empty", "empty"]);
  });

  it("clamps out-of-range and invalid ratings", () => {
    expect(starsFor(9)).toEqual(starsFor(5));
    expect(starsFor(-1)).toEqual(["empty", "empty", "empty", "empty", "empty"]);
    expect(starsFor(Number.NaN)).toEqual(starsFor(0));
  });
});

describe("formatRating / formatReviewCount", () => {
  it("shows one decimal and a pluralised count", () => {
    expect(formatRating(5)).toBe("5.0");
    expect(formatRating(4.86)).toBe("4.9");
    expect(formatReviewCount(1)).toBe("1 review");
    expect(formatReviewCount(1280)).toBe("1,280 reviews");
  });
});

describe("countRatings", () => {
  it("counts each whole-star rating and ignores invalid ones", () => {
    const reviews = [5, 5, 4, 1, 4.6, 0, 9].map((rating) => ({ rating }));
    expect(countRatings(reviews)).toEqual({ 5: 3, 4: 1, 3: 0, 2: 0, 1: 1 });
  });
});

describe("describeReviewAge", () => {
  const now = new Date("2026-12-08T12:00:00Z");
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  it("reads like Google", () => {
    expect(describeReviewAge(daysAgo(0), now)).toBe("today");
    expect(describeReviewAge(daysAgo(1), now)).toBe("a day ago");
    expect(describeReviewAge(daysAgo(6), now)).toBe("6 days ago");
    expect(describeReviewAge(daysAgo(7), now)).toBe("a week ago");
    expect(describeReviewAge(daysAgo(20), now)).toBe("2 weeks ago");
    expect(describeReviewAge(daysAgo(45), now)).toBe("a month ago");
    expect(describeReviewAge(daysAgo(200), now)).toBe("6 months ago");
    expect(describeReviewAge(daysAgo(800), now)).toBe("2 years ago");
  });

  it("treats future dates as today", () => {
    expect(describeReviewAge(daysAgo(-2), now)).toBe("today");
  });
});
