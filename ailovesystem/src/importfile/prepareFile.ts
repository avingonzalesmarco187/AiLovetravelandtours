import { scaledSize } from "./documents";

/* Maximum long side of a photo after resizing. Still sharp enough to read an ID or a receipt. */
const MAX_SIDE = 2000;

/*
  Prepares a photo for upload. It is rotated the right way up, reduced to 2000 pixels on the long
  side and saved as JPEG, which brings a typical phone photo down from several MB to a few hundred
  KB. PDFs, and photos that can't be read, are returned unchanged.
*/
export async function prepareFile(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const size = scaledSize(image.width, image.height, MAX_SIDE);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(image, 0, 0, size.width, size.height);
    image.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}
