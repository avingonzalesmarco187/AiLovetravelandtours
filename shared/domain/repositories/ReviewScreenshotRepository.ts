import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";

/* Review screenshots from the dashboard. None if it isn't set up. */
export interface ReviewScreenshotRepository {
  getAll(): Promise<ReviewScreenshot[]>;
}
