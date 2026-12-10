import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import type { ReviewScreenshotRepository } from "@shared/domain/repositories/ReviewScreenshotRepository";
import { describeSupabaseError, READ_TIMEOUT_MS } from "./supabaseConfig";
import { IMAGE_BUCKET, parseReviewScreenshotRow, parseRows, TABLES } from "./supabaseRows";

/* Review screenshots uploaded in the dashboard, newest review first. */
export class SupabaseReviewScreenshotRepository implements ReviewScreenshotRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getAll(): Promise<ReviewScreenshot[]> {
    const { data, error } = await this.supabase
      .from(TABLES.reviewScreenshots)
      .select("*")
      .order("reviewed_on", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (error) throw describeSupabaseError(error);
    const bucket = this.supabase.storage.from(IMAGE_BUCKET);
    return parseRows(data, (row) =>
      parseReviewScreenshotRow(row, (path) => bucket.getPublicUrl(path).data.publicUrl),
    );
  }
}
