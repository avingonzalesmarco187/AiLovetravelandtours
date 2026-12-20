import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingRequest } from "@website/domain/entities/Booking";

/* Saves a booking in the AiLove System and returns its reference, such as AL2612-00042. */
export type BookingRecorder = (request: BookingRequest, submissionKey: string) => Promise<string>;

/* Gives up after this long, so a slow connection never delays the booking email. */
const RECORD_TIMEOUT_MS = 10_000;

/*
  Payload for the submit_website_booking database function
  (ailovebookingforecast/backend/schema.sql). Prices aren't sent, because the database looks them up
  itself.
*/
export function websiteBookingPayload(
  request: BookingRequest,
  submissionKey: string,
): Record<string, unknown> {
  const { values, tours, guestCount } = request;
  return {
    client_key: submissionKey,
    customer_name: values.guests[0]?.name.trim() ?? "",
    email: values.email.trim(),
    phone: values.contactNumber.trim(),
    contact_method: values.contactMethod,
    pickup_location: values.pickupLocation.trim(),
    special_requests: values.specialRequests.trim(),
    guests: values.guests.map((guest) => ({
      name: guest.name.trim(),
      age: guest.age.trim(),
      gender: guest.gender,
      nationality: guest.nationality.trim(),
    })),
    tours: tours.map((line) => ({
      tour_id: line.tour.id,
      tour_name: line.tour.name,
      tour_date: line.tourDate,
      booking_type: line.bookingType,
      pax: String(guestCount),
    })),
    details: {
      foodAllergy: values.foodAllergy.trim(),
      maskAndSnorkel: values.maskAndSnorkel,
      rentalAddOns: values.rentalAddOns,
      emergencyContact: values.emergencyContact.trim(),
      additionalNotes: values.additionalNotes.trim(),
      equipmentIssued: values.equipmentIssued,
      otherEquipmentDetails: values.otherEquipmentDetails.trim(),
      equipmentRemarks: values.equipmentRemarks.trim(),
      equipmentAcknowledgement: values.equipmentAcknowledgement,
    },
  };
}

export function createSupabaseBookingRecorder(supabase: SupabaseClient): BookingRecorder {
  return async (request, submissionKey) => {
    const { data, error } = await supabase
      .rpc("submit_website_booking", { p: websiteBookingPayload(request, submissionKey) })
      .abortSignal(AbortSignal.timeout(RECORD_TIMEOUT_MS));
    if (error) throw new Error(error.message);
    const reference = (data as { reference?: unknown } | null)?.reference;
    if (typeof reference !== "string" || !reference)
      throw new Error("No booking reference returned");
    return reference;
  };
}
