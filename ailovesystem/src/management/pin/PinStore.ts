import type { SupabaseClient } from "@supabase/supabase-js";
import { storeError } from "@forecast/data/BookingStore";

const NOT_SET_UP =
  "The manager PIN isn't set up in the database yet. Run backend/managementpin.sql in the Supabase SQL Editor.";

export interface PinInfo {
  updatedAt: string;
  updatedByEmail: string;
}

/*
  The manager PIN lives in the database (backend/managementpin.sql), so the app never holds it.
  Every staff member can check it; only PIN owners can change it.
*/
export class PinStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async verify(pin: string): Promise<boolean> {
    return (await this.call("verify_management_pin", { p_pin: pin })) === true;
  }

  /* False on any error, so the Change PIN panel simply stays hidden. */
  async canChange(): Promise<boolean> {
    try {
      return (await this.call("can_change_management_pin", {})) === true;
    } catch {
      return false;
    }
  }

  async change(currentPin: string, newPin: string): Promise<void> {
    await this.call("change_management_pin", { p_current: currentPin, p_new: newPin });
  }

  async info(): Promise<PinInfo | null> {
    const data = (await this.call("management_pin_info", {})) as Record<string, unknown> | null;
    if (!data) return null;
    return {
      updatedAt: String(data.updated_at ?? ""),
      updatedByEmail: String(data.updated_by_email ?? ""),
    };
  }

  private async call(name: string, args: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.supabase.rpc(name, args);
    if (error) {
      if (["42883", "PGRST202", "42P01", "PGRST205"].includes(error.code)) {
        throw new Error(NOT_SET_UP);
      }
      throw storeError(error);
    }
    return data;
  }
}
