import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/* Loads tour packages with loading, error and success states, plus retry. */
export function useTourPackages(): UseLoadedListResult<TourPackage> {
  return useLoadedList(useRepositories().tourPackages);
}
