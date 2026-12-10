import { describe, expect, it } from "vitest";
import type { PlaceReviews } from "@shared/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@website/domain/repositories/ReviewRepository";
import { FirstAvailableReviewRepository } from "./FirstAvailableReviewRepository";

const REVIEWS: PlaceReviews = {
  placeName: "AiLove",
  rating: 5,
  totalReviews: 1,
  reviews: [],
  mapsUrl: "https://maps.google.com",
  writeReviewUrl: "https://maps.google.com",
};

function _source(result: PlaceReviews | Error): ReviewRepository & { calls: number } {
  const source = {
    calls: 0,
    getPlaceReviews: () => {
      source.calls += 1;
      return result instanceof Error ? Promise.reject(result) : Promise.resolve(result);
    },
  };
  return source;
}

describe("FirstAvailableReviewRepository", () => {
  it("skips sources that have nothing and uses the next one", async () => {
    const empty = _source(new ReviewsUnavailableError());
    const full = _source(REVIEWS);
    await expect(new FirstAvailableReviewRepository([empty, full]).getPlaceReviews()).resolves.toBe(
      REVIEWS,
    );
    expect(empty.calls).toBe(1);
  });

  it("stops at a real error instead of trying the next source", async () => {
    const broken = _source(new Error("offline"));
    const full = _source(REVIEWS);
    await expect(
      new FirstAvailableReviewRepository([broken, full]).getPlaceReviews(),
    ).rejects.toThrow("offline");
    expect(full.calls).toBe(0);
  });

  it("is unavailable when no source has reviews", async () => {
    await expect(
      new FirstAvailableReviewRepository([
        _source(new ReviewsUnavailableError()),
      ]).getPlaceReviews(),
    ).rejects.toBeInstanceOf(ReviewsUnavailableError);
  });
});
