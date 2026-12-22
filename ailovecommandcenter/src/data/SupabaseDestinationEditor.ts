import type { SupabaseClient } from "@supabase/supabase-js";
import { describeSupabaseError } from "@shared/data/supabase/supabaseConfig";
import { SupabaseDestinationRepository } from "@shared/data/supabase/SupabaseDestinationRepository";
import { TABLES, toDestinationRow } from "@shared/data/supabase/supabaseRows";
import type { Destination } from "@shared/domain/entities/Destination";
import type { DestinationEditor } from "@admin/domain/AdminRepositories";

const NOT_SAVED = "Nothing was saved: this account may not be allowed to edit the website.";

export class SupabaseDestinationEditor implements DestinationEditor {
  private readonly supabase: SupabaseClient;
  private readonly reader: SupabaseDestinationRepository;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.reader = new SupabaseDestinationRepository(supabase);
  }

  getAll(): Promise<Destination[]> {
    return this.reader.getAll();
  }

  async save(destination: Destination, sortOrder: number): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLES.destinations)
      .upsert(toDestinationRow(destination, sortOrder), { onConflict: "id" })
      .select("id");
    if (error) throw describeSupabaseError(error);
    if (!data?.length) throw new Error(NOT_SAVED);
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from(TABLES.destinations).delete().eq("id", id);
    if (error) throw describeSupabaseError(error);
  }

  async reorder(ids: readonly string[]): Promise<void> {
    const results = await Promise.all(
      ids.map((id, index) =>
        this.supabase.from(TABLES.destinations).update({ sort_order: index }).eq("id", id),
      ),
    );
    const failed = results.find((result) => result.error);
    if (failed?.error) throw describeSupabaseError(failed.error);
  }
}
