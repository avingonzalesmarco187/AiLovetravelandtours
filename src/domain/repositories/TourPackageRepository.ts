import type { TourPackage } from "@/domain/entities/TourPackage";

/** Where tour packages come from. Today a static list; tomorrow could be a CMS or API. */
export interface TourPackageRepository {
  getAll(): Promise<TourPackage[]>;
}
