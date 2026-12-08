import type { SupabaseClient } from "@supabase/supabase-js";
import { describeSupabaseError } from "@/data/supabase/supabaseConfig";
import { SupabasePrivateTourRateRepository } from "@/data/supabase/SupabasePrivateTourRateRepository";
import {
  parsePrivateTourRateRow,
  TABLES,
  toPrivateTourRateRow,
} from "@/data/supabase/supabaseRows";
import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import type { PrivateTourRateEditor } from "@/domain/repositories/AdminRepositories";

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
}
