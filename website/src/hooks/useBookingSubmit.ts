import { useCallback, useRef, useState } from "react";
import type { BookingRequest } from "@website/domain/entities/Booking";
import type { BookingReceipt } from "@website/domain/repositories/BookingRepository";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type AsyncState, toError } from "@shared/types/asyncState";

interface UseBookingSubmitResult {
  state: AsyncState<BookingReceipt>;
  submit: (request: BookingRequest) => Promise<void>;
  reset: () => void;
}

/*
  Submits a booking and tracks the idle, loading, success and error states. Retries after an error
  reuse the same submission key, so the booking system never saves the booking twice.
*/
export function useBookingSubmit(): UseBookingSubmitResult {
  const { bookings } = useRepositories();
  const [state, setState] = useState<AsyncState<BookingReceipt>>({ status: "idle" });
  const submissionKey = useRef<string | null>(null);

  const submit = useCallback(
    async (request: BookingRequest) => {
      submissionKey.current ??= crypto.randomUUID();
      setState({ status: "loading" });
      try {
        const receipt = await bookings.submit(request, submissionKey.current);
        submissionKey.current = null;
        setState({ status: "success", data: receipt });
      } catch (error) {
        setState({ status: "error", error: toError(error) });
      }
    },
    [bookings],
  );

  const reset = useCallback(() => {
    submissionKey.current = null;
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset };
}
