import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import type { ReviewScreenshotRepository } from "@shared/domain/repositories/ReviewScreenshotRepository";

/* Used when the dashboard (Supabase) is not configured. Returns no screenshots. */
export class NoReviewScreenshotRepository implements ReviewScreenshotRepository {
  async getAll(): Promise<ReviewScreenshot[]> {
    return [];
  }
}
