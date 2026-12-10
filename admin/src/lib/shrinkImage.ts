/* Image types the site and the Supabase bucket accept. */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/* Refuse anything bigger before even trying. The bucket allows 5 MB after shrinking. */
export const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;

/* What's wrong with the picked file, or null if it's fine to upload. */
export function checkImageFile(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `"${file.name}" isn't a JPG, PNG or WebP image.`;
  }
  if (file.size > MAX_ORIGINAL_BYTES) return `"${file.name}" is over 20 MB.`;
  return null;
}

/*
  Resizes photos before upload so the long side is at most maxSide px, saved as WebP. Saves space on
  the free Supabase plan (1 GB) and the site loads faster. If the browser can't do it we just upload
  the original.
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
    /* Some browsers give us PNG back, which can end up bigger than the original. */
    return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}
