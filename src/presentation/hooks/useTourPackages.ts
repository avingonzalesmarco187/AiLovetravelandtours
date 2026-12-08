import type { TourPackage } from "@/domain/entities/TourPackage";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/** Loads tour packages and exposes loading / error / success state plus a retry. */
export function useTourPackages(): UseLoadedListResult<TourPackage> {
  return useLoadedList(useRepositories().tourPackages);
}
