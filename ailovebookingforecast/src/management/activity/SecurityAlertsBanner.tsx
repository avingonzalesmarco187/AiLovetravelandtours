import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { formatDateTime } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import type { SecurityAlert } from "./activity";
import { setOpenAlertCount } from "./alertsState";

/* How often open alerts are checked while the management area is open. */
const REFRESH_MS = 60_000;

/*
  Red notice at the top of every Management only page while a security alert is waiting for review,
  naming the person who entered the wrong PIN. Hidden for accounts that can't review alerts.
*/
export function SecurityAlertsBanner() {
  const { activity } = useServices();
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const { pathname } = useLocation();

  useEffect(() => {
    let isCurrent = true;
    const load = () =>
      activity
        .alerts(true)
        .then((open) => isCurrent && setAlerts(open))
        .catch(() => {
          /* Booking staff can't read alerts, and the function doesn't exist before setup. */
          if (isCurrent) setAlerts([]);
          setOpenAlertCount(0);
        });
    void load();
    const timer = window.setInterval(() => void load(), REFRESH_MS);
    window.addEventListener("ailove-alerts-changed", load);
    return () => {
      isCurrent = false;
      window.clearInterval(timer);
      window.removeEventListener("ailove-alerts-changed", load);
    };
  }, [activity]);

  /* The Activity page shows its own, larger notice. */
  if (alerts.length === 0 || pathname === PATHS.activity) return null;
  const latest = alerts[0]!;
  const who = latest.fullName ? `${latest.fullName} (${latest.email})` : latest.email || "Unknown";

  return (
    <div
      role="alert"
      className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-red-500/50 bg-[#2a1210] px-5 py-3.5 text-sm text-red-200 print:hidden"
    >
      <span aria-hidden className="text-lg">
        ⚠
      </span>
      <p className="min-w-0 flex-1">
        <strong className="font-semibold text-red-50">
          {alerts.length === 1
            ? "Security alert:"
            : `${alerts.length} security alerts to review. Latest:`}
        </strong>{" "}
        wrong manager PIN entered {latest.attempts} times by <strong>{who}</strong> on{" "}
        {formatDateTime(latest.at)}.
      </p>
      <Link
        to={`${PATHS.activity}#security`}
        className="rounded-full bg-linear-135 from-gold-soft to-gold px-4 py-1.5 text-xs font-semibold text-ink hover:brightness-110"
      >
        Review
      </Link>
    </div>
  );
}
