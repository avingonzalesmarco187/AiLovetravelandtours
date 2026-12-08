import type { ReviewScreenshotDraft } from "@/domain/entities/ReviewScreenshot";

/** A blank "add a screenshot" form: five stars is the usual case. */
export const EMPTY_SCREENSHOT_DRAFT: ReviewScreenshotDraft = {
  authorName: "",
  rating: 5,
  altText: "",
};
