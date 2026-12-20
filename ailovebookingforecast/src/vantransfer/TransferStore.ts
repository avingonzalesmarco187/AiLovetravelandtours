import type { SupabaseClient } from "@supabase/supabase-js";
import { storeError } from "@forecast/data/BookingStore";
import { parseTransfers, type VanTransfer } from "./transfers";

const NOT_SET_UP =
  "Van transfers aren't set up yet. Run ailovebookingforecast/backend/vantransfer.sql in the Supabase SQL Editor.";

const SELECT = "*, booking:bookings(reference, customer_name)";

function _transferError(error: { code?: string; message?: string }): Error {
  if (["42P01", "42883", "PGRST200", "PGRST202", "PGRST205"].includes(error.code ?? "")) {
    return new Error(NOT_SET_UP);
  }
  return storeError(error);
}

export interface SavedTransfer {
  id: string;
  bookingId: string | null;
  reference: string;
  autoLinked: boolean;
}

/*
  Van transfer schedule. Rows are read directly; saving and cancelling go through the functions in
  backend/vantransfer.sql, which also link the transfer to the guest's tour booking.
*/
export class TransferStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async listRange(from: string, to: string): Promise<VanTransfer[]> {
    const { data, error } = await this.supabase
      .from("van_transfers")
      .select(SELECT)
      .gte("transfer_date", from)
      .lte("transfer_date", to)
      .order("transfer_date");
    if (error) throw _transferError(error);
    return parseTransfers(data);
  }

  async listForBooking(bookingId: string): Promise<VanTransfer[]> {
    const { data, error } = await this.supabase
      .from("van_transfers")
      .select(SELECT)
      .eq("booking_id", bookingId)
      .order("transfer_date");
    if (error) throw _transferError(error);
    return parseTransfers(data);
  }

  async save(payload: Record<string, unknown>): Promise<SavedTransfer> {
    const { data, error } = await this.supabase.rpc("save_van_transfer", { p: payload });
    if (error) throw _transferError(error);
    const result = (data ?? {}) as Record<string, unknown>;
    return {
      id: String(result.id ?? ""),
      bookingId: typeof result.booking_id === "string" ? result.booking_id : null,
      reference: typeof result.reference === "string" ? result.reference : "",
      autoLinked: result.auto_linked === true,
    };
  }

  async cancel(id: string, reason: string): Promise<void> {
    const { error } = await this.supabase.rpc("cancel_van_transfer", {
      p_id: id,
      p_reason: reason,
    });
    if (error) throw _transferError(error);
  }
}
