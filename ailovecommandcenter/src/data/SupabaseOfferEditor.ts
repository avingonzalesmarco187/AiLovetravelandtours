import type { SupabaseClient } from "@supabase/supabase-js";
import { toOfferRow } from "@shared/data/supabase/offerRows";
import { describeSupabaseError } from "@shared/data/supabase/supabaseConfig";
import { SupabaseOfferRepository } from "@shared/data/supabase/SupabaseOfferRepository";
import { TABLES } from "@shared/data/supabase/supabaseRows";
import type { Offer } from "@shared/domain/entities/Offer";
import type { OfferEditor } from "@admin/domain/AdminRepositories";

export class SupabaseOfferEditor implements OfferEditor {
  private readonly supabase: SupabaseClient;
  private readonly reader: SupabaseOfferRepository;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.reader = new SupabaseOfferRepository(supabase);
  }

  getAll(): Promise<Offer[]> {
    return this.reader.getAll();
  }

  async save(offer: Offer, sortOrder: number): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLES.offers)
      .upsert(toOfferRow(offer, sortOrder), { onConflict: "id" })
      .select("id");
    if (error) throw describeSupabaseError(error);
    if (!data?.length) {
      throw new Error("Nothing was saved: this account may not be allowed to edit the website.");
    }
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from(TABLES.offers).delete().eq("id", id);
    if (error) throw describeSupabaseError(error);
  }

  async reorder(ids: readonly string[]): Promise<void> {
    const results = await Promise.all(
      ids.map((id, index) =>
        this.supabase.from(TABLES.offers).update({ sort_order: index }).eq("id", id),
      ),
    );
    const failed = results.find((result) => result.error);
    if (failed?.error) throw describeSupabaseError(failed.error);
  }
}
