import type { SupabaseClient } from "@supabase/supabase-js";
import type { Offer } from "@/domain/entities/Offer";
import type { OfferRepository } from "@/domain/repositories/OfferRepository";
import { parseOfferRow } from "./offerRows";
import { describeSupabaseError, READ_TIMEOUT_MS } from "./supabaseConfig";
import { parseRows, TABLES } from "./supabaseRows";

/** Offers as the admin last saved them, in the admin's order. */
export class SupabaseOfferRepository implements OfferRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async getAll(): Promise<Offer[]> {
    const { data, error } = await this.supabase
      .from(TABLES.offers)
      .select("*")
      .order("sort_order")
      .order("title")
      .abortSignal(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (error) throw describeSupabaseError(error);
    return parseRows(data, parseOfferRow);
  }
}
