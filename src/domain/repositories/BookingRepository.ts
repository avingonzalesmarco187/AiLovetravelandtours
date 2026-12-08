import type { BookingRequest } from "@/domain/entities/Booking";

/** Sends a booking request to the business. Rejects when the request could not be delivered. */
export interface BookingRepository {
  submit(request: BookingRequest): Promise<void>;
}
