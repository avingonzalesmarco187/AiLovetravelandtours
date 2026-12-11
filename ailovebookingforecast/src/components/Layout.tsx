import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { LockIcon } from "@forecast/components/LockAnimations";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { formatDate } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
import { useSalesUnlocked } from "@forecast/lib/salesLock";
import { ErrorState } from "@shared/components/states/ErrorState";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { NOTICE_ERROR, PRIMARY_BUTTON, SMALL_BUTTON } from "./styles";

const NAV = [
  { to: PATHS.dashboard, label: "Dashboard", icon: "◧" },
  { to: PATHS.calendar, label: "Calendar", icon: "▦" },
  { to: PATHS.forecast, label: "Forecast", icon: "↗" },
  { to: PATHS.bookings, label: "Bookings", icon: "☰" },
  { to: PATHS.tourReport, label: "Daily tour report", icon: "⎙" },
  { to: PATHS.salesReport, label: "Daily sales report", icon: "₱" },
] as const;

const TIME = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
});

export interface LayoutProps {
  email: string;
  onSignOut: () => void;
}

/* Sidebar, top bar and the current page. Hidden when printing, so only the page prints. */
export function Layout({ email, onSignOut }: LayoutProps) {
  const { status, error, reload, isRefreshing, lastLoadedAt, today } = useBookingData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const [menuPath, setMenuPath] = useState(location.pathname);
  /* Closes the phone menu after navigating. */
  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname);
    setIsMenuOpen(false);
  }

  const salesUnlocked = useSalesUnlocked();

  const navigation = (
    <nav aria-label="Booking system" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === PATHS.dashboard}
          className={({ isActive }) =>
            cx(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-gold/15 font-semibold text-gold-light"
                : "text-parchment hover:bg-white/5 hover:text-cream",
            )
          }
        >
          <span aria-hidden className="w-4 text-center text-gold">
            {item.icon}
          </span>
          {item.label}
          {item.to === PATHS.salesReport && (
            <LockIcon
              locked={!salesUnlocked}
              label={salesUnlocked ? "Unlocked" : "Locked, manager PIN required"}
              className={cx(
                "ml-auto h-4 w-4 shrink-0 transition-colors duration-300",
                salesUnlocked ? "text-emerald-300" : "text-gold/80",
              )}
            />
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-svh bg-ink text-text lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] print:block print:bg-white">
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gold/15 bg-ink-2 p-4 transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:w-auto lg:translate-x-0 print:hidden",
          isMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Link to={PATHS.dashboard} className="mb-6 flex items-center gap-3 px-1">
          <img
            src={assetUrl("images/brand/official-logo.jpg")}
            alt=""
            className="size-10 rounded-full"
          />
          <span className="leading-tight">
            <span className="block font-serif text-base text-cream">AiLove Bookings</span>
            <span className="block text-[11px] tracking-wider text-muted uppercase">
              Forecast &amp; reports
            </span>
          </span>
        </Link>
        {navigation}
        <div className="mt-auto space-y-2 border-t border-gold/10 pt-4 text-xs text-muted">
          <p className="truncate" title={email}>
            Signed in as <span className="text-parchment">{email}</span>
          </p>
          <div className="flex flex-wrap gap-2 [&>*]:px-3 [&>*]:whitespace-nowrap">
            <a href={assetUrl("admin/")} className={SMALL_BUTTON}>
              Website admin
            </a>
            <button type="button" className={SMALL_BUTTON} onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </aside>
      {isMenuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-gold/15 bg-ink/95 px-4 py-3 sm:px-6 print:hidden">
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-gold/25 text-gold lg:hidden"
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
          >
            ☰
          </button>
          <p className="text-sm text-parchment">
            <span className="text-muted">Today</span>{" "}
            <strong className="font-semibold text-cream">{formatDate(today)}</strong>
          </p>
          <p className="ml-auto flex items-center gap-2 text-xs text-muted" aria-live="polite">
            <span
              aria-hidden
              className={cx(
                "size-2 rounded-full",
                error ? "bg-red-500" : isRefreshing ? "animate-pulse bg-gold" : "bg-emerald-500",
              )}
            />
            {error
              ? "Not up to date"
              : lastLoadedAt
                ? `Updated ${TIME.format(lastLoadedAt)}`
                : "Loading…"}
          </p>
          <button
            type="button"
            className={SMALL_BUTTON}
            onClick={() => void reload()}
            disabled={isRefreshing}
          >
            Refresh
          </button>
          <Link to={PATHS.newBooking} className={PRIMARY_BUTTON}>
            + Walk-in booking
          </Link>
        </header>

        <main className="p-4 sm:p-6 print:p-0">
          {status === "loading" && (
            <div role="status" className="grid min-h-[50vh] place-items-center">
              <span className="size-10 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
              <span className="sr-only">Loading bookings…</span>
            </div>
          )}
          {status === "error" && (
            <div className="grid min-h-[50vh] place-items-center">
              <ErrorState
                title="Couldn't load the bookings"
                message={error?.message ?? "Please try again."}
                onRetry={() => void reload()}
              />
            </div>
          )}
          {status === "ready" && (
            <>
              {error && (
                <p role="alert" className={`mb-4 print:hidden ${NOTICE_ERROR}`}>
                  Showing the last loaded data. {error.message}
                </p>
              )}
              <Outlet />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
