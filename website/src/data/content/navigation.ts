export interface NavItem {
  label: string;
  to: string;
}

/* Page URLs. Change one here and every link follows. */
export const ROUTES = {
  home: "/",
  aboutCoron: "/about-coron",
  destinations: "/destinations",
  offers: "/offers",
  tourPackages: "/tour-packages",
  contactUs: "/contact-us",
} as const;

/*
  Header and footer links, in order. About Coron isn't in the menu but still works at /about-coron,
  and old /about.html links redirect there.
*/
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: ROUTES.home },
  { label: "Tour Packages", to: ROUTES.tourPackages },
  { label: "Offers", to: ROUTES.offers },
  { label: "Destinations", to: ROUTES.destinations },
  { label: "Contact Us", to: ROUTES.contactUs },
];
