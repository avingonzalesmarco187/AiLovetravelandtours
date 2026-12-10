import type { BookingRequest } from "@website/domain/entities/Booking";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import {
  calculateBookingTotal,
  priceTourBookings,
} from "@website/domain/use-cases/calculateBookingTotal";
import { privateGroupPrice } from "@website/domain/use-cases/privateTourPrice";
import { bookingSubject, summarizeBooking } from "@website/domain/use-cases/summarizeBooking";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { formatPeso } from "@shared/lib/formatPeso";
import { todayIsoDate } from "@shared/lib/todayIsoDate";
import { Modal } from "@shared/components/ui/Modal";
import { useBookingForm } from "@website/hooks/useBookingForm";
import { useBookingSubmit } from "@website/hooks/useBookingSubmit";
import { BookingForm } from "./BookingForm";
import { BookingSuccess } from "./BookingSuccess";
import { buildMailtoUrl } from "@website/lib/mailtoUrl";
import { BookingTotalCard } from "./BookingTotalCard";

export interface BookingModalProps {
  /* The tour they clicked Book Now on. It goes in the first tour row. */
  tour: TourPackage;
  /* All tours that can be added to the booking. */
  catalogue: readonly TourPackage[];
  /*
    Set when booking from a private tour card. Then the list is the private tours (see
    privateRateAsTour), every row is Private, and the price depends on group size.
  */
  privateRates?: readonly PrivateTourRate[];
  isOpen: boolean;
  onClose: () => void;
  onBackToPackages: () => void;
}

/* mailto: link with the whole booking in it, offered if sending online fails. */
function _buildMailtoFallback(request: BookingRequest): string {
  return buildMailtoUrl(
    SITE_INFO.email,
    bookingSubject(request),
    summarizeBooking(request, new Date()),
  );
}

/*
  The booking flow: guests, tours, live total, the other details, send, done. The parent changes the
  key every time it opens so each booking starts empty.
*/
export function BookingModal({
  tour,
  catalogue,
  privateRates,
  isOpen,
  onClose,
  onBackToPackages,
}: BookingModalProps) {
  const isPrivateOnly = privateRates !== undefined;
  const { values, errors, actions, validate } = useBookingForm(
    tour.id,
    isPrivateOnly ? "Private" : undefined,
  );
  const { state, submit } = useBookingSubmit();

  const guestCount = values.guests.length;
  const guestLabel = `${guestCount} guest${guestCount === 1 ? "" : "s"}`;
  const pricedTours = priceTourBookings(values.tours, catalogue, guestCount, privateRates);
  const request: BookingRequest = {
    values,
    tours: pricedTours,
    guestCount,
    total: calculateBookingTotal(pricedTours),
  };
  const headline = pricedTours[0];
  const headlineTour = headline?.tour ?? tour;
  const subtitle = isPrivateOnly
    ? headline?.subtotal != null
      ? `Private tour · ${formatPeso(headline.subtotal)} for ${guestLabel}`
      : "Private tour · one price for your whole group"
    : `${formatPeso(headlineTour.pricePerPax)} php/Pax · Pick-up ${headlineTour.pickupWindow}`;

  /*
    Private tours have one price for the whole group, picked by group size. The dropdown shows the
    price for the group as it is right now, the same one the total uses.
  */
  const privateOptionLabel = (option: TourPackage) => {
    const rate = privateRates?.find((candidate) => candidate.id === option.id);
    const price = rate ? privateGroupPrice(rate, guestCount) : null;
    return price === null
      ? `${option.name} — price quoted by our team`
      : `${option.name} — ${formatPeso(price)} for ${guestLabel}`;
  };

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
      subtitle={subtitle}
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
            isPrivateOnly={isPrivateOnly}
            tourOptionLabel={isPrivateOnly ? privateOptionLabel : undefined}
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
