import { createContext, useContext } from "react";
import type { BookingRepository } from "@/domain/repositories/BookingRepository";
import type { DestinationRepository } from "@/domain/repositories/DestinationRepository";
import type { OfferRepository } from "@/domain/repositories/OfferRepository";
import type { PrivateTourRateRepository } from "@/domain/repositories/PrivateTourRateRepository";
import type { ReviewRepository } from "@/domain/repositories/ReviewRepository";
import type { ReviewScreenshotRepository } from "@/domain/repositories/ReviewScreenshotRepository";
import type { TourPackageRepository } from "@/domain/repositories/TourPackageRepository";

export interface Repositories {
  tourPackages: TourPackageRepository;
  privateTourRates: PrivateTourRateRepository;
  offers: OfferRepository;
  destinations: DestinationRepository;
  bookings: BookingRepository;
  /** Google reviews (downloaded list, or the copied ones). */
  reviews: ReviewRepository;
  /** Review screenshots added in the admin dashboard (none without Supabase). */
  reviewScreenshots: ReviewScreenshotRepository;
}

export const RepositoriesContext = createContext<Repositories | null>(null);

/** Gives components the data sources (as interfaces) chosen in main.tsx. */
export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) {
    throw new Error("useRepositories must be used inside <RepositoriesProvider>.");
  }
  return repositories;
}
