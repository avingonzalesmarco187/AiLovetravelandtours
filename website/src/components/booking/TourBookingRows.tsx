import {
  BOOKING_TYPES,
  type BookingErrors,
  type BookingType,
  MAX_TOUR_BOOKINGS,
  MIN_TOUR_BOOKINGS,
  type TourBookingLine,
  type TourLineField,
} from "@website/domain/entities/Booking";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
import { pickOption } from "@website/lib/pickOption";
import { todayIsoDate } from "@shared/lib/todayIsoDate";
import { AppButton } from "@shared/components/ui/AppButton";
import { FIELD_INPUT, FIELD_SELECT, FormField } from "@shared/components/ui/FormField";
import type { BookingFormActions } from "@website/hooks/useBookingForm";
import { REMOVE_ROW_BUTTON, ROW_CARD, ROW_TITLE } from "./bookingRowStyles";

export interface TourBookingRowsProps {
  lines: readonly TourBookingLine[];
  catalogue: readonly TourPackage[];
  /* Private tours only. The booking type is always Private. */
  isPrivateOnly?: boolean;
  /* Text for each tour in the dropdown. Defaults to the package price per person. */
  tourOptionLabel?: (tour: TourPackage) => string;
  errors: BookingErrors;
  onChange: BookingFormActions["setTourLine"];
  onAdd: () => void;
  onRemove: (index: number) => void;
}

function packageOptionLabel(tour: TourPackage): string {
  return `${tour.name} — ${formatPeso(tour.pricePerPax)}/pax`;
}

/* Date, tour and booking type for each tour in the booking, with add and remove controls. */
export function TourBookingRows({
  lines,
  catalogue,
  isPrivateOnly = false,
  tourOptionLabel = packageOptionLabel,
  errors,
  onChange,
  onAdd,
  onRemove,
}: TourBookingRowsProps) {
  const canRemove = lines.length > MIN_TOUR_BOOKINGS;
  const bookingTypes: readonly BookingType[] = isPrivateOnly ? ["Private"] : BOOKING_TYPES;
  const today = todayIsoDate();

  return (
    <div className="flex flex-col gap-4">
      {lines.map((line, index) => {
        const errorFor = (field: TourLineField) => errors[`tours.${index}.${field}`];
        const number = index + 1;

        return (
          <div key={line.id} className={ROW_CARD}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className={ROW_TITLE}>Tour Booking {number}</p>
              {canRemove && (
                <button
                  type="button"
                  aria-label={`Remove tour booking ${number}`}
                  onClick={() => onRemove(index)}
                  className={REMOVE_ROW_BUTTON}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Booking Details" error={errorFor("tourId")} isRequired isFullWidth>
                {({ id, errorId, invalidClass }) => (
                  <select
                    id={id}
                    value={line.tourId}
                    aria-invalid={Boolean(errorFor("tourId"))}
                    aria-describedby={errorFor("tourId") ? errorId : undefined}
                    onChange={(event) => onChange(index, "tourId", event.target.value)}
                    className={cx(FIELD_INPUT, FIELD_SELECT, invalidClass)}
                  >
                    <option value="">Select tour</option>
                    {catalogue.map((tour) => (
                      <option key={tour.id} value={tour.id}>
                        {tourOptionLabel(tour)}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>
              <FormField label="Date of Tour" error={errorFor("tourDate")} isRequired>
                {({ id, errorId, invalidClass }) => (
                  <input
                    id={id}
                    type="date"
                    min={today}
                    value={line.tourDate}
                    aria-invalid={Boolean(errorFor("tourDate"))}
                    aria-describedby={errorFor("tourDate") ? errorId : undefined}
                    onChange={(event) => onChange(index, "tourDate", event.target.value)}
                    className={cx(FIELD_INPUT, invalidClass)}
                  />
                )}
              </FormField>
              <FormField label="Booking Type" error={errorFor("bookingType")} isRequired>
                {({ id, errorId, invalidClass }) => (
                  <select
                    id={id}
                    value={line.bookingType}
                    aria-invalid={Boolean(errorFor("bookingType"))}
                    aria-describedby={errorFor("bookingType") ? errorId : undefined}
                    onChange={(event) =>
                      onChange(index, "bookingType", pickOption(bookingTypes, event.target.value))
                    }
                    className={cx(FIELD_INPUT, FIELD_SELECT, invalidClass)}
                  >
                    {!isPrivateOnly && <option value="">Select type</option>}
                    {bookingTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-4">
        <AppButton
          variant="outline"
          size="sm"
          leading="+"
          disabled={lines.length >= MAX_TOUR_BOOKINGS}
          onClick={onAdd}
        >
          Add Another Tour
        </AppButton>
        <p className="text-xs text-muted">Private tours are quoted by our team after you book.</p>
      </div>
    </div>
  );
}
