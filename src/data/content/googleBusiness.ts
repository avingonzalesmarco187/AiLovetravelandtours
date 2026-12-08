/**
 * The Google Business Profile behind https://maps.app.goo.gl/EsiHa7APbQuuAQZu7.
 * `cid` is Google's permanent id for the listing; it never changes, unlike short links.
 */
export const GOOGLE_BUSINESS = {
  name: "AiLove Travel & Tours",
  cid: "15710791910705227172",
  /** Opens the listing (and its reviews) on Google Maps. Needs no API key. */
  mapsUrl: "https://www.google.com/maps?cid=15710791910705227172",
  /** The listing's Place ID (read from Google's own "ask for reviews" link for this cid). */
  placeId: "ChIJZZ_2iRUdujMRpGWq4QDyB9o",
  /** Google's "write a review" box for the listing (visitors sign in to Google to post). */
  writeReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJZZ_2iRUdujMRpGWq4QDyB9o",
} as const;
