/**
 * Builds the URL of a file in /public, respecting the deploy base path
 * ("/" on Hostinger, "/AiLovetravelandtours/" on GitHub Pages). Full URLs, such as photos
 * uploaded through the admin dashboard, are returned unchanged.
 *
 * assetUrl("images/brand/official-logo.jpg")
 */
export function assetUrl(path: string): string {
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("blob:") || path.startsWith("data:")) {
    return path;
  }
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
