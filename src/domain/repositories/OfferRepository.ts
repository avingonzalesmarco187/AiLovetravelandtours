import type { Offer } from "@/domain/entities/Offer";

/** Where the Offers page's vans, ferry tickets and extra services come from. */
export interface OfferRepository {
  /** Every offer, each kind in the order the page shows it. */
  getAll(): Promise<Offer[]>;
}
