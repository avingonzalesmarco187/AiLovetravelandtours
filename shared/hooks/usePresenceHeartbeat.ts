import { useEffect, useRef } from "react";
import type { PresenceApp, StaffPresence } from "@shared/data/supabase/StaffPresence";

/* How often the app reports that the staff member is still here. */
const HEARTBEAT_MS = 60_000;

/*
  Sends a heartbeat while this component is shown: right away, every minute, when the page
  changes and when the browser tab comes back into view. Leaving (signing out) clears it.
*/
export function usePresenceHeartbeat(
  presence: StaffPresence | undefined,
  app: PresenceApp,
  page: string,
): void {
  const pageRef = useRef(page);

  useEffect(() => {
    pageRef.current = page;
    void presence?.touch(app, page);
  }, [presence, app, page]);

  useEffect(() => {
    if (!presence) return;
    const beat = () => {
      if (document.visibilityState === "visible") void presence.touch(app, pageRef.current);
    };
    const timer = window.setInterval(beat, HEARTBEAT_MS);
    document.addEventListener("visibilitychange", beat);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
      void presence.leave(app);
    };
  }, [presence, app]);
}
