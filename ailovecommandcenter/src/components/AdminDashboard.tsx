import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAdminTab } from "@admin/hooks/useAdminTab";
import { ADMIN_TABS, type AdminTab } from "@admin/lib/adminRoutes";
import type { AdminUser } from "@admin/domain/AdminRepositories";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { useAdminServices } from "@admin/AdminServicesContext";
import { usePresenceHeartbeat } from "@shared/hooks/usePresenceHeartbeat";
import { CcIcon, type CcIconName } from "./command-center/CcIcon";
import { CommandCenterContext } from "./command-center/CommandCenterContext";
import { DestinationsPanel } from "./DestinationsPanel";
import { OffersPanel } from "./OffersPanel";
import { PrivateRatesPanel } from "./PrivateRatesPanel";
import { ReviewScreenshotsPanel } from "./ReviewScreenshotsPanel";
import { TourPackagesPanel } from "./TourPackagesPanel";

const TABS: Record<AdminTab, { label: string; hint: string; icon: CcIconName; search: string }> = {
  "tour-packages": {
    label: "Tour packages",
    hint: "Joiner tours: prices, stops, photos",
    icon: "box",
    search: "Search packages, stops, prices…",
  },
  "private-tours": {
    label: "Private tour prices",
    hint: "Group prices by group size",
    icon: "users",
    search: "Search private tours…",
  },
  offers: {
    label: "Offers",
    hint: "Vans, ferry tickets, extra services",
    icon: "tag",
    search: "Search offers…",
  },
  destinations: {
    label: "Destinations",
    hint: "Coron's most beautiful places",
    icon: "pin",
    search: "Search destinations…",
  },
  "review-screenshots": {
    label: "Review screenshots",
    hint: "Shown on the home page review ring",
    icon: "image",
    search: "Search screenshots…",
  },
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

function initialsOf(admin: AdminUser): string {
  const source = admin.name ?? admin.email.split("@")[0] ?? "";
  const words = source.split(/[\s._-]+/).filter(Boolean);
  const letters = words.length > 1 ? `${words[0]?.[0]}${words[1]?.[0]}` : source.slice(0, 2);
  return letters.toUpperCase() || "A";
}

/* Number of items in every section, for the sidebar badges. Loaded once, then kept up to date. */
function useSectionCounts() {
  const services = useAdminServices();
  const [counts, setCounts] = useState<Partial<Record<AdminTab, number>>>({});

  useEffect(() => {
    let isCurrent = true;
    const sources: [AdminTab, { getAll(): Promise<readonly unknown[]> }][] = [
      ["tour-packages", services.tourPackages],
      ["private-tours", services.privateTourRates],
      ["offers", services.offers],
      ["destinations", services.destinations],
      ["review-screenshots", services.reviewScreenshots],
    ];
    for (const [tab, source] of sources) {
      source
        .getAll()
        .then((items) => isCurrent && setCounts((now) => ({ ...now, [tab]: items.length })))
        .catch(() => undefined);
    }
    return () => {
      isCurrent = false;
    };
  }, [services]);

  const reportCount = useCallback(
    (tab: AdminTab, count: number) =>
      setCounts((now) => (now[tab] === count ? now : { ...now, [tab]: count })),
    [],
  );
  return { counts, reportCount };
}

export interface AdminDashboardProps {
  admin: AdminUser;
}

/* The AiLove Command Center: sidebar, top bar and the page for the chosen section. */
export function AdminDashboard({ admin }: AdminDashboardProps) {
  const { auth, presence } = useAdminServices();
  const [activeTab, setActiveTab] = useAdminTab();
  usePresenceHeartbeat(presence, "admin", TABS[activeTab].label);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { counts, reportCount } = useSectionCounts();
  const searchRef = useRef<HTMLInputElement>(null);
  const initials = initialsOf(admin);
  const displayName = admin.name ?? admin.email;

  const openTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setQuery("");
    setIsAccountOpen(false);
  };

  const signOut = () => {
    setIsSigningOut(true);
    auth.signOut().catch(() => setIsSigningOut(false));
  };

  /* Ctrl K (or ⌘K) jumps to the search field. */
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const vertical = event.currentTarget.getAttribute("aria-orientation") === "vertical";
    const back = vertical ? "ArrowUp" : "ArrowLeft";
    const forward = vertical ? "ArrowDown" : "ArrowRight";
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next =
      ADMIN_TABS[(ADMIN_TABS.indexOf(activeTab) + step + ADMIN_TABS.length) % ADMIN_TABS.length];
    if (next) {
      openTab(next);
      event.currentTarget.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
    }
  };

  const context = useMemo(() => ({ query, setQuery, reportCount }), [query, reportCount]);

  const renderPanel = () => {
    switch (activeTab) {
      case "tour-packages":
        return <TourPackagesPanel />;
      case "private-tours":
        return <PrivateRatesPanel />;
      case "offers":
        return <OffersPanel />;
      case "destinations":
        return <DestinationsPanel />;
      case "review-screenshots":
        return <ReviewScreenshotsPanel />;
    }
  };

  return (
    <CommandCenterContext value={context}>
      <div className="min-h-svh bg-ink text-cream lg:grid lg:grid-cols-[15.5rem_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-svh flex-col border-r border-gold/15 bg-[#0e0d0a] px-3 py-5 lg:flex">
          <div className="mb-8 flex items-center gap-3 px-2">
            <img
              src={assetUrl("images/brand/official-logo.jpg")}
              alt=""
              className="size-9 flex-none rounded-lg object-cover"
            />
            <span>
              <span className="block font-serif text-xl leading-none font-semibold text-gold-light">
                AiLove
              </span>
              <span className="mt-1 block text-[0.55rem] font-semibold tracking-[0.2em] text-gold">
                COMMAND CENTER
              </span>
            </span>
          </div>

          <p className="mb-2 px-2 text-[0.6rem] font-semibold tracking-[0.2em] text-muted uppercase">
            Website content
          </p>
          <nav
            role="tablist"
            aria-label="Website content"
            aria-orientation="vertical"
            onKeyDown={onTabKeyDown}
            className="flex flex-col gap-1"
          >
            {ADMIN_TABS.map((id) => {
              const isActive = id === activeTab;
              const count = counts[id];
              return (
                <button
                  key={id}
                  data-tab={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="admin-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => openTab(id)}
                  className={cx(
                    "flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                    FOCUS_RING,
                    isActive
                      ? "bg-linear-135 from-gold-soft to-gold text-ink"
                      : "text-cream hover:bg-white/4",
                  )}
                >
                  <CcIcon
                    name={TABS[id].icon}
                    className={cx("mt-0.5", isActive ? "text-ink" : "text-gold")}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{TABS[id].label}</span>
                    <span
                      className={cx(
                        "mt-0.5 block text-[0.68rem] leading-snug",
                        isActive ? "text-ink/75" : "text-muted",
                      )}
                    >
                      {TABS[id].hint}
                    </span>
                  </span>
                  {count !== undefined && count > 0 && (
                    <span
                      className={cx(
                        "grid h-6 min-w-6 flex-none place-items-center rounded-md px-1.5 text-[0.65rem] font-semibold",
                        isActive ? "bg-ink text-gold-light" : "bg-[#1d1a14] text-parchment",
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-4">
            <a
              href={assetUrl("")}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                "flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gold/50 text-sm font-semibold text-gold-light transition-colors hover:bg-gold/10",
                FOCUS_RING,
              )}
            >
              View website
            </a>
            <div className="rounded-2xl border border-gold/25 bg-[#14120e] p-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 flex-none place-items-center rounded-full bg-gold text-xs font-bold text-ink">
                  {initials}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-cream">
                    {displayName}
                  </span>
                  <span className="block text-[0.7rem] text-muted">Administrator</span>
                </span>
              </div>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={signOut}
                className={cx(
                  "mt-3 rounded text-xs font-semibold text-gold hover:text-gold-light disabled:opacity-50",
                  FOCUS_RING,
                )}
              >
                {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          {/* Desktop top bar */}
          <header className="sticky top-0 z-30 hidden items-center gap-6 border-b border-gold/10 bg-ink/95 px-8 py-4 backdrop-blur lg:flex">
            <p className="flex-none text-sm text-muted">
              Command Center <span className="mx-1">/</span>{" "}
              <span className="font-semibold text-cream">{TABS[activeTab].label}</span>
            </p>
            <label className="relative ml-auto w-full max-w-md">
              <span className="sr-only">{TABS[activeTab].search}</span>
              <CcIcon
                name="search"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={TABS[activeTab].search}
                className="min-h-10 w-full rounded-xl border border-gold/30 bg-[#110f0c] pr-16 pl-11 text-sm text-cream placeholder:text-muted focus:border-gold focus:outline-none"
              />
              <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md bg-[#1d1a14] px-2 py-0.5 font-sans text-[0.65rem] text-muted">
                Ctrl K
              </kbd>
            </label>
            <span className="flex flex-none items-center gap-2 rounded-full bg-[#173d27] px-5 py-2 text-xs font-semibold text-[#a7f3c0]">
              <span aria-hidden className="size-2 rounded-full bg-[#4ade80]" />
              Changes go live instantly
            </span>
          </header>

          {/* Phone and tablet header */}
          <header className="sticky top-0 z-30 border-b border-gold/15 bg-ink/95 backdrop-blur lg:hidden">
            <div className="flex items-center gap-3 px-4 py-3">
              <img
                src={assetUrl("images/brand/official-logo.jpg")}
                alt=""
                className="size-9 flex-none rounded-lg object-cover"
              />
              <span>
                <span className="block font-serif text-xl leading-none font-semibold text-gold-light">
                  AiLove
                </span>
                <span className="mt-1 block text-[0.55rem] font-semibold tracking-[0.2em] text-gold">
                  COMMAND CENTER
                </span>
              </span>
              <button
                type="button"
                onClick={() => setIsAccountOpen((open) => !open)}
                aria-expanded={isAccountOpen}
                aria-label="Account"
                className={cx(
                  "ml-auto grid size-10 place-items-center rounded-full bg-gold text-xs font-bold text-ink",
                  FOCUS_RING,
                )}
              >
                {initials}
              </button>
            </div>
            {isAccountOpen && (
              <div className="mx-4 mb-3 rounded-2xl border border-gold/25 bg-[#14120e] p-4">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                <p className="text-xs text-muted">Administrator</p>
                <div className="mt-3 flex gap-3">
                  <a
                    href={assetUrl("")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-gold"
                  >
                    View website
                  </a>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={signOut}
                    className="ml-auto text-sm font-semibold text-parchment"
                  >
                    {isSigningOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              </div>
            )}
            <nav
              role="tablist"
              aria-label="Website content"
              aria-orientation="horizontal"
              onKeyDown={onTabKeyDown}
              className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-3"
            >
              {ADMIN_TABS.map((id) => {
                const isActive = id === activeTab;
                return (
                  <button
                    key={id}
                    data-tab={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="admin-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => openTab(id)}
                    className={cx(
                      "h-9 flex-none rounded-full px-4 text-xs font-semibold whitespace-nowrap",
                      FOCUS_RING,
                      isActive ? "bg-gold text-ink" : "bg-[#1d1a14] text-parchment",
                    )}
                  >
                    {TABS[id].label}
                  </button>
                );
              })}
            </nav>
          </header>

          <main
            id="admin-panel"
            role="tabpanel"
            aria-label={TABS[activeTab].label}
            className="px-4 pt-5 pb-28 lg:px-8 lg:pt-8 lg:pb-12"
          >
            {renderPanel()}
          </main>
        </div>
      </div>
    </CommandCenterContext>
  );
}
