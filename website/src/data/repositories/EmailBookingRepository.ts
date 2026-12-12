import type { BookingRequest } from "@website/domain/entities/Booking";
import type {
  BookingReceipt,
  BookingRepository,
} from "@website/domain/repositories/BookingRepository";
import { bookingSubject, summarizeBooking } from "@website/domain/use-cases/summarizeBooking";
import type { FormEmailSender } from "./formEmailSenders";
import type { BookingRecorder } from "./SupabaseBookingRecorder";

/*
  Saves each booking in the booking system (when it is connected) and emails it to the business.
  Either one is enough: a booking that was saved but could not be emailed still appears in the
  booking system, and a booking that could not be saved still arrives by email.
*/
export class EmailBookingRepository implements BookingRepository {
  private readonly send: FormEmailSender;
  private readonly record: BookingRecorder | undefined;

  constructor(send: FormEmailSender, record?: BookingRecorder) {
    this.send = send;
    this.record = record;
  }

  async submit(request: BookingRequest, submissionKey: string): Promise<BookingReceipt> {
    let reference: string | null = null;
    if (this.record) {
      try {
        reference = await this.record(request, submissionKey);
      } catch (error) {
        console.error("The booking could not be saved in the booking system:", error);
      }
    }
    try {
      await this.send(
        bookingSubject(request, reference),
        summarizeBooking(request, new Date(), reference),
      );
    } catch {
      if (reference) return { reference };
      throw new Error("We couldn't send your booking right now. Please try again.");
    }
    return { reference };
  }
}
