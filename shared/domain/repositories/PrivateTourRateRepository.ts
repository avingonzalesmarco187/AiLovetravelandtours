import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";

/* Where private tour rates come from, the built in list or the database. */
export interface PrivateTourRateRepository {
  getAll(): Promise<PrivateTourRate[]>;
}
