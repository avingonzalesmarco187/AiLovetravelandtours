import type { PlaceReviews } from "@shared/domain/entities/Review";

/* Reads the business's public reviews. Throws if they can't be loaded. */
export interface ReviewRepository {
  getPlaceReviews(): Promise<PlaceReviews>;
}

/*
  Thrown when a review source has nothing at all (not set up, or nothing published yet). That's
  different from a load that failed and is worth retrying.
*/
export class ReviewsUnavailableError extends Error {
  constructor(message = "Reviews are not available on this site yet.") {
    super(message);
    this.name = "ReviewsUnavailableError";
  }
}
