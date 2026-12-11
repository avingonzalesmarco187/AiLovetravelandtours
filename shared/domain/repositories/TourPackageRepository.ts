import type { TourPackage } from "@shared/domain/entities/TourPackage";

/* Source of tour packages: the built-in list or the database. */
export interface TourPackageRepository {
  getAll(): Promise<TourPackage[]>;
}
