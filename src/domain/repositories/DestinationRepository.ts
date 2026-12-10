import type { Destination } from "@/domain/entities/Destination";

/** Where the Destinations page's places come from. */
export interface DestinationRepository {
  /** Every destination, in the order the page shows them. */
  getAll(): Promise<Destination[]>;
}
