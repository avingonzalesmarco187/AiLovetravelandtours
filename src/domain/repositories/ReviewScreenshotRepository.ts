import type { ReviewScreenshot } from "@/domain/entities/ReviewScreenshot";

/** Review screenshots the admin has added (none when the dashboard is not set up). */
export interface ReviewScreenshotRepository {
  getAll(): Promise<ReviewScreenshot[]>;
}
