import type { BookingRequest } from "@website/domain/entities/Booking";
import type { BookingRepository } from "@website/domain/repositories/BookingRepository";
import { bookingSubject, summarizeBooking } from "@website/domain/use-cases/summarizeBooking";
import type { FormEmailSender } from "./formEmailSenders";

/* Emails booking requests to the business. */
export class EmailBookingRepository implements BookingRepository {
  private readonly send: FormEmailSender;

  constructor(send: FormEmailSender) {
    this.send = send;
  }

  async submit(request: BookingRequest): Promise<void> {
    try {
      await this.send(bookingSubject(request), summarizeBooking(request, new Date()));
    } catch {
      throw new Error("We couldn't send your booking right now. Please try again.");
    }
  }
}
