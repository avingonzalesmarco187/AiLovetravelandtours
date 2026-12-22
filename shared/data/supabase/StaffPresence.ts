import type { SupabaseClient } from "@supabase/supabase-js";

export type PresenceApp = "booking" | "admin";

/*
  Lets the database know a staff member is using the AiLove System or the AiLove Command Center, so
  managers can see who is online. Errors are ignored, since a missed heartbeat should never
  interrupt work.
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
      /* Offline or not set up yet. The next heartbeat will try again. */
    }
  }
}
