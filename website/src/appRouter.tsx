import { createBrowserRouter } from "react-router";
import { ROUTES } from "@website/data/content/navigation";
import { SiteLayout } from "@website/components/layout/SiteLayout";
import { AboutCoronPage } from "@website/pages/AboutCoronPage";
import { AdminRedirectPage } from "@website/pages/AdminRedirectPage";
import { ContactUsPage } from "@website/pages/ContactUsPage";
import { DestinationsPage } from "@website/pages/DestinationsPage";
import { HomePage } from "@website/pages/HomePage";
import { NotFoundPage } from "@website/pages/NotFoundPage";
import { OffersPage } from "@website/pages/OffersPage";
import { TourPackagesPage } from "@website/pages/TourPackagesPage";

export const appRouter = createBrowserRouter(
  [
    /*
      The dashboard (admin/) and the booking system (ailovebookingforecast/) are separate pages and
      do not use the website layout.
    */
    { path: "/admin/*", element: <AdminRedirectPage /> },
    {
      path: "/ailovebookingforecast/*",
      element: <AdminRedirectPage folder="ailovebookingforecast" />,
    },
    {
      element: <SiteLayout />,
      children: [
        { path: ROUTES.home, element: <HomePage /> },
        { path: ROUTES.aboutCoron, element: <AboutCoronPage /> },
        { path: ROUTES.destinations, element: <DestinationsPage /> },
        { path: ROUTES.offers, element: <OffersPage /> },
        { path: ROUTES.tourPackages, element: <TourPackagesPage /> },
        { path: ROUTES.contactUs, element: <ContactUsPage /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
