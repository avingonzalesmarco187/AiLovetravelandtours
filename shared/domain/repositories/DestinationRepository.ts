import type { Destination } from "@shared/domain/entities/Destination";

/* Source of the places shown on the Destinations page. */
export interface DestinationRepository {
  /* All destinations in page order. */
  getAll(): Promise<Destination[]>;
}
