import { type FormEvent, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { LockIcon } from "@forecast/components/LockAnimations";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { PATHS } from "@forecast/lib/paths";
import { setManagementUnlocked, useManagementUnlocked } from "@forecast/lib/managementLock";
import { useOpenAlertCount } from "@forecast/management/activity/alertsState";
import { useServices } from "@forecast/services";
import { usePresenceHeartbeat } from "@shared/hooks/usePresenceHeartbeat";
import { ErrorState } from "@shared/components/states/ErrorState";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { NOTICE_ERROR } from "./styles";

const NAV = [
  { to: PATHS.calendar, label: "Calendar" },
  { to: PATHS.van, label: "Van transfers" },
  { to: PATHS.forecast, label: "Forecast" },
  { to: PATHS.bookings, label: "Bookings" },
  { to: PATHS.tourReport, label: "Daily tour report" },
] as const;

/* Pages in the PIN-protected Management only area. */
const MANAGEMENT_NAV = [
  { to: PATHS.dashboard, label: "Dashboard" },
  { to: PATHS.salesReport, label: "Daily sales report" },
  { to: PATHS.activity, label: "Activity" },
  { to: PATHS.accounts, label: "Staff accounts", short: "Accounts" },
] as const;

/* The page a path belongs to: shown in the breadcrumb and to managers on the Activity page. */
function _currentPage(pathname: string): { section: string; label: string } {
  const managementMatch = MANAGEMENT_NAV.filter(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  ).sort((a, b) => b.to.length - a.to.length)[0];
  if (managementMatch) return { section: "Management only", label: managementMatch.label };
  if (pathname === PATHS.newBooking) return { section: "Bookings", label: "New booking" };
  const reference = /^\/bookings\/([^/]+)/.exec(pathname)?.[1];
  if (reference) return { section: "Bookings", label: decodeURIComponent(reference) };
  const match = NAV.filter(
    (item) => pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`)),
  ).sort((a, b) => b.to.length - a.to.length)[0];
  return { section: "Operations", label: match?.label ?? "Calendar" };
}

/* Mon, 21 Dec 2026 */
const HEADER_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function _initials(email: string): string {
  const name = email.split("@")[0] ?? "";
  const parts = name.split(/[._\-\s]+/).filter(Boolean);
  const letters =
    parts.length > 1 ? `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}` : name.slice(0, 2);
  return letters.toUpperCase() || "A";
}

const navLinkState = ({ isActive }: { isActive: boolean }) =>
  cx(
    "relative flex items-center gap-3 rounded-lg px-3 py-2 text-[0.95rem] transition-colors",
    isActive
      ? "bg-[#1d1a14] font-semibold text-gold before:absolute before:inset-y-1 before:-left-3 before:w-0.5 before:rounded-full before:bg-gold"
      : "text-parchment hover:bg-white/4 hover:text-cream",
  );

function NavDot() {
  return (
    <span
      aria-hidden
      className="size-1.5 flex-none rounded-full bg-current opacity-50 [[aria-current=page]_&]:opacity-100"
    />
  );
}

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
  const { status, error, reload, isRefreshing, today } = useBookingData();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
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
  const page = _currentPage(location.pathname);
  const isManagementPage = page.section === "Management only";
  usePresenceHeartbeat(presence, "booking", page.label);

  /* The top search opens the bookings list filtered by what was typed. */
  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = search.trim();
    void navigate(query ? `${PATHS.bookings}?q=${encodeURIComponent(query)}` : PATHS.bookings);
  };

  const navigation = (
    <nav aria-label="AiLove System" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === PATHS.calendar}
          className={navLinkState}
        >
          <NavDot />
          {item.label}
        </NavLink>
      ))}

      <div role="group" aria-labelledby="management-nav-title" className="mt-6">
        <NavLink
          to={PATHS.management}
          id="management-nav-title"
          className="flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-semibold text-cream transition-colors hover:text-gold"
        >
          <LockIcon
            locked={!managementUnlocked}
            label={managementUnlocked ? "Unlocked" : "Locked, manager PIN required"}
            className="size-4 shrink-0 text-gold"
          />
          Management only
        </NavLink>
        <span
          className={cx(
            "mt-2 ml-6 inline-block rounded-full px-3 py-1 text-[0.65rem] font-medium",
            managementUnlocked ? "bg-[#2a2412] text-gold-light" : "bg-[#26231d] text-muted",
          )}
        >
          {managementUnlocked ? "Unlocked" : "Locked"}
        </span>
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
            <div className="mt-2 flex flex-col gap-1 pl-2 [&>a]:whitespace-nowrap">
              {MANAGEMENT_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === PATHS.dashboard}
                  className={navLinkState}
                >
                  {"short" in item ? item.short : item.label}
                  {item.to === PATHS.activity && openAlerts > 0 && (
                    <span
                      className="ml-auto grid size-4.5 place-items-center rounded-full bg-[#e5484d] text-[0.6rem] font-bold text-white"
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
        isSidebarOpen ? "lg:grid-cols-[12.5rem_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)]",
      )}
    >
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gold/20 bg-[#0f0e0b] px-4 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:w-auto lg:translate-x-0 print:hidden",
          isMenuOpen ? "translate-x-0" : "-translate-x-full",
          !isSidebarOpen && "lg:hidden",
        )}
        id="forecast-sidebar"
      >
        <div className="relative mb-5 flex items-center gap-2.5">
          <Link to={PATHS.home} className="flex min-w-0 items-center gap-2.5">
            <img
              src={assetUrl("images/brand/official-logo.jpg")}
              alt=""
              className="size-9 flex-none rounded-full object-cover"
            />
            <span className="font-serif text-[1.05rem] whitespace-nowrap text-cream">
              AiLove <em className="text-gold">System</em>
            </span>
          </Link>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close sidebar"
            title="Close sidebar"
            className="absolute top-1/2 -right-7 grid size-6 -translate-y-1/2 place-items-center rounded-full border border-gold/25 bg-[#0f0e0b] text-muted transition-colors hover:text-gold max-lg:right-0"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        </div>
        <Link
          to={PATHS.newBooking}
          className="mb-6 flex h-10 items-center justify-center rounded-full bg-linear-135 from-gold-soft to-gold text-sm font-semibold text-ink shadow-[0_8px_24px_rgb(212_175_55/0.2)] transition-transform active:scale-[0.97]"
        >
          + New booking
        </Link>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">{navigation}</div>
        <div className="mt-4 space-y-2 border-t border-gold/15 pt-4">
          <p className="truncate text-xs text-muted" title={email}>
            {email}
          </p>
          {/* Links to the other sites. Shown only while the Management only area is unlocked. */}
          {managementUnlocked && (
            <div className="flex flex-col gap-1 text-xs">
              <a href={assetUrl("ailovecommandcenter/")} className="text-parchment hover:text-gold">
                AiLove Command Center ↗
              </a>
              <a
                href={assetUrl("")}
                target="_blank"
                rel="noreferrer"
                className="text-parchment hover:text-gold"
              >
                Official website ↗
              </a>
            </div>
          )}
          <button
            type="button"
            className="text-sm font-semibold text-gold hover:text-gold-light"
            onClick={onSignOut}
          >
            Sign out
          </button>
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
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-gold/15 bg-ink/95 px-4 py-4 backdrop-blur sm:px-7 print:hidden">
          <button
            type="button"
            className={cx(
              "grid size-9 flex-none place-items-center rounded-lg border border-gold/25 text-gold transition-colors hover:bg-gold/10",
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
          <p className="min-w-0 truncate text-sm text-muted">
            {page.section} <span aria-hidden>/</span>{" "}
            <span className="text-cream">{page.label}</span>
          </p>
          <form role="search" onSubmit={onSearch} className="ml-auto hidden md:block">
            <label htmlFor="top-search" className="sr-only">
              Search bookings
            </label>
            <input
              id="top-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search bookings, guests, references"
              className="h-10 w-[20rem] rounded-full border border-gold/30 bg-[#0f0e0b] px-5 text-sm text-cream placeholder:text-muted/70 focus:border-gold focus:outline-none xl:w-[22rem]"
            />
          </form>
          <button
            type="button"
            onClick={() => void reload()}
            disabled={isRefreshing}
            aria-label={error ? "Not up to date. Refresh" : "Refresh bookings"}
            title={error ? "Not up to date. Refresh" : "Refresh bookings"}
            className="grid size-9 flex-none place-items-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-gold disabled:opacity-60 max-md:ml-auto"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={cx("size-4", isRefreshing && "animate-spin", error && "text-red-400")}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 11a8 8 0 10-2.3 5.7M20 5v6h-6" />
            </svg>
          </button>
          {isManagementPage ? (
            <button
              type="button"
              onClick={() => setManagementUnlocked(false)}
              className="h-10 flex-none rounded-full border border-gold/60 px-10 text-sm font-semibold text-gold transition-colors hover:bg-gold/10"
            >
              Lock
            </button>
          ) : (
            <>
              <p className="hidden flex-none text-sm text-cream sm:block">
                {HEADER_DATE.format(new Date(`${today}T00:00:00Z`))}
              </p>
              <span
                title={email}
                className="grid size-9 flex-none place-items-center rounded-full bg-gold text-xs font-bold text-ink"
              >
                {_initials(email)}
              </span>
            </>
          )}
        </header>

        <main className="px-4 py-6 sm:px-7 print:p-0">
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
