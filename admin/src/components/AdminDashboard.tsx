import { type KeyboardEvent, useState } from "react";
import { useAdminTab } from "@admin/hooks/useAdminTab";
import { ADMIN_TABS, type AdminTab } from "@admin/lib/adminRoutes";
import type { AdminUser } from "@admin/domain/AdminRepositories";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { useAdminServices } from "@admin/AdminServicesContext";
import { usePresenceHeartbeat } from "@shared/hooks/usePresenceHeartbeat";
import { SMALL_BUTTON } from "./adminStyles";
import { DestinationsPanel } from "./DestinationsPanel";
import { OffersPanel } from "./OffersPanel";
import { PrivateRatesPanel } from "./PrivateRatesPanel";
import { ReviewScreenshotsPanel } from "./ReviewScreenshotsPanel";
import { TourPackagesPanel } from "./TourPackagesPanel";

const TABS: Record<AdminTab, { label: string; hint: string }> = {
  "tour-packages": { label: "Tour packages", hint: "Joiner tours: prices, stops, photos" },
  "private-tours": { label: "Private tour prices", hint: "Group prices by group size" },
  offers: { label: "Offers", hint: "Vans, ferry tickets, extra services" },
  destinations: { label: "Destinations", hint: "Coron's most beautiful places" },
  "review-screenshots": { label: "Review screenshots", hint: "Shown on the home page review ring" },
};

const TAB_IDS = ADMIN_TABS;

export interface AdminDashboardProps {
  admin: AdminUser;
}

/* Main dashboard shown after sign-in: a header and one tab per editable section. */
export function AdminDashboard({ admin }: AdminDashboardProps) {
  const { auth, presence } = useAdminServices();
  const [activeTab, setActiveTab] = useAdminTab();
  usePresenceHeartbeat(presence, "admin", TABS[activeTab].label);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = TAB_IDS[(TAB_IDS.indexOf(activeTab) + step + TAB_IDS.length) % TAB_IDS.length];
    if (next) {
      setActiveTab(next);
      document.getElementById(`tab-${next}`)?.focus();
    }
  };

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
    <div className="min-h-svh bg-ink bg-[radial-gradient(circle_at_top,rgb(212_175_55/0.08),transparent_50%)]">
      <header className="sticky top-0 z-30 border-b border-gold/15 bg-ink/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={assetUrl("images/brand/official-logo.jpg")}
              alt=""
              className="size-10 rounded-full"
            />
            <div>
              <p className="font-serif text-lg leading-tight text-white">Web Admin dashboard</p>
              <p className="text-xs text-muted">{admin.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={assetUrl("")}
              target="_blank"
              rel="noopener noreferrer"
              className={SMALL_BUTTON}
            >
              View website ↗
            </a>
            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => {
                setIsSigningOut(true);
                auth.signOut().catch(() => setIsSigningOut(false));
              }}
              className={SMALL_BUTTON}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <div
          role="tablist"
          aria-label="What to edit"
          onKeyDown={onTabKeyDown}
          className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5"
        >
          {TAB_IDS.map((id) => {
            const isActive = id === activeTab;
            return (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="admin-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(id)}
                className={cx(
                  "rounded-2xl border px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                  isActive
                    ? "border-gold/60 bg-gold/10"
                    : "border-white/10 bg-white/3 hover:border-gold/40",
                )}
              >
                <span className={cx("block font-semibold", isActive ? "text-gold" : "text-white")}>
                  {TABS[id].label}
                </span>
                <span className="mt-0.5 block text-xs text-muted">{TABS[id].hint}</span>
              </button>
            );
          })}
        </div>

        <section
          id="admin-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="mt-6"
        >
          {renderPanel()}
        </section>
      </main>
    </div>
  );
}
