import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import type { ReviewScreenshotRepository } from "@shared/domain/repositories/ReviewScreenshotRepository";

/* For when the dashboard (Supabase) isn't set up. No screenshots then. */
export class NoReviewScreenshotRepository implements ReviewScreenshotRepository {
  async getAll(): Promise<ReviewScreenshot[]> {
    return [];
  }
}
