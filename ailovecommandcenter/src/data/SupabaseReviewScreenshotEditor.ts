import type { SupabaseClient } from "@supabase/supabase-js";
import { describeSupabaseError } from "@shared/data/supabase/supabaseConfig";
import { SupabaseReviewScreenshotRepository } from "@shared/data/supabase/SupabaseReviewScreenshotRepository";
import {
  IMAGE_BUCKET,
  parseReviewScreenshotRow,
  TABLES,
  toReviewScreenshotRow,
} from "@shared/data/supabase/supabaseRows";
import type {
  ReviewScreenshot,
  ReviewScreenshotDraft,
} from "@shared/domain/entities/ReviewScreenshot";
import type { ReviewScreenshotEditor } from "@admin/domain/AdminRepositories";

const NOT_SAVED = "Nothing was saved: this account may not be allowed to edit the website.";

export class SupabaseReviewScreenshotEditor implements ReviewScreenshotEditor {
  private readonly supabase: SupabaseClient;
  private readonly reader: SupabaseReviewScreenshotRepository;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.reader = new SupabaseReviewScreenshotRepository(supabase);
  }

  getAll(): Promise<ReviewScreenshot[]> {
    return this.reader.getAll();
  }

  async add(draft: ReviewScreenshotDraft, image: { path: string }): Promise<ReviewScreenshot> {
    const { data, error } = await this.supabase
      .from(TABLES.reviewScreenshots)
      .insert({ ...toReviewScreenshotRow(draft), image_path: image.path })
      .select()
      .maybeSingle();
    if (error) throw describeSupabaseError(error);
    const bucket = this.supabase.storage.from(IMAGE_BUCKET);
    const saved = parseReviewScreenshotRow(
      data,
      (path) => bucket.getPublicUrl(path).data.publicUrl,
    );
    if (!saved) throw new Error(NOT_SAVED);
    return saved;
  }

  async update(id: string, draft: ReviewScreenshotDraft): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLES.reviewScreenshots)
      .update(toReviewScreenshotRow(draft))
      .eq("id", id)
      .select("id");
    if (error) throw describeSupabaseError(error);
    if (!data?.length) throw new Error(NOT_SAVED);
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from(TABLES.reviewScreenshots).delete().eq("id", id);
    if (error) throw describeSupabaseError(error);
  }
}
