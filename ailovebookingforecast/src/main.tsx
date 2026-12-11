import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SupabaseAdminAuth } from "@admin/data/SupabaseAdminAuth";
import { SetupNeeded } from "@admin/components/SetupNeeded";
import { createSupabase, readSupabaseConfigCheck } from "@shared/data/supabase/supabaseConfig";
import { BookingStore } from "./data/BookingStore";
import { ForecastApp } from "./ForecastApp";
import { appBasename, REDIRECT_PARAM } from "./lib/paths";
import { ForecastServicesContext } from "./services";
import "./forecast.css";

/*
  On GitHub Pages the website hands deep links over as /ailovebookingforecast/?page=bookings/AL...
  This restores the real address before the router starts.
*/
const handedOver = new URLSearchParams(window.location.search).get(REDIRECT_PARAM);
if (handedOver) {
  const path = `${appBasename(import.meta.env.BASE_URL)}/${handedOver.replace(/^\/+/, "")}`;
  window.history.replaceState(null, "", path);
}

/* Booking system entry point, served at /ailovebookingforecast/. */
const configCheck = readSupabaseConfigCheck();
const supabase = configCheck.status === "ok" ? createSupabase(configCheck.config, true) : null;
const services = supabase
  ? { auth: new SupabaseAdminAuth(supabase), store: new BookingStore(supabase) }
  : null;

const rootElement = document.getElementById("forecast-root");
if (!rootElement)
  throw new Error("Missing #forecast-root element in ailovebookingforecast/index.html");

createRoot(rootElement).render(
  <StrictMode>
    {services ? (
      <ForecastServicesContext value={services}>
        <ForecastApp />
      </ForecastServicesContext>
    ) : (
      <SetupNeeded problem={configCheck.status === "invalid" ? configCheck.problem : undefined} />
    )}
  </StrictMode>,
);
