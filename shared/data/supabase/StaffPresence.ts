import type { SupabaseClient } from "@supabase/supabase-js";

export type PresenceApp = "booking" | "admin";

/*
  Tells the database that a staff member is using the booking system or the admin dashboard, so
  managers can see who is online. Errors are ignored: a missed heartbeat must never interrupt work.
*/
export class StaffPresence {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async touch(app: PresenceApp, page: string): Promise<void> {
    await this.send(app, page, true);
  }

  async leave(app: PresenceApp): Promise<void> {
    await this.send(app, "", false);
  }

  private async send(app: PresenceApp, page: string, online: boolean): Promise<void> {
    try {
      await this.supabase.rpc("touch_presence", {
        p_app: app,
        p_page: page.slice(0, 120),
        p_online: online,
      });
    } catch {
      /* Offline or not set up yet: try again with the next heartbeat. */
    }
  }
}
