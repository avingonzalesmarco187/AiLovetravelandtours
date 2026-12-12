/*
  The Google Business Profile behind https://maps.app.goo.gl/EsiHa7APbQuuAQZu7. cid is Google's
  permanent id for the listing and, unlike short links, never changes.
*/
export const GOOGLE_BUSINESS = {
  name: "AiLove Travel & Tours",
  cid: "15710791910705227172",
  /* Opens the listing and its reviews on Google Maps. No API key is required. */
  mapsUrl: "https://www.google.com/maps?cid=15710791910705227172",
  /* The listing's Place ID, taken from Google's own review request link for this cid. */
  placeId: "ChIJZZ_2iRUdujMRpGWq4QDyB9o",
  /* Google's "write a review" dialog for the listing. Visitors sign in to Google to post. */
  writeReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJZZ_2iRUdujMRpGWq4QDyB9o",
} as const;
