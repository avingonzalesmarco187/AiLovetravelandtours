import { createContext, useContext } from "react";
import type { AdminServices } from "@admin/domain/AdminRepositories";

export const AdminServicesContext = createContext<AdminServices | null>(null);

/* Data sources for the dashboard. They are created in ailovecommandcenter/src/main.tsx. */
export function useAdminServices(): AdminServices {
  const services = useContext(AdminServicesContext);
  if (!services) throw new Error("useAdminServices must be used inside AdminServicesContext.");
  return services;
}
