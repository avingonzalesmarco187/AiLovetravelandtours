/**
 * Builds the URL of a file in /public, respecting the deploy base path
 * ("/" on Hostinger, "/AiLovetravelandtours/" on GitHub Pages).
 *
 * assetUrl("images/brand/official-logo.jpg")
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
