import { createContext, use } from "react";
import type { Booking, Payment } from "@forecast/domain/types";

/*
  Loads every booking and payment once and shares them with all screens, so the dashboard, calendar
  and reports always work from the same data. Reloads automatically when something changes.
*/
export interface BookingData {
  bookings: Booking[];
  payments: Payment[];
  status: "loading" | "ready" | "error";
  error: Error | null;
  /* True while fresh data loads in the background. */
  isRefreshing: boolean;
  lastLoadedAt: Date | null;
  /* Today's date in the Philippines. Rolls over at midnight. */
  today: string;
  reload: () => Promise<void>;
}

export const BookingDataContext = createContext<BookingData | null>(null);

export function useBookingData(): BookingData {
  const data = use(BookingDataContext);
  if (!data) throw new Error("useBookingData must be used inside BookingDataProvider");
  return data;
}

/* The booking with this reference, or undefined. */
export function useBooking(reference: string | undefined): Booking | undefined {
  const { bookings } = useBookingData();
  return bookings.find((booking) => booking.reference === reference);
}
