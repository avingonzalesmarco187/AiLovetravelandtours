import { DESTINATIONS } from "@/data/content/destinations";
import type { Destination } from "@/domain/entities/Destination";
import type { DestinationRepository } from "@/domain/repositories/DestinationRepository";

/** Serves the destinations from the bundled content file. */
export class StaticDestinationRepository implements DestinationRepository {
  async getAll(): Promise<Destination[]> {
    return DESTINATIONS;
  }
}
