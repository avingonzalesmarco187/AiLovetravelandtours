import { createContext, use } from "react";
import type { BookingStore } from "./data/BookingStore";
import type { ForecastAuth } from "./data/ForecastAuth";
import type { StaffPresence } from "@shared/data/supabase/StaffPresence";
import type { AccountsStore } from "./management/accounts/AccountsStore";
import type { ActivityStore } from "./management/activity/ActivityStore";
import type { DocumentStore } from "./importfile/DocumentStore";

/*
  Supabase connections used by the AiLove System. Accounts with AiLove System access can sign in.
*/
export interface ForecastServices {
  auth: ForecastAuth;
  store: BookingStore;
  accounts: AccountsStore;
  activity: ActivityStore;
  presence: StaffPresence;
  documents: DocumentStore;
}

export const ForecastServicesContext = createContext<ForecastServices | null>(null);

export function useServices(): ForecastServices {
  const services = use(ForecastServicesContext);
  if (!services) throw new Error("useServices must be used inside ForecastServicesContext");
  return services;
}
