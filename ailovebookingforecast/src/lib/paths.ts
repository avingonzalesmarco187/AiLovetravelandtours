/*
  Addresses inside the booking system. The app is served from /ailovebookingforecast/ on
  Hostinger (and /AiLovetravelandtours/ailovebookingforecast/ on GitHub Pages). This module has no
  browser dependencies so it can be unit tested.
*/

export const APP_FOLDER = "ailovebookingforecast";

/*
  Query parameter the website uses to hand over deep links on GitHub Pages. Must match
  REDIRECT_PARAM in website/src/pages/AdminRedirectPage.tsx.
*/
export const REDIRECT_PARAM = "page";

/* Router basename: /ailovebookingforecast on Hostinger. */
export function appBasename(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${APP_FOLDER}`;
}

export const PATHS = {
  dashboard: "/",
  calendar: "/calendar",
  forecast: "/forecast",
  bookings: "/bookings",
  newBooking: "/bookings/new",
  tourReport: "/reports/tours",
  salesReport: "/reports/sales",
  booking: (reference: string) => `/bookings/${encodeURIComponent(reference)}`,
  editBooking: (reference: string) => `/bookings/${encodeURIComponent(reference)}/edit`,
  voucher: (reference: string) => `/bookings/${encodeURIComponent(reference)}/voucher`,
} as const;
