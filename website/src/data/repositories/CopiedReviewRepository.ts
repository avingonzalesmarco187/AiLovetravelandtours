import type { PlaceReviews, Review } from "@shared/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@website/domain/repositories/ReviewRepository";
import { describeReviewAge } from "@shared/domain/use-cases/describeRating";
import type { CopiedReview } from "@website/data/content/googleReviews";

export interface CopiedReviewRepositoryConfig {
  copy: { rating: number; totalReviews: number; reviews: readonly CopiedReview[] };
  mapsUrl: string;
  writeReviewUrl: string;
  /* Today's date, used for relative times such as "2 weeks ago". Injected so tests can fix it. */
  now?: () => Date;
}

/*
  Reviews copied manually from the Google listing (data/content/googleReviews.ts). Used as the final
  fallback, so the site shows real reviews before the automatic download is set up.
*/
export class CopiedReviewRepository implements ReviewRepository {
  private readonly config: CopiedReviewRepositoryConfig;

  constructor(config: CopiedReviewRepositoryConfig) {
    this.config = config;
  }

  getPlaceReviews(): Promise<PlaceReviews> {
    const { copy, mapsUrl, writeReviewUrl, now = () => new Date() } = this.config;
    if (copy.reviews.length === 0) return Promise.reject(new ReviewsUnavailableError());

    const today = now();
    const reviews: Review[] = copy.reviews
      .map((review) => ({
        id: review.id,
        authorName: review.authorName,
        rating: review.rating,
        text: review.text,
        isExcerpt: review.isExcerpt,
        publishedAt: review.publishedAt,
        relativeTime: describeReviewAge(new Date(review.publishedAt), today),
        reviewUrl: mapsUrl,
      }))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    return Promise.resolve({
      placeName: "",
      rating: copy.rating,
      totalReviews: Math.max(copy.totalReviews, reviews.length),
      reviews,
      mapsUrl,
      writeReviewUrl,
    });
  }
}
