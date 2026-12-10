import { describe, expect, it } from "vitest";
import { ReviewsUnavailableError } from "@website/domain/repositories/ReviewRepository";
import { CopiedReviewRepository } from "./CopiedReviewRepository";

const LINKS = { mapsUrl: "https://maps.google.com/?cid=1", writeReviewUrl: "https://write" };
const now = () => new Date("2026-12-08T12:00:00Z");

describe("CopiedReviewRepository", () => {
  it("serves the copied reviews newest first with up-to-date ages", async () => {
    const repository = new CopiedReviewRepository({
      ...LINKS,
      now,
      copy: {
        rating: 5,
        totalReviews: 27,
        reviews: [
          { id: "old", authorName: "Ana", rating: 5, text: "Nice", publishedAt: "2026-11-08" },
          {
            id: "new",
            authorName: "Ben",
            rating: 4,
            text: "Great …",
            publishedAt: "2026-12-06",
            isExcerpt: true,
          },
        ],
      },
    });

    const result = await repository.getPlaceReviews();
    expect(result).toMatchObject({ rating: 5, totalReviews: 27, ...LINKS });
    expect(result.reviews.map((review) => review.id)).toEqual(["new", "old"]);
    expect(result.reviews[0]).toMatchObject({ relativeTime: "2 days ago", isExcerpt: true });
    expect(result.reviews[1]?.relativeTime).toBe("a month ago");
  });

  it("is unavailable when nothing was copied", async () => {
    const repository = new CopiedReviewRepository({
      ...LINKS,
      copy: { rating: 0, totalReviews: 0, reviews: [] },
    });
    await expect(repository.getPlaceReviews()).rejects.toBeInstanceOf(ReviewsUnavailableError);
  });
});
