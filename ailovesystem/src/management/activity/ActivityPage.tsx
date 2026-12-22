import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import {
  DARK_BUTTON,
  INPUT,
  NOTICE_ERROR,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { formatDateTime, formatShortDate, manilaDate } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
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
  booking: "bg-[#3a3112] text-gold-light",
  website: "bg-sky-500/15 text-sky-200",
  accounts: "bg-violet-500/15 text-violet-200",
  security: "bg-[#3d1515] text-red-300",
};

function _initials(person: PresenceEntry): string {
  const parts = (person.fullName || person.email).split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

/* The app the person used most recently, with its page and time. */
function _lastPlace(person: PresenceEntry): { app: string; page: string; at: string | null } {
  const booking = person.access !== "admin" ? person.bookingLastSeen : null;
  const admin = person.access !== "booking" ? person.adminLastSeen : null;
  if (admin && (!booking || admin > booking)) {
    return { app: "AiLove Command Center", page: person.adminPage, at: admin };
  }
  return {
    app: person.access === "admin" ? "AiLove Command Center" : "AiLove System",
    page: person.access === "admin" ? person.adminPage : person.bookingPage,
    at: booking,
  };
}

/* Short last-seen text for the online cards: minutes, a time today, or a date. */
function _seen(timestamp: string, now: number): string {
  const minutes = Math.round((now - Date.parse(timestamp)) / 60_000);
  if (minutes < 60) return minutes < 1 ? "just now" : `${minutes} min ago`;
  return manilaDate(timestamp) === manilaDate(new Date(now))
    ? _time(timestamp)
    : formatShortDate(manilaDate(timestamp));
}

function _time(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  });
}

/*
  Management only, Activity page. Shows security alerts, who is online in the AiLove System and the
  AiLove Command Center, and every change made by staff.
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

  const latest = openAlerts[0];

  return (
    <>
      <PageHeader
        title="Activity"
        description="Who is online, every change made by staff, and security alerts."
      />

      {error && (
        <p role="alert" className={`mb-4 ${NOTICE_ERROR}`}>
          {error}
        </p>
      )}

      {latest && (
        <section
          id="security"
          role="alert"
          className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-red-500/50 bg-[#2a1210] px-5 py-4"
        >
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-lg text-red-300"
          >
            !
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-red-200">
              {latest.attempts} wrong manager PINs by {latest.fullName || latest.email || "unknown"}
            </p>
            <p className="text-sm text-red-200/70">
              Last attempt at {formatDateTime(latest.at)}
              {latest.fullName && latest.email && ` · ${latest.email}`}
              {openAlerts.length > 1 && ` · ${openAlerts.length - 1} more to review`}
            </p>
          </div>
          <button
            type="button"
            className={PRIMARY_BUTTON}
            onClick={() => void review(openAlerts.length > 1 ? null : latest.id)}
          >
            {openAlerts.length > 1 ? "Mark all as reviewed" : "Mark as reviewed"}
          </button>
        </section>
      )}

      <section className="mb-5">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className={PANEL_TITLE}>Who is online</h2>
          <p className="text-sm text-muted">
            {onlineCount} of {presence?.length ?? 0} online now
          </p>
        </div>
        {presence === null ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : presence.length === 0 ? (
          <p className="text-sm text-muted">No staff accounts yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {presence.map((person) => {
              const place = _lastPlace(person);
              const online = person.online || isOnline(place.at, now);
              return (
                <li
                  key={person.userId}
                  className="flex items-center gap-3 rounded-2xl border border-gold/30 bg-[#14120e] p-4"
                >
                  <span
                    aria-hidden
                    className={cx(
                      "flex size-11 shrink-0 items-center justify-center rounded-full font-semibold",
                      online ? "bg-gold text-ink" : "bg-[#26231a] text-muted",
                    )}
                  >
                    {_initials(person)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-cream" title={person.email}>
                      {person.fullName || person.email}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {place.app}
                      {online && place.page && ` · ${place.page}`}
                    </p>
                    <p
                      className={cx(
                        "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                        online ? "bg-[#173d27] text-emerald-300" : "bg-[#26231a] text-muted",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cx(
                          "size-1.5 rounded-full",
                          online ? "bg-emerald-400" : "bg-zinc-500",
                        )}
                      />
                      {online
                        ? "Online now"
                        : place.at
                          ? `Offline · seen ${_seen(place.at, now)}`
                          : "Never signed in"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={`${PANEL} overflow-x-auto`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className={PANEL_TITLE}>Change log</h2>
          <label className="flex items-center gap-2 text-sm whitespace-nowrap text-muted">
            Show changes from
            <select
              value={area}
              onChange={(event) => setArea(event.target.value as ActivityArea | "all")}
              className={`${INPUT} w-auto`}
            >
              {AREA_FILTERS.map((option) => (
                <option key={option} value={option}>
                  {option === "all" ? "All areas" : AREA_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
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
                  <th>Staff member</th>
                  <th>Area</th>
                  <th>What happened</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => {
                  const details = describeDetails(entry.details);
                  const security = entry.area === "security";
                  return (
                    <tr key={`${entry.at}-${index}`}>
                      <td className="whitespace-nowrap">
                        {_time(entry.at)}
                        <span className="block text-xs text-muted">
                          {formatShortDate(manilaDate(entry.at))}
                        </span>
                      </td>
                      <td className="max-w-56 break-all">{entry.actor || "—"}</td>
                      <td>
                        <span
                          className={cx(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                            AREA_BADGES[entry.area],
                          )}
                        >
                          {AREA_LABELS[entry.area]}
                        </span>
                      </td>
                      <td className="min-w-64">
                        <span className={cx("block", security ? "text-red-300" : "text-cream")}>
                          {entry.action}
                        </span>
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
                className={`${DARK_BUTTON} mt-3`}
                onClick={() => void loadMore()}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? "Loading…" : "Show older changes"}
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}
