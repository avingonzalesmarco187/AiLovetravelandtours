import { TOUR_PACKAGES } from "@/data/content/tourPackages";
import type { TourPackage } from "@/domain/entities/TourPackage";
import type { TourPackageRepository } from "@/domain/repositories/TourPackageRepository";

/** Serves tour packages from the bundled content file. */
export class StaticTourPackageRepository implements TourPackageRepository {
  async getAll(): Promise<TourPackage[]> {
    return TOUR_PACKAGES;
  }
}
