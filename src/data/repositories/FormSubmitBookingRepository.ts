import type { BookingRequest } from "@/domain/entities/Booking";
import type { BookingRepository } from "@/domain/repositories/BookingRepository";
import { bookingSubject, summarizeBooking } from "@/domain/use-cases/summarizeBooking";

/**
 * Emails booking requests to the business through FormSubmit (https://formsubmit.co).
 * No server needed: FormSubmit forwards the JSON body to the inbox as a table.
 */
export class FormSubmitBookingRepository implements BookingRepository {
  private readonly endpoint: string;

  constructor(recipientEmail: string) {
    this.endpoint = `https://formsubmit.co/ajax/${recipientEmail}`;
  }

  async submit(request: BookingRequest): Promise<void> {
    const payload: Record<string, string> = {
      _subject: bookingSubject(request),
      _template: "table",
      _captcha: "false",
      ...Object.fromEntries(summarizeBooking(request, new Date())),
    };

    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("We couldn't send your booking right now. Please try again.");
    }

    const result: unknown = await response.json().catch(() => null);
    if (_isFailure(result)) {
      throw new Error(result.message || "Our booking service rejected the request.");
    }
  }
}

/** FormSubmit answers 200 with { success: "false", message } when it rejects a submission. */
function _isFailure(value: unknown): value is { success: string; message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    String(value.success) === "false" &&
    "message" in value &&
    typeof value.message === "string"
  );
}
