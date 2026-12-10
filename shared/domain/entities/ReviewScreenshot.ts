/* Screenshot of a real Google review. Added in the dashboard, shown on the review ring. */
export interface ReviewScreenshot {
  id: string;
  authorName: string;
  /* Whole stars 1 to 5, same as in the screenshot. */
  rating: number;
  /* Day it was posted on Google (YYYY-MM-DD), if known. */
  reviewedOn?: string;
  /* Public URL of the image. */
  imageUrl: string;
  /* Where the image is stored, so we can delete it along with the screenshot. */
  imagePath: string;
  /* What the review says, for screen readers and search engines. */
  altText: string;
}

/* What the admin fills in for a new screenshot. The image itself is uploaded separately. */
export type ReviewScreenshotDraft = Omit<ReviewScreenshot, "id" | "imageUrl" | "imagePath">;
