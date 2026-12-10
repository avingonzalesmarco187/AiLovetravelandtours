import { describe, expect, it } from "vitest";
import { cleanReviewText, parseReviewsSnapshot } from "./parseReviewsSnapshot";

const FALLBACK = "https://www.google.com/maps?cid=1";
const NOW = new Date("2026-12-08T12:00:00Z");

const SNAPSHOT = {
  version: 1,
  fetchedAt: "2026-12-08T06:00:00Z",
  location: {
    title: "AiLove Travel & Tours",
    placeId: "ChIJ123",
    mapsUri: "https://maps.google.com/maps?cid=1",
    newReviewUri: "https://search.google.com/local/writereview?placeid=ChIJ123",
  },
  averageRating: 5,
  totalReviewCount: 27,
  reviews: [
    {
      reviewId: "old",
      reviewer: { displayName: "Ana", profilePhotoUrl: "https://lh3.googleusercontent.com/a" },
      starRating: "FOUR",
      comment: "Nice tour",
      createTime: "2026-06-01T00:00:00Z",
    },
    {
      reviewId: "new",
      reviewer: { displayName: "Marc" },
      starRating: "FIVE",
      comment: "It was an amazing trip.",
      createTime: "2026-12-01T00:00:00Z",
      reviewReply: { comment: "Thank you, Marc!" },
    },
    { reviewId: "stars-only", reviewer: { isAnonymous: true }, starRating: "FIVE" },
    { reviewId: "bad", starRating: "STAR_RATING_UNSPECIFIED", comment: "skipped" },
    "garbage",
  ],
};

describe("parseReviewsSnapshot", () => {
  const result = parseReviewsSnapshot(SNAPSHOT, FALLBACK, NOW);

  it("reads the overall rating, count and links", () => {
    expect(result.placeName).toBe("AiLove Travel & Tours");
    expect(result.rating).toBe(5);
    expect(result.totalReviews).toBe(27);
    expect(result.mapsUrl).toBe("https://maps.google.com/maps?cid=1");
    expect(result.writeReviewUrl).toBe(
      "https://search.google.com/local/writereview?placeid=ChIJ123",
    );
  });

  it("keeps valid reviews, newest first, with Google-style ages", () => {
    expect(result.reviews.map((review) => review.id)).toEqual(["new", "old", "stars-only"]);
    expect(result.reviews[0]).toMatchObject({
      authorName: "Marc",
      rating: 5,
      text: "It was an amazing trip.",
      relativeTime: "a week ago",
      ownerReply: "Thank you, Marc!",
    });
    expect(result.reviews[1]?.relativeTime).toBe("6 months ago");
  });

  it("handles anonymous and star-only reviews", () => {
    expect(result.reviews[2]).toMatchObject({ authorName: "A Google user", text: "" });
  });

  it("falls back when links or totals are missing", () => {
    const minimal = parseReviewsSnapshot(
      { reviews: [{ starRating: "THREE", comment: "Ok" }, { starRating: "FIVE" }] },
      FALLBACK,
      NOW,
    );
    expect(minimal).toMatchObject({ rating: 4, totalReviews: 2, mapsUrl: FALLBACK });
    expect(minimal.writeReviewUrl).toBe(FALLBACK);
  });

  it("rejects files without usable reviews", () => {
    expect(() => parseReviewsSnapshot({ reviews: [] }, FALLBACK, NOW)).toThrow();
    expect(() => parseReviewsSnapshot("<!doctype html>", FALLBACK, NOW)).toThrow();
  });
});

describe("cleanReviewText", () => {
  it("keeps the English part of translated reviews", () => {
    expect(cleanReviewText("(Translated by Google) Very nice\n\n(Original)\nNapakaganda")).toBe(
      "Very nice",
    );
    expect(cleanReviewText("Napakaganda\n\n(Translated by Google)\nVery nice")).toBe("Very nice");
    expect(cleanReviewText("  Plain text  ")).toBe("Plain text");
  });
});
