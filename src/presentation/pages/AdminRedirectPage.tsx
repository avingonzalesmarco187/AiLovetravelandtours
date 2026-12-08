import { useEffect } from "react";
import { assetUrl } from "@/lib/assetUrl";

/**
 * "/admin" belongs to the separate dashboard page (admin/, served at /admin/). On Hostinger
 * the server sends visitors straight there; this covers "npm run dev" and old links.
 */
export function AdminRedirectPage() {
  useEffect(() => {
    window.location.replace(assetUrl("admin/"));
  }, []);
  return <meta name="robots" content="noindex" />;
}
