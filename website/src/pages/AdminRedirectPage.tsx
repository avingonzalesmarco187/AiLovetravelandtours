import { useEffect } from "react";
import { useParams } from "react-router";
import { assetUrl } from "@shared/lib/assetUrl";

/*
  Must match REDIRECT_PARAM in admin/src/lib/adminRoutes.ts and
  ailovebookingforecast/src/lib/paths.ts.
*/
const REDIRECT_PARAM = "page";

export interface AdminRedirectPageProps {
  /* Folder of the separate app: admin (the dashboard) or ailovebookingforecast. */
  folder?: string;
}

/*
  Every path under /admin belongs to the dashboard page (admin/, served at /admin/), and every path
  under /ailovebookingforecast to the booking system. Hostinger routes these requests there
  directly. This page handles GitHub Pages, which can only serve the app's own folder, so
  /admin/destinations is passed on as /admin/?page=destinations.
*/
export function AdminRedirectPage({ folder = "admin" }: AdminRedirectPageProps) {
  const rest = useParams()["*"] ?? "";
  useEffect(() => {
    const query = rest ? `?${REDIRECT_PARAM}=${encodeURIComponent(rest)}` : "";
    window.location.replace(assetUrl(`${folder}/${query}`));
  }, [folder, rest]);
  return <meta name="robots" content="noindex" />;
}
