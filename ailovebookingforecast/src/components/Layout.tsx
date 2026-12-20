import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { LockIcon } from "@forecast/components/LockAnimations";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { formatDate } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
import { useManagementUnlocked } from "@forecast/lib/managementLock";
import { useOpenAlertCount } from "@forecast/management/activity/alertsState";
import { useServices } from "@forecast/services";
import { usePresenceHeartbeat } from "@shared/hooks/usePresenceHeartbeat";
import { ErrorState } from "@shared/components/states/ErrorState";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { NOTICE_ERROR, PRIMARY_BUTTON, SMALL_BUTTON } from "./styles";

const NAV = [
  { to: PATHS.calendar, label: "Calendar", icon: "▦" },
  { to: PATHS.van, label: "Van transfers", icon: "⇄" },
  { to: PATHS.forecast, label: "Forecast", icon: "↗" },
  { to: PATHS.bookings, label: "Bookings", icon: "☰" },
  { to: PATHS.tourReport, label: "Daily tour report", icon: "⎙" },
] as const;

/* Pages in the PIN-protected Management only area. */
const MANAGEMENT_NAV = [
  { to: PATHS.dashboard, label: "Dashboard", icon: "◧" },
  { to: PATHS.salesReport, label: "Daily sales report", icon: "₱" },
  { to: PATHS.activity, label: "Activity", icon: "◉" },
  { to: PATHS.accounts, label: "Accounts", icon: "👤" },
] as const;

/* Page names shown to managers on the Activity page, as in online on Calendar. */
function _pageName(pathname: string): string {
  const all = [...NAV, ...MANAGEMENT_NAV];
  const match = all
    .filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0];
  if (match) return match.label;
  if (pathname.startsWith(PATHS.bookings)) return "Bookings";
  return "AiLove System";
}

const NAV_LINK = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors";
const navLinkState = ({ isActive }: { isActive: boolean }) =>
  cx(
    NAV_LINK,
    isActive
      ? "bg-gold/15 font-semibold text-gold-light"
      : "text-parchment hover:bg-white/5 hover:text-cream",
  );

const TIME = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
});

/* Remembers whether the sidebar is collapsed on large screens. */
const SIDEBAR_KEY = "ailove-forecast-sidebar-closed";
const LARGE_SCREEN = "(min-width: 1024px)";

function _readSidebarOpen(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) !== "1";
  } catch {
    return true;
  }
}

export interface LayoutProps {
  email: string;
  onSignOut: () => void;
}

