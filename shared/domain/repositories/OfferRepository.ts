import type { Offer } from "@shared/domain/entities/Offer";

/* Source of the van transfers, ferry tickets and extras on the Offers page. */
export interface OfferRepository {
  /* All offers, each type in page order. */
  getAll(): Promise<Offer[]>;
}
