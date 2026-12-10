import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { BackToTopButton } from "./BackToTopButton";
import { OceanBackdrop } from "./OceanBackdrop";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/* Layout for every page: background, header, content, footer. */
export function SiteLayout() {
  const { pathname } = useLocation();

  return (
    <>
      <OceanBackdrop />
      <SiteHeader />
      {/* key replays the fade in on every page change */}
      {/* overflow-x-clip hides slide in animations still waiting off screen, so phones don't scroll sideways */}
      <main key={pathname} className="relative z-10 animate-page-in overflow-x-clip">
        <Outlet />
      </main>
      <SiteFooter />
      <BackToTopButton />
      <ScrollRestoration />
    </>
  );
}
