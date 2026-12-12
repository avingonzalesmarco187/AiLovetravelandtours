/*
  URL of a file in /public with the correct base path: / on Hostinger and /AiLovetravelandtours/ on
  GitHub Pages. Absolute URLs, such as photos uploaded in the dashboard, are returned unchanged.

    assetUrl("images/brand/official-logo.jpg")
*/
export function assetUrl(path: string): string {
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("blob:") || path.startsWith("data:")) {
    return path;
  }
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
