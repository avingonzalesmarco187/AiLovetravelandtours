import type { Offer } from "@shared/domain/entities/Offer";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/* Loads the van transfers, ferry tickets and extras for the Offers page. */
export function useOffers(): UseLoadedListResult<Offer> {
  return useLoadedList(useRepositories().offers);
}
