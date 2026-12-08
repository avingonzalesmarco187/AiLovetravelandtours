import { createContext, useContext } from "react";
import type { AdminServices } from "@/domain/repositories/AdminRepositories";

export const AdminServicesContext = createContext<AdminServices | null>(null);

/** The dashboard's data sources, chosen in admin/src/main.tsx. */
export function useAdminServices(): AdminServices {
  const services = useContext(AdminServicesContext);
  if (!services) throw new Error("useAdminServices must be used inside AdminServicesContext.");
  return services;
}
