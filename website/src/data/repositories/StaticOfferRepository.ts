import { OFFERS } from "@shared/data/content/offers";
import type { Offer } from "@shared/domain/entities/Offer";
import type { OfferRepository } from "@shared/domain/repositories/OfferRepository";

/* Offers from the built-in list. */
export class StaticOfferRepository implements OfferRepository {
  async getAll(): Promise<Offer[]> {
    return OFFERS;
  }
}
