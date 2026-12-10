import type { ReviewScreenshotDraft } from "@shared/domain/entities/ReviewScreenshot";

/* Empty screenshot form. Most reviews are five stars so that's the default. */
export const EMPTY_SCREENSHOT_DRAFT: ReviewScreenshotDraft = {
  authorName: "",
  rating: 5,
  altText: "",
};
