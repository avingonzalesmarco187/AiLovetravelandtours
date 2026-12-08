import { createContext, useContext } from "react";
import type { BookingRepository } from "@/domain/repositories/BookingRepository";
import type { TourPackageRepository } from "@/domain/repositories/TourPackageRepository";

export interface Repositories {
  tourPackages: TourPackageRepository;
  bookings: BookingRepository;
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
