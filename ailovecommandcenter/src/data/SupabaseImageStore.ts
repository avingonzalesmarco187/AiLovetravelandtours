import type { SupabaseClient } from "@supabase/supabase-js";
import { IMAGE_BUCKET, storagePathFromUrl } from "@shared/data/supabase/supabaseRows";
import type { ImageFolder, ImageStore, StoredImage } from "@admin/domain/AdminRepositories";
import { slugify } from "@admin/lib/slugify";

const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

/* Photos and screenshots are stored in the public site-images bucket. */
export class SupabaseImageStore implements ImageStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async upload(file: Blob, folder: ImageFolder, nameHint: string): Promise<StoredImage> {
    const extension = EXTENSIONS[file.type] ?? "jpg";
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `${folder}/${unique}-${slugify(nameHint) || "image"}.${extension}`;
    const bucket = this.supabase.storage.from(IMAGE_BUCKET);

    const { error } = await bucket.upload(path, file, {
      contentType: file.type,
      /* Every upload gets a unique file name, so browsers can safely cache it for a year. */
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) throw new Error(`Couldn't upload the image: ${error.message}`);
    return { path, url: bucket.getPublicUrl(path).data.publicUrl };
  }

  async remove(pathsOrUrls: readonly string[]): Promise<void> {
    const paths = pathsOrUrls
      .map((pathOrUrl) => storagePathFromUrl(pathOrUrl))
      .filter((path): path is string => path !== undefined);
    if (paths.length === 0) return;
    const { error } = await this.supabase.storage.from(IMAGE_BUCKET).remove(paths);
    if (error) throw new Error(`Couldn't delete the old image: ${error.message}`);
  }
}
