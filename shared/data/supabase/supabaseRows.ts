import {
  GROUP_SIZES,
  type GroupSize,
  type PrivateTourRate,
} from "@shared/domain/entities/PrivateTourRate";
import type { Destination } from "@shared/domain/entities/Destination";
import type {
  ReviewScreenshot,
  ReviewScreenshotDraft,
} from "@shared/domain/entities/ReviewScreenshot";
import type { TourPackage, TourPhoto } from "@shared/domain/entities/TourPackage";
import { isRecord, readNumber, readString } from "@shared/lib/jsonGuards";

/*
  Converts database rows (snake_case, see ailovecommandcenter/backend/schema.sql) to the app's types and back.
  Every field is validated, and invalid rows are skipped instead of being shown incomplete.
*/

export const TABLES = {
  tourPackages: "tour_packages",
  privateTourRates: "private_tour_rates",
  reviewScreenshots: "review_screenshots",
  offers: "offers",
  destinations: "destinations",
  admins: "admins",
} as const;

export const IMAGE_BUCKET = "site-images";

export interface TourPackageRow {
  id: string;
  name: string;
  price_per_pax: number;
  pickup_window: string;
  duration: string;
  badge: string | null;
  description: string;
  stops: string[];
  photos: TourPhoto[];
  sort_order: number;
}

export interface PrivateTourRateRow {
  id: string;
  tour: string;
  rates_per_pax: Record<GroupSize, number>;
  is_best_value: boolean;
  sort_order: number;
}

export interface DestinationRow {
  id: string;
  name: string;
  description: string;
  image: string;
  highlights: string[];
  sort_order: number;
}

export interface ReviewScreenshotRow {
  author_name: string;
  rating: number;
  reviewed_on: string | null;
  alt_text: string;
}

function _readStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map(readString).filter((text): text is string => text !== undefined)
    : [];
}

function _readPhotos(value: unknown): TourPhoto[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((photo) => {
    if (!isRecord(photo)) return [];
    const src = readString(photo.src);
    return src ? [{ src, caption: readString(photo.caption) ?? "" }] : [];
  });
}

/* Parsed rows in their original order, with invalid rows removed. */
export function parseRows<TEntity>(
  rows: unknown,
  parse: (row: unknown) => TEntity | null,
): TEntity[] {
  return Array.isArray(rows)
    ? rows.map(parse).filter((entity): entity is TEntity => entity !== null)
    : [];
}

export function parseTourPackageRow(row: unknown): TourPackage | null {
  if (!isRecord(row)) return null;
  const id = readString(row.id);
  const name = readString(row.name);
  const pricePerPax = readNumber(row.price_per_pax);
  if (!id || !name || pricePerPax === undefined) return null;

  const badge = readString(row.badge);
  return {
    id,
    name,
    pricePerPax,
    pickupWindow: readString(row.pickup_window) ?? "",
    duration: readString(row.duration) ?? "",
    ...(badge ? { badge } : {}),
    description: readString(row.description) ?? "",
    stops: _readStrings(row.stops),
    photos: _readPhotos(row.photos),
  };
}

export function toTourPackageRow(tourPackage: TourPackage, sortOrder: number): TourPackageRow {
  return {
    id: tourPackage.id,
    name: tourPackage.name.trim(),
    price_per_pax: Math.round(tourPackage.pricePerPax),
    pickup_window: tourPackage.pickupWindow.trim(),
    duration: tourPackage.duration.trim(),
    badge: tourPackage.badge?.trim() || null,
    description: tourPackage.description.trim(),
    stops: tourPackage.stops.map((stop) => stop.trim()).filter(Boolean),
    photos: tourPackage.photos.map(({ src, caption }) => ({ src, caption: caption.trim() })),
    sort_order: sortOrder,
  };
}

