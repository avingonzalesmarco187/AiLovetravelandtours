import type { SupabaseClient } from "@supabase/supabase-js";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { PrivateTourRateRepository } from "@shared/domain/repositories/PrivateTourRateRepository";
import { describeSupabaseError, READ_TIMEOUT_MS } from "./supabaseConfig";
import { parsePrivateTourRateRow, parseRows, TABLES } from "./supabaseRows";

/* Private tour rates as last saved in the dashboard, in the same order. */
export class SupabasePrivateTourRateRepository implements PrivateTourRateRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getAll(): Promise<PrivateTourRate[]> {
    const { data, error } = await this.supabase
      .from(TABLES.privateTourRates)
      .select("*")
      .order("sort_order")
      .order("tour")
      .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (error) throw describeSupabaseError(error);
    return parseRows(data, parsePrivateTourRateRow);
  }
}
