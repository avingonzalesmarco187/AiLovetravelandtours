import { describe, expect, it } from "vitest";
import type { Review } from "@shared/domain/entities/Review";
import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import { ringReviews, screenshotToReview } from "./ringReviews";

const NOW = new Date("2026-12-08T12:00:00");

const SCREENSHOT: ReviewScreenshot = {
  id: "abc",
  authorName: "Marc",
  rating: 5,
  reviewedOn: "2026-12-01",
  imageUrl: "https://example.com/marc.webp",
  imagePath: "review-screenshots/marc.webp",
  altText: "",
};

function review(id: string, publishedAt: string | undefined, text = "Great trip"): Review {
  return { id, authorName: id, rating: 5, text, relativeTime: "", publishedAt };
}

describe("screenshotToReview", () => {
  it("makes a ring card with the image, age and a description", () => {
    expect(screenshotToReview(SCREENSHOT, NOW)).toMatchObject({
      id: "screenshot-abc",
      authorName: "Marc",
      text: "",
      relativeTime: "a week ago",
      screenshotUrl: "https://example.com/marc.webp",
      screenshotAlt: "Google review by Marc, 5 stars",
    });
  });

  it("works without a date", () => {
    const card = screenshotToReview({ ...SCREENSHOT, reviewedOn: undefined }, NOW);
    expect(card.relativeTime).toBe("");
    expect(card.publishedAt).toBeUndefined();
  });
});

describe("ringReviews", () => {
  it("mixes screenshots in by date, newest first, and drops star-only reviews", () => {
    const cards = ringReviews(
      [
        review("old", "2026-11-01T00:00:00Z"),
        review("new", "2026-12-06T00:00:00Z"),
        review("stars-only", "2026-12-07T00:00:00Z", ""),
        review("undated", undefined),
      ],
      [SCREENSHOT],
      NOW,
    );
    expect(cards.map((card) => card.id)).toEqual(["new", "screenshot-abc", "old", "undated"]);
  });
});
