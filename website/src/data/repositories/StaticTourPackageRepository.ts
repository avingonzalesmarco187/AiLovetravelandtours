import { TOUR_PACKAGES } from "@shared/data/content/tourPackages";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import type { TourPackageRepository } from "@shared/domain/repositories/TourPackageRepository";

/* Tour packages from the built in list. */
export class StaticTourPackageRepository implements TourPackageRepository {
  async getAll(): Promise<TourPackage[]> {
    return TOUR_PACKAGES;
  }
}
