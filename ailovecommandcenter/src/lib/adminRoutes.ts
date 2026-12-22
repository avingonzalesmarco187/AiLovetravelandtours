/*
  One URL per dashboard tab, for example /ailovecommandcenter/tour-packages. This module has no browser
  dependencies, so it can be unit tested. useAdminTab connects it to the address bar.
*/

export const ADMIN_TABS = [
  "tour-packages",
  "private-tours",
  "offers",
  "destinations",
  "review-screenshots",
] as const;

export type AdminTab = (typeof ADMIN_TABS)[number];

export const DEFAULT_ADMIN_TAB: AdminTab = "tour-packages";

/* Query parameter the website uses to pass deep links, because GitHub Pages cannot rewrite URLs. */
export const REDIRECT_PARAM = "page";

/* /ailovecommandcenter/ on Hostinger and /AiLovetravelandtours/ailovecommandcenter/ on GitHub Pages. */
export function adminBasePath(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/ailovecommandcenter/`;
}

/* Normalizes the name so Tour-Packages, tourpackage and tour_packages all open the same tab. */
function _loose(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");
}

/* The tab named in the URL, or null for plain /ailovecommandcenter/ or an unknown tab. */
export function tabFromPath(pathname: string, basePath: string): AdminTab | null {
  const lowerPath = pathname.toLowerCase();
  const lowerBase = basePath.toLowerCase();
  const rest = lowerPath.startsWith(lowerBase)
    ? pathname.slice(basePath.length)
    : lowerPath === lowerBase.replace(/\/$/, "")
      ? ""
      : null;
  if (rest === null) return null;
  const name = _loose(rest.split("/")[0] ?? "");
  if (!name) return null;
  return ADMIN_TABS.find((tab) => _loose(tab) === name) ?? null;
}

export function pathForTab(tab: AdminTab, basePath: string): string {
  return `${basePath}${tab}`;
}
