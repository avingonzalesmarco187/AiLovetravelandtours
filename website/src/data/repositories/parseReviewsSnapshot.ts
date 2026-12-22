import type { PlaceReviews, Review, StarCount } from "@shared/domain/entities/Review";
import { describeReviewAge } from "@shared/domain/use-cases/describeRating";
import { isRecord, readNumber, readString } from "@shared/lib/jsonGuards";

/* Google's "write a review" form for a Place ID. */
function _writeReviewUrl(placeId: string): string {
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}

/*
  Location of the downloaded reviews inside /public. Written by website/scripts/google-reviews/fetch.mjs;
  keep both paths in sync.
*/
export const REVIEWS_SNAPSHOT_PATH = "data/google-reviews.json";

/* Google Business Profile returns star ratings as words. */
const STAR_WORDS: Record<string, StarCount> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

const TRANSLATED_MARK = "(Translated by Google)";
const ORIGINAL_MARK = "(Original)";

/*
  Google adds machine translations to reviews that are not in English, in varying order.
  "(Translated by Google) Very nice\n\n(Original)\nNapakaganda" and "Napakaganda\n\n(Translated by
  Google)\nVery nice" both become "Very nice". Text without a translation is returned unchanged.
*/
export function cleanReviewText(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith(TRANSLATED_MARK)) {
    const [english = ""] = trimmed.slice(TRANSLATED_MARK.length).split(ORIGINAL_MARK);
    return english.trim();
  }
  const markAt = trimmed.indexOf(TRANSLATED_MARK);
  return markAt === -1 ? trimmed : trimmed.slice(markAt + TRANSLATED_MARK.length).trim();
}

function _parseReview(value: unknown, index: number, now: Date, mapsUrl: string): Review | null {
  if (!isRecord(value)) return null;
  const rating = STAR_WORDS[readString(value.starRating) ?? ""];
  if (!rating) return null;

  const reviewer = isRecord(value.reviewer) ? value.reviewer : {};
  const reply = isRecord(value.reviewReply) ? readString(value.reviewReply.comment) : undefined;
  const publishedAt = readString(value.createTime);
  const published = publishedAt ? new Date(publishedAt) : undefined;
  const isValidDate = published !== undefined && !Number.isNaN(published.getTime());

  return {
    id: readString(value.reviewId) ?? `review-${index}`,
    authorName:
      reviewer.isAnonymous === true
        ? "A Google user"
        : (readString(reviewer.displayName) ?? "A Google user"),
    authorPhotoUrl: readString(reviewer.profilePhotoUrl),
    rating,
    text: cleanReviewText(readString(value.comment) ?? ""),
    relativeTime: isValidDate ? describeReviewAge(published, now) : "",
    publishedAt: isValidDate ? published.toISOString() : undefined,
    ownerReply: reply ? cleanReviewText(reply) : undefined,
    reviewUrl: mapsUrl,
  };
}

function _newestFirst(a: Review, b: Review): number {
  return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
}

/*
  Reads the reviews file the build downloads from Google Business Profile. It contains every review,
  not just the 5 selected by Google. Invalid reviews are skipped, and a file without any usable
  review is rejected. fallbackMapsUrl is used when the file has no Maps link. now is today's date
  for relative times such as "2 weeks ago", injected so tests can fix it.
*/
export function parseReviewsSnapshot(
  snapshot: unknown,
  fallbackMapsUrl: string,
  now: Date,
): PlaceReviews {
  if (!isRecord(snapshot)) throw new Error("The reviews file is not valid.");
  const location = isRecord(snapshot.location) ? snapshot.location : {};
  const mapsUrl = readString(location.mapsUri) ?? fallbackMapsUrl;
  const placeId = readString(location.placeId);

  const reviews = Array.isArray(snapshot.reviews)
    ? snapshot.reviews
        .map((review, index) => _parseReview(review, index, now, mapsUrl))
        .filter((review): review is Review => review !== null)
        .sort(_newestFirst)
    : [];
  if (reviews.length === 0) throw new Error("The reviews file has no reviews.");

  return {
    placeName: readString(location.title) ?? "",
    rating:
      readNumber(snapshot.averageRating) ??
      reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length,
    totalReviews: readNumber(snapshot.totalReviewCount) ?? reviews.length,
    reviews,
    mapsUrl,
    writeReviewUrl:
      readString(location.newReviewUri) ?? (placeId ? _writeReviewUrl(placeId) : mapsUrl),
  };
}
