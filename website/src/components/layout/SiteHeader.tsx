import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { NAV_ITEMS } from "@website/data/content/navigation";
import { cx } from "@shared/lib/classnames";
import { Container } from "@shared/components/ui/Container";
import { useScrolledPast } from "@website/hooks/useScrolledPast";
import { SlidingBubble } from "@website/components/animations/SlidingBubble";
import { useSlidingBubble } from "@website/components/animations/useSlidingBubble";
import { ThemeToggle } from "@website/theme/ThemeToggle";
import { BrandLogo } from "./BrandLogo";

/*
  Classes for a menu link. On phones each link has its own gold background. On desktop one gold
  bubble slides under the links, so the link only changes its text colour.
*/
function navLinkClasses(isUnderBubble: boolean) {
  return ({ isActive }: { isActive: boolean }) =>
    cx(
      "relative block rounded-full px-4 py-2 text-sm transition-colors duration-300",
      isActive
        ? `max-lg:bg-linear-135 max-lg:from-gold max-lg:to-gold-soft max-lg:text-ink`
        : "text-white max-lg:hover:bg-linear-135 max-lg:hover:from-gold max-lg:hover:to-gold-soft max-lg:hover:text-ink",
      isUnderBubble ? "lg:text-ink" : "lg:text-white lg:hover:text-gold",
    );
}

export function SiteHeader() {
  const { pathname } = useLocation();
  /*
    Stores the page on which the mobile menu was opened, so navigating to another page closes it.
  */
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const isMenuOpen = menuOpenedOn === pathname;
  const isScrolled = useScrolledPast(8);

  /* On desktop a gold bubble slides to the clicked link when the page changes. */
  const activeTo = NAV_ITEMS.find((item) => item.to === pathname)?.to ?? null;
  const { listRef, place, canSlide } = useSlidingBubble(activeTo);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 border-b border-gold/18 transition-[background-color,box-shadow] duration-300",
        isScrolled ? "bg-black/95 shadow-[0_8px_32px_rgb(0_0_0/0.4)]" : "bg-black/85",
      )}
    >
      <Container className="flex min-h-20 items-center justify-between gap-4 py-2">
        <BrandLogo />

        {/* On phones the theme button sits next to the menu button; on desktop, after the links. */}
        <ThemeToggle className="ml-auto lg:order-last lg:ml-0" />

        <button
          type="button"
          onClick={() => setMenuOpenedOn(isMenuOpen ? null : pathname)}
          aria-expanded={isMenuOpen}
          aria-controls="main-navigation"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="grid size-12 place-items-center rounded-xl border border-gold/35 text-gold lg:hidden"
        >
          <span aria-hidden className="relative block h-4 w-6">
            <span
              className={cx(
                "absolute left-0 h-0.5 w-6 rounded-full bg-current transition-all duration-300",
                isMenuOpen ? "top-2 rotate-45" : "top-0",
              )}
            />
            <span
              className={cx(
                "absolute top-2 left-0 h-0.5 w-6 rounded-full bg-current transition-opacity duration-300",
                isMenuOpen && "opacity-0",
              )}
            />
            <span
              className={cx(
                "absolute left-0 h-0.5 w-6 rounded-full bg-current transition-all duration-300",
                isMenuOpen ? "top-2 -rotate-45" : "top-4",
              )}
            />
          </span>
        </button>

        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={cx(
            /*
              Dropdown panel on mobile and a regular row on desktop. invisible also removes the
              hidden links from the tab order on phones.
            */
            "absolute inset-x-4 top-full grid transition-[grid-template-rows,opacity,visibility] duration-400 ease-luxe sm:inset-x-6 lg:visible lg:static lg:block lg:opacity-100",
            isMenuOpen
              ? "visible grid-rows-[1fr] opacity-100"
              : "invisible grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden lg:overflow-visible">
            <ul
              ref={listRef}
              className="relative mt-2 flex flex-col gap-2 rounded-2xl border border-gold/18 bg-black/96 p-4 lg:mt-0 lg:flex-row lg:items-center lg:gap-2 lg:border-0 lg:bg-transparent lg:p-0"
            >
              <SlidingBubble
                place={place}
                canSlide={canSlide}
                className="hidden bg-linear-135 from-gold to-gold-soft shadow-[0_0_20px_rgb(212_175_55/0.25)] lg:block"
              />
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    data-bubble-key={item.to}
                    to={item.to}
                    end
                    className={navLinkClasses(item.to === activeTo)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </Container>
    </header>
  );
}
