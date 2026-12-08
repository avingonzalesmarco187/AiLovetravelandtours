export interface NavItem {
  label: string;
  to: string;
}

/** Route paths (kebab-case). Change a URL here and every link follows. */
export const ROUTES = {
  home: "/",
  aboutCoron: "/about-coron",
  destinations: "/destinations",
  offers: "/offers",
  tourPackages: "/tour-packages",
  contactUs: "/contact-us",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: ROUTES.home },
  { label: "About Coron", to: ROUTES.aboutCoron },
  { label: "Destinations", to: ROUTES.destinations },
  { label: "Offers", to: ROUTES.offers },
  { label: "Tour Packages", to: ROUTES.tourPackages },
  { label: "Contact Us", to: ROUTES.contactUs },
];
