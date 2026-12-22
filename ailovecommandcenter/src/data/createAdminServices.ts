import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminServices } from "@admin/domain/AdminRepositories";
import { StaffPresence } from "@shared/data/supabase/StaffPresence";
import { SupabaseAdminAuth } from "./SupabaseAdminAuth";
import { SupabaseDestinationEditor } from "./SupabaseDestinationEditor";
import { SupabaseImageStore } from "./SupabaseImageStore";
import { SupabaseOfferEditor } from "./SupabaseOfferEditor";
import { SupabasePrivateTourRateEditor } from "./SupabasePrivateTourRateEditor";
import { SupabaseReviewScreenshotEditor } from "./SupabaseReviewScreenshotEditor";
import { SupabaseTourPackageEditor } from "./SupabaseTourPackageEditor";

/* All dashboard data sources, sharing a single signed-in Supabase client. */
export function createAdminServices(supabase: SupabaseClient): AdminServices {
  return {
    auth: new SupabaseAdminAuth(supabase),
    presence: new StaffPresence(supabase),
    images: new SupabaseImageStore(supabase),
    tourPackages: new SupabaseTourPackageEditor(supabase),
    privateTourRates: new SupabasePrivateTourRateEditor(supabase),
    offers: new SupabaseOfferEditor(supabase),
    destinations: new SupabaseDestinationEditor(supabase),
    reviewScreenshots: new SupabaseReviewScreenshotEditor(supabase),
  };
}
