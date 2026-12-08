import type { Offer } from "@/domain/entities/Offer";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/** Loads the Offers page's vans, ferry tickets and extra services. */
export function useOffers(): UseLoadedListResult<Offer> {
  return useLoadedList(useRepositories().offers);
}
