import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";

/* Review screenshots from the dashboard. Empty when the dashboard is not configured. */
export interface ReviewScreenshotRepository {
  getAll(): Promise<ReviewScreenshot[]>;
}
