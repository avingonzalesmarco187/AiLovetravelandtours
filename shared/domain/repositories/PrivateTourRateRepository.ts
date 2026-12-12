import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";

/* Source of private tour rates: the built-in list or the database. */
export interface PrivateTourRateRepository {
  getAll(): Promise<PrivateTourRate[]>;
}
