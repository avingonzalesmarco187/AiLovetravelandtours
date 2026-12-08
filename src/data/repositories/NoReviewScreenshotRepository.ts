import type { ReviewScreenshot } from "@/domain/entities/ReviewScreenshot";
import type { ReviewScreenshotRepository } from "@/domain/repositories/ReviewScreenshotRepository";

/** Used when the admin dashboard (Supabase) is not set up: there are no screenshots. */
export class NoReviewScreenshotRepository implements ReviewScreenshotRepository {
  async getAll(): Promise<ReviewScreenshot[]> {
    return [];
  }
}
