import type { PlaceReviews } from "@shared/domain/entities/Review";

/* Reads the business's public reviews. Throws if they cannot be loaded. */
export interface ReviewRepository {
  getPlaceReviews(): Promise<PlaceReviews>;
}

/*
  Thrown when a review source has no reviews at all (not configured or nothing published yet). This
  differs from a failed load, which is worth retrying.
*/
export class ReviewsUnavailableError extends Error {
  constructor(message = "Reviews are not available on this site yet.") {
    super(message);
    this.name = "ReviewsUnavailableError";
  }
}
