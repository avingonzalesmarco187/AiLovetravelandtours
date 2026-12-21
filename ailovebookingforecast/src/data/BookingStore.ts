import type { SupabaseClient } from "@supabase/supabase-js";
import { PRIVATE_TOUR_RATES } from "@shared/data/content/privateTourRates";
import { TOUR_PACKAGES } from "@shared/data/content/tourPackages";
import { GROUP_SIZES, type GroupSize } from "@shared/domain/entities/PrivateTourRate";
import { describeSupabaseError, isNetworkFailure } from "@shared/data/supabase/supabaseConfig";
import {
  type Catalogue,
  type JoinerTour,
  mergeById,
  type PrivateTour,
} from "@forecast/domain/catalogue";
import type { Booking, BookingEvent, Payment, TourStatus } from "@forecast/domain/types";
import { parseBooking, parseEvent, parsePayment } from "./rows";

const NOT_SET_UP =
  "The booking system isn't set up yet. Run ailovebookingforecast/backend/schema.sql in Supabase (see ailovebookingforecast/README.md).";

/* Rows per request. PostgREST returns at most 1000 by default. */
const PAGE_SIZE = 1000;

/* Converts a database error into a message staff can act on. */
export function storeError(error: { code?: string; message?: string }): Error {
  if (isNetworkFailure(error.message)) return describeSupabaseError(error);
  switch (error.code) {
    /*
      Errors raised by the booking functions are already written for staff, so they are shown
      unchanged.
    */
    case "P0001":
      return new Error(error.message ?? "The booking could not be saved.");
    case "42501":
      return new Error(error.message || "This account isn't allowed to manage bookings.");
    case "42P01":
    case "42883":
    case "PGRST202":
    case "PGRST205":
      return new Error(NOT_SET_UP);
    default:
      return describeSupabaseError(error);
  }
}

/*
  Reads and writes bookings in Supabase. Reads use the booking_overview view, which calculates all
  the totals. Writes go through the functions in backend/schema.sql, which validate the data and
  record the booking history.
*/
export class BookingStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async loadBookings(): Promise<Booking[]> {
    const rows = await this.readAll("booking_overview", "created_at");
    return rows.map(parseBooking);
  }

  async loadPayments(): Promise<Payment[]> {
    const rows = await this.readAll("payments", "created_at");
    return rows.map(parsePayment);
  }

  async loadEvents(bookingId: string): Promise<BookingEvent[]> {
    const { data, error } = await this.supabase
      .from("booking_events")
      .select("*")
      .eq("booking_id", bookingId)
      .order("at", { ascending: false })
      .order("id", { ascending: false });
    if (error) throw storeError(error);
    return (data ?? []).map(parseEvent);
  }

  /*
    Bookable tours. The AiLove Command Center's lists come first, followed by the website's built-in
    lists.
  */
  async loadCatalogue(): Promise<Catalogue> {
    const [packages, rates] = await Promise.all([
      this.supabase.from("tour_packages").select("id, name, price_per_pax").order("sort_order"),
      this.supabase
        .from("private_tour_rates")
        .select("id, tour, rates_per_pax")
        .order("sort_order"),
    ]);
    const joiners: JoinerTour[] = (packages.data ?? []).flatMap((row) =>
      typeof row.id === "string" && typeof row.name === "string"
        ? [{ id: row.id, name: row.name, price: Number(row.price_per_pax) || 0 }]
        : [],
    );
    const privates: PrivateTour[] = (rates.data ?? []).flatMap((row) => {
      const source = (row.rates_per_pax ?? {}) as Record<string, unknown>;
      if (typeof row.id !== "string" || typeof row.tour !== "string") return [];
      const ratesBySize = Object.fromEntries(
        GROUP_SIZES.map((size) => [size, Number(source[size]) || 0]),
      ) as Record<GroupSize, number>;
      return [{ id: row.id, name: row.tour, rates: ratesBySize }];
    });
    return {
      joiners: mergeById(
        joiners,
        TOUR_PACKAGES.map((tour) => ({ id: tour.id, name: tour.name, price: tour.pricePerPax })),
      ),
      privates: mergeById(
        privates,
        PRIVATE_TOUR_RATES.map((rate) => ({
          id: rate.id,
          name: rate.tour,
          rates: rate.ratesPerPax,
        })),
      ),
    };
  }

  async saveBooking(payload: Record<string, unknown>): Promise<{ id: string; reference: string }> {
    const result = await this.call("save_booking", { p: payload });
    const row = (result ?? {}) as Record<string, unknown>;
    return { id: String(row.id ?? ""), reference: String(row.reference ?? "") };
  }

  async recordPayment(payload: Record<string, unknown>): Promise<void> {
    await this.call("record_payment", { p: payload });
  }

  async voidPayment(paymentId: string, reason: string): Promise<void> {
    await this.call("void_payment", { p_payment_id: paymentId, p_reason: reason });
  }

  async setTourStatus(bookingId: string, status: TourStatus, reason = ""): Promise<void> {
    await this.call("set_tour_status", {
      p_booking_id: bookingId,
      p_status: status,
      p_reason: reason,
    });
  }

  /* Adds an additional charge or a discount on the booking page. */
  async addCharge(
    bookingId: string,
    kind: "charge" | "discount",
    label: string,
    amount: string,
  ): Promise<void> {
    await this.call("add_booking_charge", {
      p: { booking_id: bookingId, kind, label, amount },
    });
  }

  /* Changes the description or amount of a charge or a discount. */
  async updateCharge(adjustmentId: string, label: string, amount: string): Promise<void> {
    await this.call("update_booking_charge", { p: { id: adjustmentId, label, amount } });
  }

  /* Removing a van fare also cancels the van transfer it paid for. */
  async removeCharge(adjustmentId: string): Promise<void> {
    await this.call("remove_booking_charge", { p_id: adjustmentId });
  }

  /*
    Calls onChange whenever a booking, tour or payment changes, including bookings made on the
    website.
  */
  subscribe(onChange: () => void): () => void {
    const channel = this.supabase
      .channel("booking-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "booking_tours" }, onChange)
      .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, onChange)
      .subscribe();
    return () => {
      void this.supabase.removeChannel(channel);
    };
  }

  private async call(name: string, args: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.supabase.rpc(name, args);
    if (error) throw storeError(error);
    return data;
  }

  private async readAll(table: string, orderBy: string): Promise<unknown[]> {
    const rows: unknown[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await this.supabase
        .from(table)
        .select("*")
        .order(orderBy, { ascending: false })
        .order("id", { ascending: true })
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw storeError(error);
      rows.push(...(data ?? []));
      if (!data || data.length < PAGE_SIZE) return rows;
    }
  }
}
