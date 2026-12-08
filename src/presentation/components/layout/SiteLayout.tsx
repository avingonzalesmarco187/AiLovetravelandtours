import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { BackToTopButton } from "./BackToTopButton";
import { OceanBackdrop } from "./OceanBackdrop";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Frame shared by every page: background, header, page content, footer. */
export function SiteLayout() {
  const { pathname } = useLocation();

  return (
    <>
      <OceanBackdrop />
      <SiteHeader />
      {/* `key` replays the fade-in each time the page changes */}
      {/* `overflow-x-clip` hides slide-in reveals still waiting off to the side (no sideways scroll on phones) */}
      <main key={pathname} className="relative z-10 animate-page-in overflow-x-clip">
        <Outlet />
      </main>
      <SiteFooter />
      <BackToTopButton />
      <ScrollRestoration />
    </>
  );
}
