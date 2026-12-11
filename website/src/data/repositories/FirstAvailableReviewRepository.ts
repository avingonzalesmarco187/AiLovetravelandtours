import type { PlaceReviews } from "@shared/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@website/domain/repositories/ReviewRepository";

/*
  Tries each review source in order and uses the first one that returns reviews: the full downloaded
  list first, then the manually copied reviews. A genuine load error stops the chain, so the visitor
  sees Try again instead of silently getting a shorter list.
*/
export class FirstAvailableReviewRepository implements ReviewRepository {
  private readonly sources: readonly ReviewRepository[];

  constructor(sources: readonly ReviewRepository[]) {
    this.sources = sources;
  }

  async getPlaceReviews(): Promise<PlaceReviews> {
    for (const source of this.sources) {
      try {
        return await source.getPlaceReviews();
      } catch (error) {
        if (!(error instanceof ReviewsUnavailableError)) throw error;
      }
    }
    throw new ReviewsUnavailableError();
  }
}
