import { useEffect } from "react";
import { useParams } from "react-router";
import { assetUrl } from "@shared/lib/assetUrl";

/*
  Must match REDIRECT_PARAM in admin/src/lib/adminRoutes.ts and
  ailovebookingforecast/src/lib/paths.ts.
*/
const REDIRECT_PARAM = "page";

export interface AdminRedirectPageProps {
  /* Folder of the separate app, either webadmin (the Web Admin dashboard) or ailovesystem. */
  folder?: string;
}

/*
  Every path under /webadmin belongs to the Web Admin dashboard and every path under /ailovesystem
  to the AiLove System. Hostinger routes these requests directly. This page handles GitHub Pages,
  which can only serve the app's own folder, so /webadmin/destinations is passed on as
  /webadmin/?page=destinations. It also redirects the old /admin and /ailovebookingforecast links.
*/
export function AdminRedirectPage({ folder = "webadmin" }: AdminRedirectPageProps) {
  const rest = useParams()["*"] ?? "";
  useEffect(() => {
    const query = rest ? `?${REDIRECT_PARAM}=${encodeURIComponent(rest)}` : "";
    window.location.replace(assetUrl(`${folder}/${query}`));
  }, [folder, rest]);
  return <meta name="robots" content="noindex" />;
}
