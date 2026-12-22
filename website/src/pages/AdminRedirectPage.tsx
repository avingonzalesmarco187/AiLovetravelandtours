import { useEffect } from "react";
import { useParams } from "react-router";
import { assetUrl } from "@shared/lib/assetUrl";

/*
  Must match REDIRECT_PARAM in ailovecommandcenter/src/lib/adminRoutes.ts and
  ailovesystem/src/lib/paths.ts.
*/
const REDIRECT_PARAM = "page";

export interface AdminRedirectPageProps {
  /* Folder of the separate app, either ailovecommandcenter (the AiLove Command Center) or ailovesystem. */
  folder?: string;
}

/*
  Every path under /ailovecommandcenter belongs to the AiLove Command Center and every path under /ailovesystem
  to the AiLove System. Hostinger routes these requests directly. This page handles GitHub Pages,
  which can only serve the app's own folder, so /ailovecommandcenter/destinations is passed on as
  /ailovecommandcenter/?page=destinations. It also redirects the old /admin, /webadmin and /ailovebookingforecast links.
*/
export function AdminRedirectPage({ folder = "ailovecommandcenter" }: AdminRedirectPageProps) {
  const rest = useParams()["*"] ?? "";
  useEffect(() => {
    const query = rest ? `?${REDIRECT_PARAM}=${encodeURIComponent(rest)}` : "";
    window.location.replace(assetUrl(`${folder}/${query}`));
  }, [folder, rest]);
  return <meta name="robots" content="noindex" />;
}
