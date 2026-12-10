import type { SupabaseClient } from "@supabase/supabase-js";
import type { Destination } from "@shared/domain/entities/Destination";
import type { DestinationRepository } from "@shared/domain/repositories/DestinationRepository";
import { describeSupabaseError, READ_TIMEOUT_MS } from "./supabaseConfig";
import { parseDestinationRow, parseRows, TABLES } from "./supabaseRows";

/* Destinations as last saved in the dashboard, in the same order. */
export class SupabaseDestinationRepository implements DestinationRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getAll(): Promise<Destination[]> {
    const { data, error } = await this.supabase
      .from(TABLES.destinations)
      .select("*")
      .order("sort_order")
      .order("name")
      .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (error) throw describeSupabaseError(error);
    return parseRows(data, parseDestinationRow);
  }
}
