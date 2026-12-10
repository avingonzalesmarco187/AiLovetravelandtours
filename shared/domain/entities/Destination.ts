/* A place on the Destinations page. */
export interface Destination {
  /* Stable id, like kayangan-lake. */
  id: string;
  name: string;
  description: string;
  /* Path inside /public, or the full URL if it was uploaded in the dashboard. */
  image: string;
  highlights: string[];
}
