/* Image types accepted by the site and the Supabase bucket. */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/* Larger files are rejected before processing. The bucket accepts up to 5 MB after resizing. */
export const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;

/* Describes what is wrong with the selected file, or returns null if it can be uploaded. */
export function checkImageFile(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `"${file.name}" isn't a JPG, PNG or WebP image.`;
  }
  if (file.size > MAX_ORIGINAL_BYTES) return `"${file.name}" is over 20 MB.`;
  return null;
}

/*
  Resizes photos before upload so the long side is at most maxSide pixels, saved as WebP. This keeps
  storage within the free Supabase plan (1 GB) and makes the site load faster. If the browser cannot
  resize the image, the original is uploaded.
*/
export async function shrinkImage(file: File, maxSide: number, quality = 0.85): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    /* Some browsers return PNG instead, which can be larger than the original. */
    return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}
