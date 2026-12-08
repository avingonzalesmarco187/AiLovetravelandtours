/** A screenshot of a real Google review, added by the admin and shown on the review ring. */
export interface ReviewScreenshot {
  id: string;
  authorName: string;
  /** Whole stars, 1–5, as shown in the screenshot. */
  rating: number;
  /** The day the review was posted on Google (YYYY-MM-DD), when known. */
  reviewedOn?: string;
  /** Public URL of the image. */
  imageUrl: string;
  /** Where the image is stored, so it can be deleted with the screenshot. */
  imagePath: string;
  /** What the review says, for screen readers and search engines. */
  altText: string;
}

/** What the admin fills in when adding a screenshot (the image is uploaded separately). */
export type ReviewScreenshotDraft = Omit<ReviewScreenshot, "id" | "imageUrl" | "imagePath">;
