import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminServices } from "@/domain/repositories/AdminRepositories";
import { SupabaseAdminAuth } from "./SupabaseAdminAuth";
import { SupabaseDestinationEditor } from "./SupabaseDestinationEditor";
import { SupabaseImageStore } from "./SupabaseImageStore";
import { SupabaseOfferEditor } from "./SupabaseOfferEditor";
import { SupabasePrivateTourRateEditor } from "./SupabasePrivateTourRateEditor";
import { SupabaseReviewScreenshotEditor } from "./SupabaseReviewScreenshotEditor";
import { SupabaseTourPackageEditor } from "./SupabaseTourPackageEditor";

/** The dashboard's data sources, all backed by one signed-in Supabase client. */
export function createAdminServices(supabase: SupabaseClient): AdminServices {
  return {
    auth: new SupabaseAdminAuth(supabase),
    images: new SupabaseImageStore(supabase),
    tourPackages: new SupabaseTourPackageEditor(supabase),
    privateTourRates: new SupabasePrivateTourRateEditor(supabase),
    offers: new SupabaseOfferEditor(supabase),
    destinations: new SupabaseDestinationEditor(supabase),
    reviewScreenshots: new SupabaseReviewScreenshotEditor(supabase),
  };
}
