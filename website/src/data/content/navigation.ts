export interface NavItem {
  label: string;
  to: string;
}

/* Page URLs. Changing one here updates every link to that page. */
export const ROUTES = {
  home: "/",
  aboutCoron: "/about-coron",
  destinations: "/destinations",
  offers: "/offers",
  tourPackages: "/tour-packages",
  contactUs: "/contact-us",
  privacyPolicy: "/privacy-policy",
} as const;

/*
  Header and footer links, in order. About Coron is not in the menu but remains available at
  /about-coron, and old /about.html links redirect there.
*/
export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: ROUTES.home },
  { label: "Tour Packages", to: ROUTES.tourPackages },
  { label: "Offers", to: ROUTES.offers },
  { label: "Destinations", to: ROUTES.destinations },
  { label: "Contact Us", to: ROUTES.contactUs },
];
