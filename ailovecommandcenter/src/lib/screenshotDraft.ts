import type { ReviewScreenshotDraft } from "@shared/domain/entities/ReviewScreenshot";

/* Empty screenshot form. Five stars is the default because most reviews are five stars. */
export const EMPTY_SCREENSHOT_DRAFT: ReviewScreenshotDraft = {
  authorName: "",
  rating: 5,
  altText: "",
};