/* Sidebar, top bar and the current page. The surrounding layout is hidden when printing. */
export function Layout({ email, onSignOut }: LayoutProps) {
  const { status, error, reload, isRefreshing, lastLoadedAt, today } = useBookingData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  /* On large screens the sidebar sits beside the page and can be collapsed. */
  const [isSidebarOpen, setIsSidebarOpen] = useState(_readSidebarOpen);
  const setSidebar = (open: boolean) => {
    setIsSidebarOpen(open);
    try {
      localStorage.setItem(SIDEBAR_KEY, open ? "0" : "1");
    } catch {
      /*
        Private browsing can block storage. In that case the setting lasts until the page reloads.
      */
    }
  };
  const isLargeScreen = () => window.matchMedia(LARGE_SCREEN).matches;
  /* On phones and tablets the sidebar slides in over the page. */
  const toggleSidebar = () => {
    if (isLargeScreen()) setSidebar(!isSidebarOpen);
    else setIsMenuOpen(!isMenuOpen);
  };
  const closeSidebar = () => {
    if (isLargeScreen()) setSidebar(false);
    else setIsMenuOpen(false);
  };
  const location = useLocation();
  const [menuPath, setMenuPath] = useState(location.pathname);
  /* Closes the mobile menu after navigating. */
  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname);
    setIsMenuOpen(false);
  }

  const managementUnlocked = useManagementUnlocked();
  const openAlerts = useOpenAlertCount();
  const { presence } = useServices();
  usePresenceHeartbeat(presence, "booking", _pageName(location.pathname));

  const navigation = (
    <nav aria-label="AiLove System" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === PATHS.calendar}
          className={navLinkState}
        >
          <span aria-hidden className="w-4 text-center text-gold">
            {item.icon}
          </span>
          {item.label}
        </NavLink>
      ))}

      <div
        role="group"
        aria-labelledby="management-nav-title"
        className="mt-4 border-t border-gold/15 pt-4"
      >
        <NavLink
          to={PATHS.management}
          id="management-nav-title"
          className={({ isActive }) =>
            cx(
              "flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors",
              isActive ? "text-gold-light" : "text-muted hover:text-cream",
            )
          }
        >
          Management only
          <LockIcon
            locked={!managementUnlocked}
            label={managementUnlocked ? "Unlocked" : "Locked, manager PIN required"}
            className={cx(
              "ml-auto h-4 w-4 shrink-0 transition-colors duration-300",
              managementUnlocked ? "text-emerald-300" : "text-gold/80",
            )}
          />
        </NavLink>
        {/* The management links stay hidden until the PIN is entered. They slide open on unlock and close again when the area locks. */}
        <div
          className={cx(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
            managementUnlocked ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
          inert={!managementUnlocked}
          aria-hidden={!managementUnlocked}
        >
          <div className="overflow-hidden">
            <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-gold/15 pl-2">
              {MANAGEMENT_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === PATHS.dashboard}
                  className={navLinkState}
                >
                  <span aria-hidden className="w-4 text-center text-gold">
                    {item.icon}
                  </span>
                  {item.label}
                  {item.to === PATHS.activity && openAlerts > 0 && (
                    <span
                      className="ml-auto rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white"
                      aria-label={`${openAlerts} security alert${openAlerts === 1 ? "" : "s"} to review`}
                    >
                      {openAlerts}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );

  return (
    <div
      className={cx(
        "min-h-svh bg-ink text-text lg:grid print:block print:bg-white",
        isSidebarOpen ? "lg:grid-cols-[15rem_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)]",
      )}
    >
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gold/15 bg-ink-2 p-4 transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:w-auto lg:translate-x-0 print:hidden",
          isMenuOpen ? "translate-x-0" : "-translate-x-full",
          !isSidebarOpen && "lg:hidden",
        )}
        id="forecast-sidebar"
      >
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close sidebar"
          title="Close sidebar"
          className="absolute top-4 right-3 grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-gold"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4v16M16 10l-2 2 2 2" />
          </svg>
        </button>
        <Link to={PATHS.home} className="mb-6 flex items-center gap-3 px-1 pr-10">
          <img
            src={assetUrl("images/brand/official-logo.jpg")}
            alt=""
            className="size-10 rounded-full"
          />
          <span className="leading-tight">
            <span className="block font-serif text-base text-cream">AiLove System</span>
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
          {/* Links to the other sites. Shown only while the Management only area is unlocked. */}
          {managementUnlocked && (
            <div className="flex flex-col gap-1">
              <a href={assetUrl("webadmin/")} className={navLinkState({ isActive: false })}>
                <span aria-hidden className="w-4 text-center text-gold">
                  ⚙
                </span>
                Web Admin dashboard
              </a>
              <a
                href={assetUrl("")}
                target="_blank"
                rel="noreferrer"
                className={navLinkState({ isActive: false })}
              >
                <span aria-hidden className="w-4 text-center text-gold">
                  ↗
                </span>
                Official website
              </a>
            </div>
          )}
          <div className="flex flex-wrap gap-2 [&>*]:px-3 [&>*]:whitespace-nowrap">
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
            className={cx(
              "grid size-10 place-items-center rounded-lg border border-gold/25 text-gold transition-colors hover:bg-gold/10",
              isSidebarOpen && "lg:hidden",
            )}
            aria-label="Open sidebar"
            title="Open sidebar"
            aria-controls="forecast-sidebar"
            aria-expanded={isMenuOpen}
            onClick={toggleSidebar}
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
