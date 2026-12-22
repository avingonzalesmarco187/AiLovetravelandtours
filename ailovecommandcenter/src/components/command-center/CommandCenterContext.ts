import { createContext, useContext, useEffect } from "react";
import type { AdminTab } from "@admin/lib/adminRoutes";

export interface CommandCenterState {
  /* Text typed in the search field, as typed. */
  query: string;
  setQuery: (query: string) => void;
  /* Updates the count shown beside a page in the sidebar. */
  reportCount: (tab: AdminTab, count: number) => void;
}

export const CommandCenterContext = createContext<CommandCenterState>({
  query: "",
  setQuery: () => undefined,
  reportCount: () => undefined,
});

export function useCommandCenter(): CommandCenterState {
  return useContext(CommandCenterContext);
}

/* Keeps the sidebar count of a page in step with its loaded list. */
export function useReportCount(tab: AdminTab, count: number | null): void {
  const { reportCount } = useCommandCenter();
  useEffect(() => {
    if (count !== null) reportCount(tab, count);
  }, [tab, count, reportCount]);
}

/* True when every word of the search appears in one of the texts. */
export function matchesQuery(query: string, ...texts: readonly (string | undefined)[]): boolean {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = texts.join(" ").toLowerCase();
  return words.every((word) => haystack.includes(word));
}