export function parsePrivateTourRateRow(row: unknown): PrivateTourRate | null {
  if (!isRecord(row) || !isRecord(row.rates_per_pax)) return null;
  const id = readString(row.id);
  const tour = readString(row.tour);
  if (!id || !tour) return null;

  const rates = row.rates_per_pax;
  const ratesPerPax = {} as Record<GroupSize, number>;
  for (const size of GROUP_SIZES) {
    const rate = readNumber(rates[size]);
    /* Every group size needs a price, otherwise the card would display ₱NaN. */
    if (rate === undefined) return null;
    ratesPerPax[size] = rate;
  }
  return { id, tour, ratesPerPax, ...(row.is_best_value === true ? { isBestValue: true } : {}) };
}

export function toPrivateTourRateRow(rate: PrivateTourRate, sortOrder: number): PrivateTourRateRow {
  return {
    id: rate.id,
    tour: rate.tour.trim(),
    rates_per_pax: rate.ratesPerPax,
    is_best_value: rate.isBestValue === true,
    sort_order: sortOrder,
  };
}

export function parseDestinationRow(row: unknown): Destination | null {
  if (!isRecord(row)) return null;
  const id = readString(row.id);
  const name = readString(row.name);
  const image = readString(row.image);
  /* A destination without a photo is skipped because it cannot be displayed properly. */
  if (!id || !name || !image) return null;
  return {
    id,
    name,
    description: readString(row.description) ?? "",
    image,
    highlights: _readStrings(row.highlights),
  };
}

export function toDestinationRow(destination: Destination, sortOrder: number): DestinationRow {
  return {
    id: destination.id,
    name: destination.name.trim(),
    description: destination.description.trim(),
    image: destination.image,
    highlights: destination.highlights.map((highlight) => highlight.trim()).filter(Boolean),
    sort_order: sortOrder,
  };
}

export function parseReviewScreenshotRow(
  row: unknown,
  publicUrlFor: (path: string) => string,
): ReviewScreenshot | null {
  if (!isRecord(row)) return null;
  const id = readString(row.id);
  const authorName = readString(row.author_name);
  const imagePath = readString(row.image_path);
  if (!id || !authorName || !imagePath) return null;

  const rating = readNumber(row.rating);
  const reviewedOn = readString(row.reviewed_on);
  return {
    id,
    authorName,
    rating: rating === undefined ? 5 : Math.min(5, Math.max(1, Math.round(rating))),
    ...(reviewedOn ? { reviewedOn } : {}),
    imageUrl: publicUrlFor(imagePath),
    imagePath,
    altText: readString(row.alt_text) ?? "",
  };
}

export function toReviewScreenshotRow(draft: ReviewScreenshotDraft): ReviewScreenshotRow {
  return {
    author_name: draft.authorName.trim(),
    rating: Math.min(5, Math.max(1, Math.round(draft.rating))),
    reviewed_on: draft.reviewedOn || null,
    alt_text: draft.altText.trim(),
  };
}

/* Folders the dashboard uploads to. Keep in sync with ImageFolder. */
const UPLOAD_FOLDERS = [
  "tour-photos/",
  "review-screenshots/",
  "offer-photos/",
  "destination-photos/",
];

/*
  Storage path of an uploaded image, from its path or public URL. Returns undefined for any other
  image, such as the site's own photos in images/packages/, which are never deleted.
*/
export function storagePathFromUrl(
  pathOrUrl: string,
  bucket: string = IMAGE_BUCKET,
): string | undefined {
  if (!/^https?:\/\//.test(pathOrUrl)) {
    return UPLOAD_FOLDERS.some((folder) => pathOrUrl.startsWith(folder)) ? pathOrUrl : undefined;
  }
  const marker = `/storage/v1/object/public/${bucket}/`;
  const start = pathOrUrl.indexOf(marker);
  return start === -1
    ? undefined
    : decodeURIComponent(pathOrUrl.slice(start + marker.length).split("?")[0] ?? "");
}
