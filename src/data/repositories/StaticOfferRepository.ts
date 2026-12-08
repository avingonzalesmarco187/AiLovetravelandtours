import { OFFERS } from "@/data/content/offers";
import type { Offer } from "@/domain/entities/Offer";
import type { OfferRepository } from "@/domain/repositories/OfferRepository";

/** Serves the offers from the bundled content file. */
export class StaticOfferRepository implements OfferRepository {
  async getAll(): Promise<Offer[]> {
    return OFFERS;
  }
}
