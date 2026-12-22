import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createSupabase, readSupabaseConfigCheck } from "@shared/data/supabase/supabaseConfig";
import { AdminApp } from "./AdminApp";
import { AdminServicesContext } from "./AdminServicesContext";
import { SetupNeeded } from "./components/SetupNeeded";
import { createAdminServices } from "./data/createAdminServices";
import { adminBasePath, REDIRECT_PARAM } from "./lib/adminRoutes";
import "./admin.css";

/*
  The website passes deep links as /admin/?page=destinations because GitHub Pages can only serve
  /admin/ itself. This restores the original URL, /admin/destinations.
*/
const handedOver = new URLSearchParams(window.location.search).get(REDIRECT_PARAM);
if (handedOver) {
  const path = adminBasePath(import.meta.env.BASE_URL) + handedOver.replace(/^\/+/, "");
  window.history.replaceState(null, "", path);
}

/* Dashboard entry point, served at /ailovecommandcenter/. */
const configCheck = readSupabaseConfigCheck();
const services =
  configCheck.status === "ok"
    ? createAdminServices(createSupabase(configCheck.config, true))
    : null;

const rootElement = document.getElementById("admin-root");
if (!rootElement) throw new Error("Missing #admin-root element in ailovecommandcenter/index.html");

createRoot(rootElement).render(
  <StrictMode>
    {services ? (
      <AdminServicesContext value={services}>
        <AdminApp />
      </AdminServicesContext>
    ) : (
      <SetupNeeded problem={configCheck.status === "invalid" ? configCheck.problem : undefined} />
    )}
  </StrictMode>,
);
