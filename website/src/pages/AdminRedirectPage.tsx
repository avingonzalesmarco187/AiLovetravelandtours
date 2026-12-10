import { useEffect } from "react";
import { useParams } from "react-router";
import { assetUrl } from "@shared/lib/assetUrl";

/* Has to match REDIRECT_PARAM in admin/src/lib/adminRoutes.ts. */
const REDIRECT_PARAM = "page";

/*
  Anything under /admin belongs to the dashboard page (admin/, served at /admin/). Hostinger sends
  people straight there. This is for GitHub Pages, which can only serve /admin/ itself, so
  /admin/destinations gets handed over as /admin/?page=destinations.
*/
export function AdminRedirectPage() {
  const rest = useParams()["*"] ?? "";
  useEffect(() => {
    const query = rest ? `?${REDIRECT_PARAM}=${encodeURIComponent(rest)}` : "";
    window.location.replace(assetUrl(`admin/${query}`));
  }, [rest]);
  return <meta name="robots" content="noindex" />;
}
