import { createContext, useContext } from "react";
import type { BookingRepository } from "@website/domain/repositories/BookingRepository";
import type { DestinationRepository } from "@shared/domain/repositories/DestinationRepository";
import type { OfferRepository } from "@shared/domain/repositories/OfferRepository";
import type { PrivateTourRateRepository } from "@shared/domain/repositories/PrivateTourRateRepository";
import type { ReviewRepository } from "@website/domain/repositories/ReviewRepository";
import type { ReviewScreenshotRepository } from "@shared/domain/repositories/ReviewScreenshotRepository";
import type { TourPackageRepository } from "@shared/domain/repositories/TourPackageRepository";

export interface Repositories {
  tourPackages: TourPackageRepository;
  privateTourRates: PrivateTourRateRepository;
  offers: OfferRepository;
  destinations: DestinationRepository;
  bookings: BookingRepository;
  /* Google reviews, the downloaded list or the hand copied ones. */
  reviews: ReviewRepository;
  /* Review screenshots from the dashboard. None without Supabase. */
  reviewScreenshots: ReviewScreenshotRepository;
}

export const RepositoriesContext = createContext<Repositories | null>(null);

/* Gives components the data sources picked in main.tsx (as interfaces). */
export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) {
    throw new Error("useRepositories must be used inside <RepositoriesProvider>.");
  }
  return repositories;
}
