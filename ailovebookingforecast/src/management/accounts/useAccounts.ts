import { useServices } from "@forecast/services";
import type { AccountsStore } from "./AccountsStore";

/* The Accounts pages' connection to Supabase. */
export function useAccounts(): { store: AccountsStore } {
  return { store: useServices().accounts };
}
