import { PRIVATE_TOUR_RATES } from "@/data/content/privateTourRates";
import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import type { PrivateTourRateRepository } from "@/domain/repositories/PrivateTourRateRepository";

/** Serves the private tour rates from the bundled content file. */
export class StaticPrivateTourRateRepository implements PrivateTourRateRepository {
  async getAll(): Promise<PrivateTourRate[]> {
    return PRIVATE_TOUR_RATES;
  }
}
