import { createContext, use } from "react";
import type { SupabaseAdminAuth } from "@admin/data/SupabaseAdminAuth";
import type { BookingStore } from "./data/BookingStore";

/*
  The booking system's connections to Supabase. Sign-in uses the same admin accounts as the
  website dashboard (/admin/).
*/
export interface ForecastServices {
  auth: SupabaseAdminAuth;
  store: BookingStore;
}

export const ForecastServicesContext = createContext<ForecastServices | null>(null);

export function useServices(): ForecastServices {
  const services = use(ForecastServicesContext);
  if (!services) throw new Error("useServices must be used inside ForecastServicesContext");
  return services;
}
