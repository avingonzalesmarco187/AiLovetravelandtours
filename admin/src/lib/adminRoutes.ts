/*
  One URL per dashboard tab, like /admin/tour-packages. No browser stuff in here so it's easy to
  test. useAdminTab hooks it up to the address bar.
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

/* The website passes deep links over in this query param, since GitHub Pages can't rewrite URLs. */
export const REDIRECT_PARAM = "page";

/* /admin/ on Hostinger, /AiLovetravelandtours/admin/ on GitHub Pages. */
export function adminBasePath(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/admin/`;
}

/* So Tour-Packages, tourpackage and tour_packages all open the same tab. */
function _loose(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");
}

/* Which tab the URL points at. Null for plain /admin/ or a name we don't know. */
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
