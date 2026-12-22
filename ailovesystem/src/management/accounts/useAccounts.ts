import { useServices } from "@forecast/services";
import type { AccountsStore } from "./AccountsStore";

/* Data access for the Accounts page. */
export function useAccounts(): { store: AccountsStore } {
  return { store: useServices().accounts };
}
