import { useSyncExternalStore } from "react";

/*
  Whether the Daily Sales Report is unlocked right now. The PIN screen sets it, and the sidebar
  reads it to show an open or closed padlock. It is kept in memory only, so it is always locked
  after leaving the report or reloading the page.
*/
let unlocked = false;
const listeners = new Set<() => void>();

export function setSalesUnlocked(value: boolean): void {
  if (unlocked === value) return;
  unlocked = value;
  listeners.forEach((listener) => listener());
}

function _subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSalesUnlocked(): boolean {
  return useSyncExternalStore(_subscribe, () => unlocked);
}
