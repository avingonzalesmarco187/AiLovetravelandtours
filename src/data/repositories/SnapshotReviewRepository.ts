import type { PlaceReviews } from "@/domain/entities/Review";
import {
  type ReviewRepository,
  ReviewsUnavailableError,
} from "@/domain/repositories/ReviewRepository";
import { parseReviewsSnapshot } from "./parseReviewsSnapshot";

export interface SnapshotReviewRepositoryConfig {
  /** URL of the reviews file the build downloaded (see REVIEWS_SNAPSHOT_PATH). */
  snapshotUrl: string;
  fallbackMapsUrl: string;
}

/**
 * Every Google review of the listing, from the file the daily build downloads with the
 * owner's Google Business Profile access. No API key reaches the browser.
 * Rejects with ReviewsUnavailableError when the build has not published the file.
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

    // A missing file comes back as 404, or as the site's index.html on some hosts.
    const isJson = response.headers.get("content-type")?.includes("json") ?? false;
    if (response.status === 404 || (response.ok && !isJson)) throw new ReviewsUnavailableError();
    if (!response.ok) throw new Error("We couldn't load our reviews right now. Please try again.");

    return parseReviewsSnapshot(await response.json(), this.config.fallbackMapsUrl, new Date());
  }
}
