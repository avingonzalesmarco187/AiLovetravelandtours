import { useCallback, useEffect, useState } from "react";
import {
  adminBasePath,
  type AdminTab,
  DEFAULT_ADMIN_TAB,
  pathForTab,
  tabFromPath,
} from "@admin/lib/adminRoutes";

const BASE_PATH = adminBasePath(import.meta.env.BASE_URL);

function _currentTab(): AdminTab {
  return tabFromPath(window.location.pathname, BASE_PATH) ?? DEFAULT_ADMIN_TAB;
}

/* Keeps the open tab in the URL (/admin/destinations etc.) so refresh and the back button work. */
export function useAdminTab(): [AdminTab, (tab: AdminTab) => void] {
  const [tab, setTab] = useState<AdminTab>(_currentTab);

  useEffect(() => {
    /* Fix up /admin/ or a typo'd tab name to the real URL without adding a history entry. */
    const canonical = pathForTab(_currentTab(), BASE_PATH);
    if (window.location.pathname !== canonical) {
      window.history.replaceState(null, "", canonical + window.location.hash);
    }
    const onPopState = () => setTab(_currentTab());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openTab = useCallback((next: AdminTab) => {
    setTab(next);
    const path = pathForTab(next, BASE_PATH);
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
  }, []);

  return [tab, openTab];
}
