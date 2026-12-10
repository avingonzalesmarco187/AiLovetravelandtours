import type { TourPackage } from "@shared/domain/entities/TourPackage";

/* Where tour packages come from, the built in list or the database. */
export interface TourPackageRepository {
  getAll(): Promise<TourPackage[]>;
}
