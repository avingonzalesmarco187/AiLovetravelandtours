import type { BookingRequest } from "@website/domain/entities/Booking";

/*
  Result returned to the guest. The reference is null when the AiLove System couldn't be reached.
*/
export interface BookingReceipt {
  reference: string | null;
}

/*
  Sends a booking request to the business and throws if it can't be delivered. submissionKey stays
  the same for every retry of a booking, so a retry is never saved twice.
*/
export interface BookingRepository {
  submit(request: BookingRequest, submissionKey: string): Promise<BookingReceipt>;
}
