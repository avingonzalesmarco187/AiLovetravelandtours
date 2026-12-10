import { DESTINATIONS } from "@shared/data/content/destinations";
import type { Destination } from "@shared/domain/entities/Destination";
import type { DestinationRepository } from "@shared/domain/repositories/DestinationRepository";

/* Destinations from the built in list. */
export class StaticDestinationRepository implements DestinationRepository {
  async getAll(): Promise<Destination[]> {
    return DESTINATIONS;
  }
}
