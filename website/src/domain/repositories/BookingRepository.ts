import type { BookingRequest } from "@website/domain/entities/Booking";

/* Sends a booking request to the business. Throws if it couldn't be delivered. */
export interface BookingRepository {
  submit(request: BookingRequest): Promise<void>;
}
