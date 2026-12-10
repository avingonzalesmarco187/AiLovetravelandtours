/*
  URL for a file in /public with the right base path. That's / on Hostinger and
  /AiLovetravelandtours/ on GitHub Pages. Full URLs, like photos uploaded in the dashboard, come
  back as they are.

    assetUrl("images/brand/official-logo.jpg")
*/
export function assetUrl(path: string): string {
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("blob:") || path.startsWith("data:")) {
    return path;
  }
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
