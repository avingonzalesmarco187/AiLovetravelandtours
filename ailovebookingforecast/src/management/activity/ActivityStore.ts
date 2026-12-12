import type { SupabaseClient } from "@supabase/supabase-js";
import { storeError } from "@forecast/data/BookingStore";
import {
  type ActivityArea,
  type ActivityEntry,
  parseActivity,
  parseAlerts,
  parsePresence,
  type PresenceEntry,
  type SecurityAlert,
} from "./activity";
import { setOpenAlertCount } from "./alertsState";

/* Rows per page of the activity feed. */
export const ACTIVITY_PAGE = 100;

/*
  Who is online, every change made and security alerts, for Management only → Activity. The
  database lets only managers (Web Admin dashboard + AiLove System) read these.
*/
export class ActivityStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async presence(): Promise<PresenceEntry[]> {
    return parsePresence(await this.call("list_staff_presence", {}));
  }

  async activity(area: ActivityArea | null, before: string | null): Promise<ActivityEntry[]> {
    return parseActivity(
      await this.call("list_activity", {
        p_area: area,
        p_before: before,
        p_limit: ACTIVITY_PAGE,
      }),
    );
  }

  async alerts(openOnly: boolean): Promise<SecurityAlert[]> {
    const alerts = parseAlerts(await this.call("list_security_alerts", { p_open_only: openOnly }));
    if (openOnly) setOpenAlertCount(alerts.length);
    return alerts;
  }

  /* Marks one alert, or every open alert when id is null, as reviewed. */
  async review(id: string | null): Promise<void> {
    await this.call("review_security_alert", { p_id: id });
  }

  /* Called after 3 wrong manager PINs. Never throws: the lockout must work even offline. */
  async reportPinFailure(attempts: number): Promise<void> {
    try {
      await this.supabase.rpc("report_pin_failure", { p_attempts: attempts });
    } catch {
      /* Ignored on purpose. */
    }
  }

  private async call(name: string, args: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.supabase.rpc(name, args);
    if (error) throw storeError(error);
    return data;
  }
}
