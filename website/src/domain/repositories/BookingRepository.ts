import type { BookingRequest } from "@website/domain/entities/Booking";

/* What the guest gets back. The reference is null when the booking system could not be reached. */
export interface BookingReceipt {
  reference: string | null;
}

/*
  Sends a booking request to the business. Throws if it cannot be delivered. submissionKey is the
  same for every retry of one booking, so a retry never saves it twice.
*/
export interface BookingRepository {
  submit(request: BookingRequest, submissionKey: string): Promise<BookingReceipt>;
}
