import type { Destination } from "@shared/domain/entities/Destination";

/* Where the Destinations page gets its places. */
export interface DestinationRepository {
  /* All destinations in page order. */
  getAll(): Promise<Destination[]>;
}
