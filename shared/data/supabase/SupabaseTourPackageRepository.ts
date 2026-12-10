import type { SupabaseClient } from "@supabase/supabase-js";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import type { TourPackageRepository } from "@shared/domain/repositories/TourPackageRepository";
import { describeSupabaseError, READ_TIMEOUT_MS } from "./supabaseConfig";
import { parseRows, parseTourPackageRow, TABLES } from "./supabaseRows";

/* Tour packages as last saved in the dashboard, in the same order. */
export class SupabaseTourPackageRepository implements TourPackageRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getAll(): Promise<TourPackage[]> {
    const { data, error } = await this.supabase
      .from(TABLES.tourPackages)
      .select("*")
      .order("sort_order")
      .order("name")
      .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (error) throw describeSupabaseError(error);
    return parseRows(data, parseTourPackageRow);
  }
}
