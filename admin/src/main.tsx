import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createSupabase, readSupabaseConfig } from "@/data/supabase/supabaseConfig";
import { AdminApp } from "./AdminApp";
import { AdminServicesContext } from "./AdminServicesContext";
import { SetupNeeded } from "./components/SetupNeeded";
import { createAdminServices } from "./data/createAdminServices";
import "./admin.css";

// Composition root of the admin dashboard (served at /admin/).
const config = readSupabaseConfig();
const services = config ? createAdminServices(createSupabase(config, true)) : null;

const rootElement = document.getElementById("admin-root");
if (!rootElement) throw new Error("Missing #admin-root element in admin/index.html");

createRoot(rootElement).render(
  <StrictMode>
    {services ? (
      <AdminServicesContext value={services}>
        <AdminApp />
      </AdminServicesContext>
    ) : (
      <SetupNeeded />
    )}
  </StrictMode>,
);
