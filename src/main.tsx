import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { SITE_INFO } from "@/data/content/siteInfo";
import { FormSubmitBookingRepository } from "@/data/repositories/FormSubmitBookingRepository";
import { StaticTourPackageRepository } from "@/data/repositories/StaticTourPackageRepository";
import { appRouter } from "@/presentation/appRouter";
import { RepositoriesProvider } from "@/presentation/providers/RepositoriesProvider";
import "./index.css";

// Composition root: the only place that picks concrete data sources.
const repositories = {
  tourPackages: new StaticTourPackageRepository(),
  bookings: new FormSubmitBookingRepository(SITE_INFO.email),
};

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Missing #root element in index.html");

createRoot(rootElement).render(
  <StrictMode>
    <RepositoriesProvider repositories={repositories}>
      <RouterProvider router={appRouter} />
    </RepositoriesProvider>
  </StrictMode>,
);
