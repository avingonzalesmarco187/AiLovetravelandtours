import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { BackToTopButton } from "./BackToTopButton";
import { OceanBackdrop } from "./OceanBackdrop";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/* Shared layout for every page: background, header, content and footer. */
export function SiteLayout() {
  const { pathname } = useLocation();

  return (
    <>
      <OceanBackdrop />
      <SiteHeader />
      {/* key replays the fade-in animation on every page change */}
      {/* overflow-x-clip hides slide-in animations that are still off screen, which prevents horizontal scrolling on phones */}
      <main key={pathname} className="relative z-10 animate-page-in overflow-x-clip">
        <Outlet />
      </main>
      <SiteFooter />
      <BackToTopButton />
      <ScrollRestoration />
    </>
  );
}
