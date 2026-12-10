import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { NAV_ITEMS } from "@website/data/content/navigation";
import { cx } from "@shared/lib/classnames";
import { Container } from "@shared/components/ui/Container";
import { useScrolledPast } from "@website/hooks/useScrolledPast";
import { BrandLogo } from "./BrandLogo";

function _navLinkClasses({ isActive }: { isActive: boolean }) {
  return cx(
    "block rounded-full px-4 py-2 text-sm transition-all duration-300 ease-luxe",
    isActive
      ? "bg-linear-135 from-gold to-gold-soft text-ink shadow-[0_0_20px_rgb(212_175_55/0.25)]"
      : "text-white hover:bg-linear-135 hover:from-gold hover:to-gold-soft hover:text-ink",
  );
}

export function SiteHeader() {
  const { pathname } = useLocation();
  /* Remember which page the mobile menu opened on, so going to another page closes it. */
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const isMenuOpen = menuOpenedOn === pathname;
  const isScrolled = useScrolledPast(8);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 border-b border-gold/18 backdrop-blur-xl transition-[background-color,box-shadow] duration-300",
        isScrolled ? "bg-black/88 shadow-[0_8px_32px_rgb(0_0_0/0.4)]" : "bg-black/72",
      )}
    >
      <Container className="flex min-h-20 items-center justify-between gap-4 py-2">
        <BrandLogo />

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
              Dropdown panel on mobile, a normal row on desktop. invisible also takes the hidden
              links out of the Tab order on phones.
            */
            "absolute inset-x-4 top-full grid transition-[grid-template-rows,opacity,visibility] duration-400 ease-luxe sm:inset-x-6 lg:visible lg:static lg:block lg:opacity-100",
            isMenuOpen
              ? "visible grid-rows-[1fr] opacity-100"
              : "invisible grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden lg:overflow-visible">
            <ul className="mt-2 flex flex-col gap-2 rounded-2xl border border-gold/18 bg-black/96 p-4 lg:mt-0 lg:flex-row lg:items-center lg:gap-2 lg:border-0 lg:bg-transparent lg:p-0">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end className={_navLinkClasses}>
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
