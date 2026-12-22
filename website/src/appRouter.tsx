import { createBrowserRouter } from "react-router";
import { ROUTES } from "@website/data/content/navigation";
import { SiteLayout } from "@website/components/layout/SiteLayout";
import { AdminRedirectPage } from "@website/pages/AdminRedirectPage";
import { HomePage } from "@website/pages/HomePage";

/*
  Every page except the home page is loaded only when it is first opened, so the first visit
  downloads less code. React Router shows the current page until the next one is ready.
*/
const page = (load: () => Promise<{ default: () => React.JSX.Element }>) => async () => ({
  Component: (await load()).default,
});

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
        {
          path: ROUTES.aboutCoron,
          lazy: page(() =>
            import("@website/pages/AboutCoronPage").then((m) => ({ default: m.AboutCoronPage })),
          ),
        },
        {
          path: ROUTES.destinations,
          lazy: page(() =>
            import("@website/pages/DestinationsPage").then((m) => ({
              default: m.DestinationsPage,
            })),
          ),
        },
        {
          path: ROUTES.offers,
          lazy: page(() =>
            import("@website/pages/OffersPage").then((m) => ({ default: m.OffersPage })),
          ),
        },
        {
          path: ROUTES.tourPackages,
          lazy: page(() =>
            import("@website/pages/TourPackagesPage").then((m) => ({
              default: m.TourPackagesPage,
            })),
          ),
        },
        {
          path: ROUTES.contactUs,
          lazy: page(() =>
            import("@website/pages/ContactUsPage").then((m) => ({ default: m.ContactUsPage })),
          ),
        },
        {
          path: ROUTES.privacyPolicy,
          lazy: page(() =>
            import("@website/pages/PrivacyPolicyPage").then((m) => ({
              default: m.PrivacyPolicyPage,
            })),
          ),
        },
        {
          path: "*",
          lazy: page(() =>
            import("@website/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
          ),
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
