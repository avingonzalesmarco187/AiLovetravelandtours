import { useState } from "react";
import {
  type BookingErrors,
  type BookingField,
  type BookingFormValues,
  type BookingRequest,
  EMPTY_BOOKING_FORM,
} from "@/domain/entities/Booking";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { calculateBookingTotal } from "@/domain/use-cases/calculateBookingTotal";
import { bookingSubject, summarizeBooking } from "@/domain/use-cases/summarizeBooking";
import { hasErrors, validateBookingForm } from "@/domain/use-cases/validateBookingForm";
import { SITE_INFO } from "@/data/content/siteInfo";
import { formatPeso } from "@/lib/formatPeso";
import { todayIsoDate } from "@/lib/todayIsoDate";
import { Modal } from "@/presentation/components/ui/Modal";
import { useBookingSubmit } from "@/presentation/hooks/useBookingSubmit";
import { BookingForm } from "./BookingForm";
import { BookingSuccess } from "./BookingSuccess";
import { GuestStepper } from "./GuestStepper";

export interface BookingModalProps {
  tour: TourPackage;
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
 * Booking flow for one tour: guest count + live total, guest details, send, success.
 * The parent gives it a new `key` each time it opens, so every booking starts fresh.
 */
export function BookingModal({ tour, isOpen, onClose, onBackToPackages }: BookingModalProps) {
  const [guests, setGuests] = useState(1);
  const [values, setValues] = useState<BookingFormValues>(EMPTY_BOOKING_FORM);
  const [errors, setErrors] = useState<BookingErrors>({});
  const { state, submit } = useBookingSubmit();

  const totalPrice = calculateBookingTotal(tour.pricePerPax, guests);
  const request: BookingRequest = { tour, guests, totalPrice, values };

  const handleChange = (field: BookingField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    // Clear a field's error as soon as the guest starts fixing it.
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = () => {
    const nextErrors = validateBookingForm(values, todayIsoDate());
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) void submit(request);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tour.name}
      subtitle={`${formatPeso(tour.pricePerPax)} php/Pax · Pick-up ${tour.pickupWindow}`}
      hideHeader={state.status === "success"}
    >
      {state.status === "success" ? (
        <BookingSuccess onBackToPackages={onBackToPackages} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/35 bg-gold/8 px-6 py-4">
            <div aria-live="polite">
              <p className="text-xs tracking-[0.16em] text-muted uppercase">Total Amount</p>
              {/* `key` replays the bump animation whenever the total changes */}
              <p key={totalPrice} className="animate-bump font-serif text-3xl text-gold">
                {formatPeso(totalPrice)}
              </p>
              <p className="text-xs text-muted">
                {formatPeso(tour.pricePerPax)} × {guests} guest{guests > 1 ? "s" : ""}
              </p>
            </div>
            <div>
              <p className="mb-2 text-xs tracking-[0.16em] text-muted uppercase">
                Number of Guests (Pax) <span className="text-danger">*</span>
              </p>
              <GuestStepper value={guests} onChange={setGuests} />
            </div>
          </div>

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
            isSubmitting={state.status === "loading"}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </>
      )}
    </Modal>
  );
}
