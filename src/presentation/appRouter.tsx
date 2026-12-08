import { createBrowserRouter } from "react-router";
import { ROUTES } from "@/data/content/navigation";
import { SiteLayout } from "@/presentation/components/layout/SiteLayout";
import { AboutCoronPage } from "@/presentation/pages/AboutCoronPage";
import { AdminRedirectPage } from "@/presentation/pages/AdminRedirectPage";
import { ContactUsPage } from "@/presentation/pages/ContactUsPage";
import { DestinationsPage } from "@/presentation/pages/DestinationsPage";
import { HomePage } from "@/presentation/pages/HomePage";
import { NotFoundPage } from "@/presentation/pages/NotFoundPage";
import { OffersPage } from "@/presentation/pages/OffersPage";
import { TourPackagesPage } from "@/presentation/pages/TourPackagesPage";

export const appRouter = createBrowserRouter(
  [
    // The admin dashboard is its own page (admin/), outside the website's layout.
    { path: "/admin", element: <AdminRedirectPage /> },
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
