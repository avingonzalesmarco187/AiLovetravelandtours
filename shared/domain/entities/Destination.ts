/* A destination on the Destinations page. */
export interface Destination {
  /* Stable id, for example kayangan-lake. */
  id: string;
  name: string;
  description: string;
  /* Path inside /public, or the full URL for images uploaded in the dashboard. */
  image: string;
  highlights: string[];
}
