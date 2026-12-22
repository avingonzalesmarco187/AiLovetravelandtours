import { useSyncExternalStore } from "react";

/*
  Number of security alerts no manager has reviewed yet, shown as a badge next to Activity in the
  sidebar. Held in memory and refreshed whenever the management area loads the alerts.
*/
let openAlerts = 0;
const listeners = new Set<() => void>();

export function setOpenAlertCount(count: number): void {
  if (openAlerts === count) return;
  openAlerts = count;
  listeners.forEach((listener) => listener());
}

function _subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useOpenAlertCount(): number {
  return useSyncExternalStore(_subscribe, () => openAlerts);
}
