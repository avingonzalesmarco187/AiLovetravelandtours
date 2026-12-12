/*
  Addresses inside the booking system. The app is served from /ailovesystem/ on
  Hostinger (and /AiLovetravelandtours/ailovesystem/ on GitHub Pages). This module has no
  browser dependencies so it can be unit tested.
*/

export const APP_FOLDER = "ailovesystem";

/*
  Query parameter the website uses to hand over deep links on GitHub Pages. Must match
  REDIRECT_PARAM in website/src/pages/AdminRedirectPage.tsx.
*/
export const REDIRECT_PARAM = "page";

/* Router basename: /ailovesystem on Hostinger. */
export function appBasename(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${APP_FOLDER}`;
}

export const PATHS = {
  /*
    First page after signing in: the calendar, at the app's own address (/ailovesystem/). The
    dashboard is in the PIN-protected management area.
  */
  home: "/",
  calendar: "/",
  forecast: "/forecast",
  bookings: "/bookings",
  newBooking: "/bookings/new",
  tourReport: "/reports/tours",
  /* Management only area, unlocked with the manager PIN. */
  management: "/management",
  dashboard: "/management",
  salesReport: "/management/sales",
  accounts: "/management/accounts",
  activity: "/management/activity",
  booking: (reference: string) => `/bookings/${encodeURIComponent(reference)}`,
  editBooking: (reference: string) => `/bookings/${encodeURIComponent(reference)}/edit`,
  voucher: (reference: string) => `/bookings/${encodeURIComponent(reference)}/voucher`,
} as const;
