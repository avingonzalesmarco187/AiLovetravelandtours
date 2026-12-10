import type { SupabaseClient } from "@supabase/supabase-js";
import { describeSupabaseError } from "@shared/data/supabase/supabaseConfig";
import { SupabasePrivateTourRateRepository } from "@shared/data/supabase/SupabasePrivateTourRateRepository";
import {
  parsePrivateTourRateRow,
  TABLES,
  toPrivateTourRateRow,
} from "@shared/data/supabase/supabaseRows";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { PrivateTourRateEditor } from "@admin/domain/AdminRepositories";

export class SupabasePrivateTourRateEditor implements PrivateTourRateEditor {
  private readonly supabase: SupabaseClient;
  private readonly reader: SupabasePrivateTourRateRepository;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.reader = new SupabasePrivateTourRateRepository(supabase);
  }

  getAll(): Promise<PrivateTourRate[]> {
    return this.reader.getAll();
  }

  async save(rate: PrivateTourRate, sortOrder: number): Promise<PrivateTourRate> {
    const { data, error } = await this.supabase
      .from(TABLES.privateTourRates)
      .upsert(toPrivateTourRateRow(rate, sortOrder), { onConflict: "id" })
      .select()
      .maybeSingle();
    if (error) throw describeSupabaseError(error);
    const saved = parsePrivateTourRateRow(data);
    if (!saved) throw new Error("Nothing was saved: this account may not be allowed to edit.");
    return saved;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from(TABLES.privateTourRates).delete().eq("id", id);
    if (error) throw describeSupabaseError(error);
  }

  async reorder(ids: readonly string[]): Promise<void> {
    const results = await Promise.all(
      ids.map((id, index) =>
        this.supabase.from(TABLES.privateTourRates).update({ sort_order: index }).eq("id", id),
      ),
    );
    const failed = results.find((result) => result.error);
    if (failed?.error) throw describeSupabaseError(failed.error);
  }
}
