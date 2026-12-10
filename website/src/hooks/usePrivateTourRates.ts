import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/* Loads the private tour rates, from the dashboard or the built in list. */
export function usePrivateTourRates(): UseLoadedListResult<PrivateTourRate> {
  return useLoadedList(useRepositories().privateTourRates);
}
