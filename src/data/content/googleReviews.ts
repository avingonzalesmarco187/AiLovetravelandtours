/**
 * Reviews copied by hand from the AiLove Travel & Tours Google listing on 8 December 2026,
 * shown until the daily automatic download (docs/google-reviews.md) is set up. Once that
 * works, the downloaded list is used instead and this file can be emptied.
 *
 * Copy reviews word for word. Where Google cut the text off at "… More", keep only the
 * visible part, end it with "…" and set `isExcerpt` so the card links to the full review.
 * `publishedAt` is worked out from Google's "a week ago" on the copy date (approximate).
 */
export interface CopiedReview {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  publishedAt: string;
  isExcerpt?: boolean;
}

export const COPIED_GOOGLE_REVIEWS = {
  /** The listing's overall rating and review count on the copy date. */
  rating: 5,
  totalReviews: 27,
  reviews: [
    {
      id: "copied-barbara-cardoso",
      authorName: "Barbara Cardoso",
      rating: 5,
      text: "Had an amazing experience with them. Booked the ultimate tour and everything was seamless. The team is very friendly and accommodated all of our requests. The food was also great. Would definitely recommend them!",
      publishedAt: "2026-12-06",
    },
    {
      id: "copied-joao-aureliano",
      authorName: "Joao Aureliano",
      rating: 5,
      text: "We had an exceptional experience with AiLove.\nThe crew, led by Jun, were nothing less than brilliant. Extremely accommodating to all our requests, and ensuring that our time was the best as they could …",
      publishedAt: "2026-12-02",
      isExcerpt: true,
    },
    {
      id: "copied-marc",
      authorName: "Marc",
      rating: 5,
      text: "It was an amazing trip.\n\nWe did the cave + floating house + island hopping …",
      publishedAt: "2026-12-01",
      isExcerpt: true,
    },
    {
      id: "copied-patricia-emumwen",
      authorName: "Patricia Emumwen",
      rating: 5,
      text: "I think they are a fairly new tour agency and I had a great experience with them. Booked the super ultimate tour and it was amazing. Everything was seamless and well organised. The team are really friendly, so helpful and welcoming. Gelo, …",
      publishedAt: "2026-12-01",
      isExcerpt: true,
    },
    {
      id: "copied-issac-an",
      authorName: "Issac An",
      rating: 5,
      text: "We had an absolutely amazing experience with Ailove Travel Agent in Coron! We booked private boat tours with them for two consecutive days, doing both the Super Ultimate Tour and Islands Escapade, and couldn’t have been happier with our …",
      publishedAt: "2026-11-08",
      isExcerpt: true,
    },
    {
      id: "copied-marian-edano",
      authorName: "Marian Edano",
      rating: 5,
      text: "Highly recommended ang AI Love Travel and Tours! ❤️ Thank you for the smooth transaction and excellent service. Very accommodating, friendly, and helpful sila throughout the process. Hassle-free and worry-free ang experience. Looking …",
      publishedAt: "2026-11-08",
      isExcerpt: true,
    },
  ] satisfies CopiedReview[],
} as const;
