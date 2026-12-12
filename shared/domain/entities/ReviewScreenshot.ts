/* Screenshot of a genuine Google review. Added in the dashboard and shown in the review ring. */
export interface ReviewScreenshot {
  id: string;
  authorName: string;
  /* Whole stars from 1 to 5, matching the screenshot. */
  rating: number;
  /* Date the review was posted on Google (YYYY-MM-DD), if known. */
  reviewedOn?: string;
  /* Public URL of the image. */
  imageUrl: string;
  /* Storage path of the image, so it can be deleted together with the screenshot. */
  imagePath: string;
  /* Review text, for screen readers and search engines. */
  altText: string;
}

/* Details the admin enters for a new screenshot. The image itself is uploaded separately. */
export type ReviewScreenshotDraft = Omit<ReviewScreenshot, "id" | "imageUrl" | "imagePath">;
