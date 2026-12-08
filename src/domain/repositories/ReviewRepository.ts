import type { PlaceReviews } from "@/domain/entities/Review";

/** Reads the business's public reviews. Rejects when they cannot be loaded. */
export interface ReviewRepository {
  getPlaceReviews(): Promise<PlaceReviews>;
}

/**
 * Thrown when a review source has nothing to offer at all (not set up, or no reviews
 * published yet), as opposed to a load that failed and is worth retrying.
 */
export class ReviewsUnavailableError extends Error {
  constructor(message = "Reviews are not available on this site yet.") {
    super(message);
    this.name = "ReviewsUnavailableError";
  }
}
