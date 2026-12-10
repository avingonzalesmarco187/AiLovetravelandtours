import { PRIVATE_TOUR_RATES } from "@shared/data/content/privateTourRates";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { PrivateTourRateRepository } from "@shared/domain/repositories/PrivateTourRateRepository";

/* Private tour rates from the built in list. */
export class StaticPrivateTourRateRepository implements PrivateTourRateRepository {
  async getAll(): Promise<PrivateTourRate[]> {
    return PRIVATE_TOUR_RATES;
  }
}
