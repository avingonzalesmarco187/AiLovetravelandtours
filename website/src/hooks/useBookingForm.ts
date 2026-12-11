import { useState } from "react";
import {
  type BookingErrorKey,
  type BookingErrors,
  type BookingField,
  type BookingFormValues,
  type BookingType,
  type GuestDetails,
  type GuestField,
  type TourBookingLine,
  type TourLineField,
  createEmptyBookingForm,
  createGuest,
  createTourLine,
  MAX_GUESTS,
  MAX_TOUR_BOOKINGS,
  MIN_GUESTS,
  MIN_TOUR_BOOKINGS,
} from "@website/domain/entities/Booking";
import { hasErrors, validateBookingForm } from "@website/domain/use-cases/validateBookingForm";

/* All actions that update the booking form. Passed down to the form sections. */
export interface BookingFormActions {
  setField: <K extends BookingField>(field: K, value: BookingFormValues[K]) => void;
  setGuest: <K extends GuestField>(index: number, field: K, value: GuestDetails[K]) => void;
  addGuest: () => void;
  removeGuest: (index: number) => void;
  setTourLine: <K extends TourLineField>(
    index: number,
    field: K,
    value: TourBookingLine[K],
  ) => void;
  addTourLine: () => void;
  removeTourLine: (index: number) => void;
}

interface UseBookingFormResult {
  values: BookingFormValues;
  errors: BookingErrors;
  actions: BookingFormActions;
  /* Validates the whole form, displays any errors and returns true when it is ready to send. */
  validate: (today: string) => boolean;
}

let _rowSeed = 0;

/* Unique id for a guest or tour row, so React keeps the correct inputs when a row is removed. */
function _nextRowId(prefix: string): string {
  _rowSeed += 1;
  return `${prefix}-${_rowSeed}`;
}

function _replaceAt<T>(items: readonly T[], index: number, update: (item: T) => T): T[] {
  return items.map((item, position) => (position === index ? update(item) : item));
}

/*
  Booking form values and errors. The first tour row starts with initialTourId. With
  fixedBookingType (such as Private), every tour row starts with that type.
*/
export function useBookingForm(
  initialTourId: string,
  fixedBookingType?: BookingType,
): UseBookingFormResult {
  const [values, setValues] = useState<BookingFormValues>(() =>
    createEmptyBookingForm(
      { guest: _nextRowId("guest"), tour: _nextRowId("tour") },
      initialTourId,
      fixedBookingType,
    ),
  );
  const [errors, setErrors] = useState<BookingErrors>({});

  /* An error is cleared as soon as the guest starts correcting that field. */
  const clearErrors = (matches: (key: BookingErrorKey) => boolean) => {
    setErrors((current) => {
      const keys = (Object.keys(current) as BookingErrorKey[]).filter(matches);
      if (keys.length === 0) return current;
      const next = { ...current };
      for (const key of keys) delete next[key];
      return next;
    });
  };

  const actions: BookingFormActions = {
    setField: (field, value) => {
      setValues((current) => ({ ...current, [field]: value }));
      clearErrors((key) => key === field);
    },
    setGuest: (index, field, value) => {
      setValues((current) => ({
        ...current,
        guests: _replaceAt(current.guests, index, (guest) => ({ ...guest, [field]: value })),
      }));
      clearErrors((key) => key === `guests.${index}.${field}`);
    },
    addGuest: () => {
      setValues((current) =>
        current.guests.length >= MAX_GUESTS
          ? current
          : { ...current, guests: [...current.guests, createGuest(_nextRowId("guest"))] },
      );
      clearErrors((key) => key === "guests");
    },
    removeGuest: (index) => {
      setValues((current) =>
        current.guests.length <= MIN_GUESTS
          ? current
          : { ...current, guests: current.guests.filter((_, position) => position !== index) },
      );
      /* Row numbers shift after a row is removed, so existing row errors would no longer match. */
      clearErrors((key) => key.startsWith("guests."));
    },
    setTourLine: (index, field, value) => {
      setValues((current) => ({
        ...current,
        tours: _replaceAt(current.tours, index, (line) => ({ ...line, [field]: value })),
      }));
      clearErrors((key) => key === `tours.${index}.${field}`);
    },
    addTourLine: () => {
      setValues((current) =>
        current.tours.length >= MAX_TOUR_BOOKINGS
          ? current
          : {
              ...current,
              tours: [...current.tours, createTourLine(_nextRowId("tour"), "", fixedBookingType)],
            },
      );
    },
    removeTourLine: (index) => {
      setValues((current) =>
        current.tours.length <= MIN_TOUR_BOOKINGS
          ? current
          : { ...current, tours: current.tours.filter((_, position) => position !== index) },
      );
      clearErrors((key) => key.startsWith("tours."));
    },
  };

  const validate = (today: string) => {
    const nextErrors = validateBookingForm(values, today);
    setErrors(nextErrors);
    return !hasErrors(nextErrors);
  };

  return { values, errors, actions, validate };
}
