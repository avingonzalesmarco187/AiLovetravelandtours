import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { GOOGLE_BUSINESS } from "@website/data/content/googleBusiness";
import { COPIED_GOOGLE_REVIEWS } from "@website/data/content/googleReviews";
import { CopiedReviewRepository } from "@website/data/repositories/CopiedReviewRepository";
import { EmailBookingRepository } from "@website/data/repositories/EmailBookingRepository";
import { createSupabaseBookingRecorder } from "@website/data/repositories/SupabaseBookingRecorder";
import {
  createFormSubmitSender,
  createOwnBackendSender,
  firstWorkingSender,
} from "@website/data/repositories/formEmailSenders";
import { FirstAvailableReviewRepository } from "@website/data/repositories/FirstAvailableReviewRepository";
import { FirstNonEmptyListRepository } from "@website/data/repositories/FirstNonEmptyListRepository";
import { NoReviewScreenshotRepository } from "@website/data/repositories/NoReviewScreenshotRepository";
import { StaticDestinationRepository } from "@website/data/repositories/StaticDestinationRepository";
import { StaticOfferRepository } from "@website/data/repositories/StaticOfferRepository";
import { StaticPrivateTourRateRepository } from "@website/data/repositories/StaticPrivateTourRateRepository";
import { SupabaseDestinationRepository } from "@shared/data/supabase/SupabaseDestinationRepository";
import { SupabaseOfferRepository } from "@shared/data/supabase/SupabaseOfferRepository";
import { createSupabase, readSupabaseConfig } from "@shared/data/supabase/supabaseConfig";
import { SupabasePrivateTourRateRepository } from "@shared/data/supabase/SupabasePrivateTourRateRepository";
import { SupabaseReviewScreenshotRepository } from "@shared/data/supabase/SupabaseReviewScreenshotRepository";
import { SupabaseTourPackageRepository } from "@shared/data/supabase/SupabaseTourPackageRepository";
import { REVIEWS_SNAPSHOT_PATH } from "@website/data/repositories/parseReviewsSnapshot";
import { SnapshotReviewRepository } from "@website/data/repositories/SnapshotReviewRepository";
import { assetUrl } from "@shared/lib/assetUrl";
import { StaticTourPackageRepository } from "@website/data/repositories/StaticTourPackageRepository";
import { appRouter } from "@website/appRouter";
import { RepositoriesProvider } from "@website/providers/RepositoriesProvider";
import "@shared/styles/index.css";
/* Light mode. Imported after the shared styles so its rules come later. */
import "@website/theme/theme.css";

/*
  Forms are emailed by our own PHP backend (website/backend/), served at /api/ on Hostinger and by
  npm run dev. FormSubmit is only a fallback, for example on the GitHub Pages preview where PHP is
  not available.
*/
const sendFormEmail = firstWorkingSender([
  createOwnBackendSender(assetUrl("api/send-form.php")),
  createFormSubmitSender(SITE_INFO.email),
]);

/*
  Prices, packages, offers, destinations and review screenshots edited in the dashboard are stored
  in Supabase. Without the Supabase settings the site uses the built-in lists in
  shared/data/content/.
*/
const supabaseConfig = readSupabaseConfig();
const supabase = supabaseConfig ? createSupabase(supabaseConfig, false) : null;

/* This is the only place that decides which data sources the site uses. */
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
  /*
    Bookings are saved in the AiLove System (ailovesystem/) when Supabase is connected, and always
    emailed to the business.
  */
  bookings: new EmailBookingRepository(
    sendFormEmail,
    supabase ? createSupabaseBookingRecorder(supabase) : undefined,
  ),
  /*
    First, every review downloaded by the daily build (website/scripts/google-reviews/fetch.mjs). If that
    file is unavailable, the reviews copied manually into data/content/googleReviews.ts.
  */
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
