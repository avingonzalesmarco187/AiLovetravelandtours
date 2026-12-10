import type { Offer } from "@shared/domain/entities/Offer";

/* Where the Offers page gets its vans, ferry tickets and extras. */
export interface OfferRepository {
  /* All offers, each kind in page order. */
  getAll(): Promise<Offer[]>;
}
