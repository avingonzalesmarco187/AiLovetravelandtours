import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";

/** Where the private tour rates come from: the bundled list or the admin's database. */
export interface PrivateTourRateRepository {
  getAll(): Promise<PrivateTourRate[]>;
}
