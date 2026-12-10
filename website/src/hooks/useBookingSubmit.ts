import { useCallback, useState } from "react";
import type { BookingRequest } from "@website/domain/entities/Booking";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type AsyncState, toError } from "@shared/types/asyncState";

interface UseBookingSubmitResult {
  state: AsyncState<BookingRequest>;
  submit: (request: BookingRequest) => Promise<void>;
  reset: () => void;
}

/* Sends a booking and tracks idle, loading, success or error. */
export function useBookingSubmit(): UseBookingSubmitResult {
  const { bookings } = useRepositories();
  const [state, setState] = useState<AsyncState<BookingRequest>>({ status: "idle" });

  const submit = useCallback(
    async (request: BookingRequest) => {
      setState({ status: "loading" });
      try {
        await bookings.submit(request);
        setState({ status: "success", data: request });
      } catch (error) {
        setState({ status: "error", error: toError(error) });
      }
    },
    [bookings],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);

  return { state, submit, reset };
}
