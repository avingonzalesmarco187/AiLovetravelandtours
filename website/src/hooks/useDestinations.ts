import type { Destination } from "@shared/domain/entities/Destination";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/* Loads the destinations for the Destinations page. */
export function useDestinations(): UseLoadedListResult<Destination> {
  return useLoadedList(useRepositories().destinations);
}
