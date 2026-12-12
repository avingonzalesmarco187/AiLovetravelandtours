import type { PlaceReviews } from "@shared/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@website/domain/repositories/ReviewRepository";
import { parseReviewsSnapshot } from "./parseReviewsSnapshot";

export interface SnapshotReviewRepositoryConfig {
  /* URL of the reviews file downloaded during the build (see REVIEWS_SNAPSHOT_PATH). */
  snapshotUrl: string;
  fallbackMapsUrl: string;
}

/*
  Every Google review of the listing, read from the file the daily build downloads using the owner's
  Google access. No API key is ever exposed to the browser. Throws ReviewsUnavailableError if the
  build has not published the file.
*/
export class SnapshotReviewRepository implements ReviewRepository {
  private readonly config: SnapshotReviewRepositoryConfig;

  constructor(config: SnapshotReviewRepositoryConfig) {
    this.config = config;
  }

  async getPlaceReviews(): Promise<PlaceReviews> {
    const response = await fetch(this.config.snapshotUrl, {
      headers: { Accept: "application/json" },
    }).catch(() => {
      throw new Error("We couldn't load our reviews right now. Please try again.");
    });

    /* A missing file returns a 404, or on some hosts the site's index.html. */
    const isJson = response.headers.get("content-type")?.includes("json") ?? false;
    if (response.status === 404 || (response.ok && !isJson)) throw new ReviewsUnavailableError();
    if (!response.ok) throw new Error("We couldn't load our reviews right now. Please try again.");

    return parseReviewsSnapshot(await response.json(), this.config.fallbackMapsUrl, new Date());
  }
}
