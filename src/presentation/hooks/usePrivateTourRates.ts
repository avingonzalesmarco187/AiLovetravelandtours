import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/** Loads the private tour rates (admin's list, or the built-in one). */
export function usePrivateTourRates(): UseLoadedListResult<PrivateTourRate> {
  return useLoadedList(useRepositories().privateTourRates);
}
