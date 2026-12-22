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

/* Entries per page in the activity feed. */
export const ACTIVITY_PAGE = 100;

/*
  Online status, the change log and security alerts for the Activity page. Only managers (AiLove Command Center
  dashboard + AiLove System) can read them.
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

  /* Marks one alert as reviewed, or all open alerts when id is null. */
  async review(id: string | null): Promise<void> {
    await this.call("review_security_alert", { p_id: id });
  }

  /* Called after 3 wrong manager PINs. It never throws, so the lockout still works offline. */
  async reportPinFailure(attempts: number): Promise<void> {
    try {
      await this.supabase.rpc("report_pin_failure", { p_attempts: attempts });
    } catch {
      /* Deliberately ignored. */
    }
  }

  private async call(name: string, args: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.supabase.rpc(name, args);
    if (error) throw storeError(error);
    return data;
  }
}
