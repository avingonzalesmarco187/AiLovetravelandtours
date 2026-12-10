import type { SupabaseClient } from "@supabase/supabase-js";
import { describeSupabaseError } from "@shared/data/supabase/supabaseConfig";
import { SupabaseTourPackageRepository } from "@shared/data/supabase/SupabaseTourPackageRepository";
import { TABLES, toTourPackageRow } from "@shared/data/supabase/supabaseRows";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import type { TourPackageEditor } from "@admin/domain/AdminRepositories";

const NOT_SAVED = "Nothing was saved: this account may not be allowed to edit the website.";

export class SupabaseTourPackageEditor implements TourPackageEditor {
  private readonly supabase: SupabaseClient;
  private readonly reader: SupabaseTourPackageRepository;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.reader = new SupabaseTourPackageRepository(supabase);
  }

  getAll(): Promise<TourPackage[]> {
    return this.reader.getAll();
  }

  async save(tourPackage: TourPackage, sortOrder: number): Promise<void> {
    const { data, error } = await this.supabase
      .from(TABLES.tourPackages)
      .upsert(toTourPackageRow(tourPackage, sortOrder), { onConflict: "id" })
      .select("id");
    if (error) throw describeSupabaseError(error);
    if (!data?.length) throw new Error(NOT_SAVED);
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from(TABLES.tourPackages).delete().eq("id", id);
    if (error) throw describeSupabaseError(error);
  }

  async reorder(ids: readonly string[]): Promise<void> {
    const results = await Promise.all(
      ids.map((id, index) =>
        this.supabase.from(TABLES.tourPackages).update({ sort_order: index }).eq("id", id),
      ),
    );
    const failed = results.find((result) => result.error);
    if (failed?.error) throw describeSupabaseError(failed.error);
  }
}
