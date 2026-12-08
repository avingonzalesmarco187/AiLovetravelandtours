import type { BookingRequest } from "@/domain/entities/Booking";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { calculateBookingTotal, priceTourBookings } from "@/domain/use-cases/calculateBookingTotal";
import { bookingSubject, summarizeBooking } from "@/domain/use-cases/summarizeBooking";
import { SITE_INFO } from "@/data/content/siteInfo";
import { formatPeso } from "@/lib/formatPeso";
import { todayIsoDate } from "@/lib/todayIsoDate";
import { Modal } from "@/presentation/components/ui/Modal";
import { useBookingForm } from "@/presentation/hooks/useBookingForm";
import { useBookingSubmit } from "@/presentation/hooks/useBookingSubmit";
import { BookingForm } from "./BookingForm";
import { BookingSuccess } from "./BookingSuccess";
import { BookingTotalCard } from "./BookingTotalCard";

export interface BookingModalProps {
  /** The tour the guest clicked "Book Now" on; it fills the first tour row. */
  tour: TourPackage;
  /** Every tour the guest can add to the booking. */
  catalogue: readonly TourPackage[];
  isOpen: boolean;
  onClose: () => void;
  onBackToPackages: () => void;
}

/** A mailto: link holding the whole booking, offered when the online send fails. */
function _buildMailtoFallback(request: BookingRequest): string {
  const body = summarizeBooking(request, new Date())
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  return `mailto:${SITE_INFO.email}?subject=${encodeURIComponent(bookingSubject(request))}&body=${encodeURIComponent(body)}`;
}

/**
 * Booking flow: guests, tours and the live total, the rest of the details, send, success.
 * The parent gives it a new `key` each time it opens, so every booking starts fresh.
 */
export function BookingModal({
  tour,
  catalogue,
  isOpen,
  onClose,
  onBackToPackages,
}: BookingModalProps) {
  const { values, errors, actions, validate } = useBookingForm(tour.id);
  const { state, submit } = useBookingSubmit();

  const guestCount = values.guests.length;
  const pricedTours = priceTourBookings(values.tours, catalogue, guestCount);
  const request: BookingRequest = {
    values,
    tours: pricedTours,
    guestCount,
    total: calculateBookingTotal(pricedTours),
  };
  const headlineTour = pricedTours[0]?.tour ?? tour;

  const handleSubmit = () => {
    const isValid = validate(todayIsoDate());
    if (isValid) void submit(request);
    return isValid;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={headlineTour.name}
      subtitle={`${formatPeso(headlineTour.pricePerPax)} php/Pax · Pick-up ${headlineTour.pickupWindow}`}
      hideHeader={state.status === "success"}
    >
      {state.status === "success" ? (
        <BookingSuccess onBackToPackages={onBackToPackages} />
      ) : (
        <>
          <BookingTotalCard tours={pricedTours} guestCount={guestCount} total={request.total} />

          {state.status === "error" && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-danger/40 bg-danger/8 px-6 py-4 text-sm text-cream"
            >
              <p className="mb-2 font-semibold">{state.error.message}</p>
              <p className="text-muted">
                Press <b className="text-cream">Confirm Booking</b> to try again, or{" "}
                <a
                  href={_buildMailtoFallback(request)}
                  className="text-gold-light underline underline-offset-4 hover:text-gold"
                >
                  send your booking by email instead
                </a>
                .
              </p>
            </div>
          )}

          <BookingForm
            values={values}
            errors={errors}
            catalogue={catalogue}
            actions={actions}
            isSubmitting={state.status === "loading"}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </>
      )}
    </Modal>
  );
}
