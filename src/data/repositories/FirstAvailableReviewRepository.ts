import type { PlaceReviews } from "@/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@/domain/repositories/ReviewRepository";

/**
 * Tries review sources in order and uses the first one that has reviews: e.g. the full
 * downloaded list first, then the reviews copied by hand. A real load error stops the
 * search, so the visitor gets "Try again" instead of a quieter, smaller list.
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
