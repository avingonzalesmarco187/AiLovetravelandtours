import type { Destination } from "@/domain/entities/Destination";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/** Loads the Destinations page's places. */
export function useDestinations(): UseLoadedListResult<Destination> {
  return useLoadedList(useRepositories().destinations);
}
