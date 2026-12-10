/** A place on the Destinations page. */
export interface Destination {
  /** Stable id, e.g. "kayangan-lake". */
  id: string;
  name: string;
  description: string;
  /** Path inside /public, or the full URL of a photo uploaded in the dashboard. */
  image: string;
  highlights: string[];
}
