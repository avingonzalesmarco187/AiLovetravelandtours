import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SetupNeeded } from "@admin/components/SetupNeeded";
import { createSupabase, readSupabaseConfigCheck } from "@shared/data/supabase/supabaseConfig";
import { BookingStore } from "./data/BookingStore";
import { ForecastAuth } from "./data/ForecastAuth";
import { StaffPresence } from "@shared/data/supabase/StaffPresence";
import { AccountsStore } from "./management/accounts/AccountsStore";
import { ActivityStore } from "./management/activity/ActivityStore";
import { DocumentStore } from "./importfile/DocumentStore";
import { TransferStore } from "./vantransfer/TransferStore";
import { PinStore } from "./management/pin/PinStore";
import { ForecastApp } from "./ForecastApp";
import { appBasename, REDIRECT_PARAM } from "./lib/paths";
import { ForecastServicesContext } from "./services";
import "./forecast.css";

/*
  On GitHub Pages the website passes deep links as /ailovesystem/?page=bookings/AL... This restores
  the real address before the router starts.
*/
const handedOver = new URLSearchParams(window.location.search).get(REDIRECT_PARAM);
if (handedOver) {
  const path = `${appBasename(import.meta.env.BASE_URL)}/${handedOver.replace(/^\/+/, "")}`;
  window.history.replaceState(null, "", path);
}

/* Entry point for the AiLove System, served at /ailovesystem/. */
const configCheck = readSupabaseConfigCheck();
const supabase = configCheck.status === "ok" ? createSupabase(configCheck.config, true) : null;
const services =
  supabase && configCheck.status === "ok"
    ? {
        auth: new ForecastAuth(supabase),
        store: new BookingStore(supabase),
        accounts: new AccountsStore(supabase, configCheck.config),
        activity: new ActivityStore(supabase),
        presence: new StaffPresence(supabase),
        documents: new DocumentStore(supabase),
        transfers: new TransferStore(supabase),
        pin: new PinStore(supabase),
      }
    : null;

const rootElement = document.getElementById("forecast-root");
if (!rootElement) throw new Error("Missing #forecast-root element in ailovesystem/index.html");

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
