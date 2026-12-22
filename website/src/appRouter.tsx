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
import { PrivacyPolicyPage } from "@website/pages/PrivacyPolicyPage";
import { TourPackagesPage } from "@website/pages/TourPackagesPage";

export const appRouter = createBrowserRouter(
  [
    /*
      The AiLove Command Center (ailovecommandcenter/) and the AiLove System (ailovesystem/) are separate pages
      and don't use the website layout. The old /admin/, /webadmin/ and /ailovebookingforecast/ addresses
      redirect to the new ones, so saved links keep working.
    */
    { path: "/ailovecommandcenter/*", element: <AdminRedirectPage /> },
    { path: "/admin/*", element: <AdminRedirectPage /> },
    { path: "/webadmin/*", element: <AdminRedirectPage /> },
    { path: "/ailovesystem/*", element: <AdminRedirectPage folder="ailovesystem" /> },
    {
      path: "/ailovebookingforecast/*",
      element: <AdminRedirectPage folder="ailovesystem" />,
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
        { path: ROUTES.privacyPolicy, element: <PrivacyPolicyPage /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
