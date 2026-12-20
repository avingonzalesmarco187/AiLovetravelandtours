import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import {
  NOTICE_ERROR,
  PANEL,
  PANEL_TITLE,
  SEGMENT,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { formatDateTime } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
import { ACCOUNT_LABELS } from "@forecast/management/accounts/accounts";
import { useServices } from "@forecast/services";
import { cx } from "@shared/lib/classnames";
import { toError } from "@shared/types/asyncState";
import {
  type ActivityArea,
  type ActivityEntry,
  AREA_LABELS,
  describeDetails,
  isOnline,
  type PresenceEntry,
  type SecurityAlert,
} from "./activity";
import { ACTIVITY_PAGE } from "./ActivityStore";

/* Refresh interval for the online list while the page is open. */
const PRESENCE_REFRESH_MS = 30_000;
const AREA_FILTERS: readonly (ActivityArea | "all")[] = [
  "all",
  "booking",
  "website",
  "accounts",
  "security",
];
const AREA_BADGES: Record<ActivityArea, string> = {
  booking: "border-gold/40 text-gold-light",
  website: "border-sky-400/40 text-sky-200",
  accounts: "border-violet-400/40 text-violet-200",
  security: "border-red-400/50 text-red-200",
};

function _ago(timestamp: string | null, now: number): string {
  if (!timestamp) return "Never";
  const minutes = Math.round((now - Date.parse(timestamp)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  return formatDateTime(timestamp);
}

/*
  One app column in the online table. Shows a green dot and the current page, or when the person was
  last seen.
*/
function AppStatus({
  lastSeen,
  page,
  now,
}: {
  lastSeen: string | null;
  page: string;
  now: number;
}) {
  const online = isOnline(lastSeen, now);
  return (
    <span className="flex items-center gap-2 text-xs whitespace-nowrap">
      <span
        aria-hidden
        className={cx("size-2 rounded-full", online ? "bg-emerald-400" : "bg-zinc-600")}
      />
      {online ? (
        <span className="text-emerald-200">
          Online{page && <span className="text-muted"> · {page}</span>}
        </span>
      ) : (
        <span className="text-muted">
          {lastSeen ? `Last seen ${_ago(lastSeen, now)}` : "Never"}
        </span>
      )}
    </span>
  );
}

/*
  Management only, Activity page. Shows security alerts, who is online in the AiLove System and the
  Web Admin dashboard, and every change made by staff.
*/
export function ActivityPage() {
  const { activity } = useServices();
  const [now, setNow] = useState(() => Date.now());
  const [presence, setPresence] = useState<PresenceEntry[] | null>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null);
  const [area, setArea] = useState<ActivityArea | "all">("all");
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPresence = useCallback(async () => {
    try {
      setPresence(await activity.presence());
      setNow(Date.now());
    } catch (caught) {
      setError(toError(caught).message);
    }
  }, [activity]);

  const loadAlerts = useCallback(async () => {
    try {
      setAlerts(await activity.alerts(false));
      await activity.alerts(true);
    } catch (caught) {
      setError(toError(caught).message);
    }
  }, [activity]);

  const loadFeed = useCallback(
    async (selected: ActivityArea | "all") => {
      try {
        const page = await activity.activity(selected === "all" ? null : selected, null);
        setEntries(page);
        setHasMore(page.length === ACTIVITY_PAGE);
      } catch (caught) {
        setError(toError(caught).message);
      }
    },
    [activity],
  );

  useEffect(() => {
    const first = window.setTimeout(() => {
      void loadPresence();
      void loadAlerts();
    }, 0);
    const timer = window.setInterval(() => void loadPresence(), PRESENCE_REFRESH_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [loadPresence, loadAlerts]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadFeed(area), 0);
    return () => window.clearTimeout(timer);
  }, [area, loadFeed]);

  const loadMore = async () => {
    const last = entries?.[entries.length - 1];
    if (!last) return;
    setIsLoadingMore(true);
    try {
      const page = await activity.activity(area === "all" ? null : area, last.at);
      setEntries((current) => [...(current ?? []), ...page]);
      setHasMore(page.length === ACTIVITY_PAGE);
    } catch (caught) {
      setError(toError(caught).message);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const review = async (id: string | null) => {
    try {
      await activity.review(id);
      await loadAlerts();
      window.dispatchEvent(new Event("ailove-alerts-changed"));
    } catch (caught) {
      setError(toError(caught).message);
    }
  };

  const openAlerts = alerts.filter((alert) => !alert.reviewedAt);
  const onlineCount = presence?.filter((person) => person.online).length ?? 0;

  return (
    <>
      <PageHeader
        title="Activity"
        description="Who is online, every change made by staff, and security alerts."
        actions={
          <button
            type="button"
            className={SMALL_BUTTON}
            onClick={() => {
              void loadPresence();
              void loadAlerts();
              void loadFeed(area);
            }}
          >
            Refresh
          </button>
        }
      />

      {error && (
        <p role="alert" className={`mb-4 ${NOTICE_ERROR}`}>
          {error}
        </p>
      )}

      <div className="space-y-5">
        <section id="security" className={`${PANEL} overflow-x-auto`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={PANEL_TITLE}>Security alerts</h2>
              <p className="text-xs text-muted">
                Raised when someone enters the wrong manager PIN 3 times in a row.
              </p>
            </div>
            {openAlerts.length > 1 && (
              <button type="button" className={SMALL_BUTTON} onClick={() => void review(null)}>
                Mark all as reviewed
              </button>
            )}
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-muted">No security alerts.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>What happened</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.slice(0, 20).map((alert) => (
                  <tr key={alert.id} className={alert.reviewedAt ? "opacity-60" : undefined}>
                    <td className="whitespace-nowrap">{formatDateTime(alert.at)}</td>
                    <td className="min-w-48">
                      <span className="block text-cream">{alert.fullName || alert.email}</span>
                      {alert.fullName && (
                        <span className="block text-xs text-muted">{alert.email}</span>
                      )}
                    </td>
                    <td>Wrong manager PIN entered {alert.attempts} times</td>
                    <td className="whitespace-nowrap">
                      {alert.reviewedAt ? (
                        <span className="text-xs text-muted">
                          Reviewed by {alert.reviewedByEmail}
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="rounded-full border border-red-400/50 px-3 py-1 text-xs font-semibold text-red-200 hover:bg-red-500/15"
                          onClick={() => void review(alert.id)}
                        >
                          Mark as reviewed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className={`${PANEL} overflow-x-auto`}>
          <div className="mb-3">
            <h2 className={PANEL_TITLE}>
              Who is online{" "}
              <span className="text-sm text-muted">
                ({onlineCount} of {presence?.length ?? 0})
              </span>
            </h2>
            <p className="text-xs text-muted">
              Updated every 30 seconds. Online means active in the last 2 minutes.
            </p>
          </div>
          {presence === null ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : presence.length === 0 ? (
            <p className="text-sm text-muted">No staff accounts yet.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Staff member</th>
                  <th>Account type</th>
                  <th>AiLove System</th>
                  <th>Web Admin dashboard</th>
                </tr>
              </thead>
              <tbody>
                {presence.map((person) => (
                  <tr key={person.userId}>
                    <td className="min-w-48">
                      <span className="block text-cream">{person.fullName || person.email}</span>
                      {person.fullName && (
                        <span className="block text-xs text-muted">{person.email}</span>
                      )}
                    </td>
                    <td className="text-xs whitespace-nowrap">{ACCOUNT_LABELS[person.access]}</td>
                    <td>
                      {person.access !== "admin" ? (
                        <AppStatus
                          lastSeen={person.bookingLastSeen}
                          page={person.bookingPage}
                          now={now}
                        />
                      ) : (
                        <span className="text-xs text-muted">No access</span>
                      )}
                    </td>
                    <td>
                      {person.access !== "booking" ? (
                        <AppStatus
                          lastSeen={person.adminLastSeen}
                          page={person.adminPage}
                          now={now}
                        />
                      ) : (
                        <span className="text-xs text-muted">No access</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className={`${PANEL} overflow-x-auto`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={PANEL_TITLE}>Change log</h2>
              <p className="text-xs text-muted">
                Every booking created or edited (website and walk-in), payments, website changes,
                account changes and security events.
              </p>
            </div>
            <div className={SEGMENT} role="group" aria-label="Show changes from">
              {AREA_FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={area === option}
                  onClick={() => setArea(option)}
                >
                  {option === "all"
                    ? "All"
                    : option === "booking"
                      ? "Bookings"
                      : option === "website"
                        ? "Website"
                        : option === "accounts"
                          ? "Accounts"
                          : "Security"}
                </button>
              ))}
            </div>
          </div>
          {entries === null ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-muted">Nothing recorded yet.</p>
          ) : (
            <>
              <table className={TABLE}>
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Who</th>
                    <th>Area</th>
                    <th>What</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, index) => {
                    const details = describeDetails(entry.details);
                    return (
                      <tr key={`${entry.at}-${index}`}>
                        <td className="text-xs whitespace-nowrap">{formatDateTime(entry.at)}</td>
                        <td className="max-w-56 text-xs break-all">{entry.actor || "—"}</td>
                        <td>
                          <span
                            className={cx(
                              "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                              AREA_BADGES[entry.area],
                            )}
                          >
                            {AREA_LABELS[entry.area]}
                          </span>
                        </td>
                        <td className="min-w-64">
                          <span className="block text-cream">{entry.action}</span>
                          {entry.target &&
                            (entry.reference ? (
                              <Link
                                to={PATHS.booking(entry.reference)}
                                className="block text-xs text-gold hover:underline"
                              >
                                {entry.target}
                              </Link>
                            ) : (
                              <span className="block text-xs text-parchment">{entry.target}</span>
                            ))}
                          {details && <span className="block text-xs text-muted">{details}</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {hasMore && (
                <button
                  type="button"
                  className={`${SMALL_BUTTON} mt-3`}
                  onClick={() => void loadMore()}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? "Loading…" : "Show older changes"}
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
