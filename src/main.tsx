import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { SITE_INFO } from "@/data/content/siteInfo";
import { GOOGLE_BUSINESS } from "@/data/content/googleBusiness";
import { COPIED_GOOGLE_REVIEWS } from "@/data/content/googleReviews";
import { CopiedReviewRepository } from "@/data/repositories/CopiedReviewRepository";
import { EmailBookingRepository } from "@/data/repositories/EmailBookingRepository";
import {
  createFormSubmitSender,
  createOwnBackendSender,
  firstWorkingSender,
} from "@/data/repositories/formEmailSenders";
import { FirstAvailableReviewRepository } from "@/data/repositories/FirstAvailableReviewRepository";
import { FirstNonEmptyListRepository } from "@/data/repositories/FirstNonEmptyListRepository";
import { NoReviewScreenshotRepository } from "@/data/repositories/NoReviewScreenshotRepository";
import { StaticDestinationRepository } from "@/data/repositories/StaticDestinationRepository";
import { StaticOfferRepository } from "@/data/repositories/StaticOfferRepository";
import { StaticPrivateTourRateRepository } from "@/data/repositories/StaticPrivateTourRateRepository";
import { SupabaseDestinationRepository } from "@/data/supabase/SupabaseDestinationRepository";
import { SupabaseOfferRepository } from "@/data/supabase/SupabaseOfferRepository";
import { createSupabase, readSupabaseConfig } from "@/data/supabase/supabaseConfig";
import { SupabasePrivateTourRateRepository } from "@/data/supabase/SupabasePrivateTourRateRepository";
import { SupabaseReviewScreenshotRepository } from "@/data/supabase/SupabaseReviewScreenshotRepository";
import { SupabaseTourPackageRepository } from "@/data/supabase/SupabaseTourPackageRepository";
import { REVIEWS_SNAPSHOT_PATH } from "@/data/repositories/parseReviewsSnapshot";
import { SnapshotReviewRepository } from "@/data/repositories/SnapshotReviewRepository";
import { assetUrl } from "@/lib/assetUrl";
import { StaticTourPackageRepository } from "@/data/repositories/StaticTourPackageRepository";
import { appRouter } from "@/presentation/appRouter";
import { RepositoriesProvider } from "@/presentation/providers/RepositoriesProvider";
import "./index.css";

// Forms are emailed by our own PHP backend (backend/, served at /api/ on Hostinger and by
// "npm run dev"). FormSubmit is only a backup, e.g. on the GitHub Pages preview (no PHP).
const sendFormEmail = firstWorkingSender([
  createOwnBackendSender(assetUrl("api/send-form.php")),
  createFormSubmitSender(SITE_INFO.email),
]);

// Prices, packages, offers, destinations and review screenshots edited in the admin dashboard (admin/) live in
// Supabase. Without the Supabase settings the site uses the lists in src/data/content/.
const supabaseConfig = readSupabaseConfig();
const supabase = supabaseConfig ? createSupabase(supabaseConfig, false) : null;

// Composition root: the only place that picks concrete data sources.
const repositories = {
  tourPackages: supabase
    ? new FirstNonEmptyListRepository(
        new SupabaseTourPackageRepository(supabase),
        new StaticTourPackageRepository(),
      )
    : new StaticTourPackageRepository(),
  privateTourRates: supabase
    ? new FirstNonEmptyListRepository(
        new SupabasePrivateTourRateRepository(supabase),
        new StaticPrivateTourRateRepository(),
      )
    : new StaticPrivateTourRateRepository(),
  offers: supabase
    ? new FirstNonEmptyListRepository(
        new SupabaseOfferRepository(supabase),
        new StaticOfferRepository(),
      )
    : new StaticOfferRepository(),
  destinations: supabase
    ? new FirstNonEmptyListRepository(
        new SupabaseDestinationRepository(supabase),
        new StaticDestinationRepository(),
      )
    : new StaticDestinationRepository(),
  reviewScreenshots: supabase
    ? new SupabaseReviewScreenshotRepository(supabase)
    : new NoReviewScreenshotRepository(),
  bookings: new EmailBookingRepository(sendFormEmail),
  // 1. Every review, downloaded by the daily build (scripts/google-reviews/fetch.mjs).
  // 2. Otherwise the reviews copied by hand into data/content/googleReviews.ts.
  reviews: new FirstAvailableReviewRepository([
    new SnapshotReviewRepository({
      snapshotUrl: assetUrl(REVIEWS_SNAPSHOT_PATH),
      fallbackMapsUrl: GOOGLE_BUSINESS.mapsUrl,
    }),
    new CopiedReviewRepository({
      copy: COPIED_GOOGLE_REVIEWS,
      mapsUrl: GOOGLE_BUSINESS.mapsUrl,
      writeReviewUrl: GOOGLE_BUSINESS.writeReviewUrl,
    }),
  ]),
};

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Missing #root element in index.html");

createRoot(rootElement).render(
  <StrictMode>
    <RepositoriesProvider repositories={repositories}>
      <RouterProvider router={appRouter} />
    </RepositoriesProvider>
  </StrictMode>,
);
