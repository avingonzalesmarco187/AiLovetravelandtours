import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { manilaToday } from "@forecast/lib/dates";
import { BookingDataContext, type BookingData } from "@forecast/data/BookingDataContext";
import type { Booking, Payment } from "@forecast/domain/types";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";

/* Checks for changes this often even when live updates are unavailable. */
const POLL_MS = 60_000;
/* Groups several changes that arrive together into one reload. */
const CHANGE_DELAY_MS = 600;

export function BookingDataProvider({ children }: { children: ReactNode }) {
  const { store } = useServices();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [status, setStatus] = useState<BookingData["status"]>("loading");
  const [error, setError] = useState<Error | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastLoadedAt, setLastLoadedAt] = useState<Date | null>(null);
  const [today, setToday] = useState(() => manilaToday());
  const loadCount = useRef(0);

  const reload = useCallback(async () => {
    const thisLoad = ++loadCount.current;
    setIsRefreshing(true);
    try {
      const [nextBookings, nextPayments] = await Promise.all([
        store.loadBookings(),
        store.loadPayments(),
      ]);
      /* Ignores an older load that finishes after a newer one. */
      if (thisLoad !== loadCount.current) return;
      setBookings(nextBookings);
      setPayments(nextPayments);
      setStatus("ready");
      setError(null);
      setLastLoadedAt(new Date());
    } catch (caught) {
      if (thisLoad !== loadCount.current) return;
      setError(toError(caught));
      setStatus((current) => (current === "ready" ? "ready" : "error"));
    } finally {
      if (thisLoad === loadCount.current) setIsRefreshing(false);
    }
  }, [store]);

  useEffect(() => {
    /* The first load starts right after the first render. */
    const firstLoad = setTimeout(() => void reload(), 0);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void reload(), CHANGE_DELAY_MS);
    };
    const stopListening = store.subscribe(onChange);
    const poll = setInterval(() => {
      setToday(manilaToday());
      if (document.visibilityState === "visible") void reload();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(firstLoad);
      clearTimeout(timer);
      clearInterval(poll);
      stopListening();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reload, store]);

  return (
    <BookingDataContext
      value={{ bookings, payments, status, error, isRefreshing, lastLoadedAt, today, reload }}
    >
      {children}
    </BookingDataContext>
  );
}
