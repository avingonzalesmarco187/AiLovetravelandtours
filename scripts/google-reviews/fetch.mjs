// Downloads every Google review of the listing into public/data/google-reviews.json,
// which the website shows. The build runs this every day (see .github/workflows/deploy.yml).
//
//   npm run reviews:fetch
//
// Needs GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN and
// GOOGLE_BUSINESS_LOCATION ("accounts/…/locations/…"); see docs/google-reviews.md.
// Never fails the build. Without the secrets it writes nothing and the site shows the reviews
// copied into src/data/content/googleReviews.ts. If Google is down, it re-uses the copy already on the live
// site (REVIEWS_PUBLISHED_URL), so a bad day never wipes the reviews off the website.
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getJson, readEnv, requestToken } from "./googleApi.mjs";

// Keep in step with REVIEWS_SNAPSHOT_PATH in src/data/repositories/parseReviewsSnapshot.ts.
const OUTPUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../public/data/google-reviews.json",
);
const MAX_PAGES = 40; // 50 reviews a page: plenty, and a guard against endless paging.

const { values, missing } = readEnv([
  "GOOGLE_OAUTH_CLIENT_ID",
  "GOOGLE_OAUTH_CLIENT_SECRET",
  "GOOGLE_OAUTH_REFRESH_TOKEN",
  "GOOGLE_BUSINESS_LOCATION",
]);
if (missing.length > 0) {
  console.log(`Skipping Google reviews download (not set up: ${missing.join(", ")}).`);
  process.exit(0);
}

const locationId = values.GOOGLE_BUSINESS_LOCATION.replace(/^\/+|\/+$/g, "");
if (!/^accounts\/[^/]+\/locations\/[^/]+$/.test(locationId)) {
  console.warn(
    '::warning::GOOGLE_BUSINESS_LOCATION should look like "accounts/123/locations/456".',
  );
  process.exit(0);
}

/** Only what the website shows; nothing else from Google is stored. */
function pickReview(review) {
  return {
    reviewId: review.reviewId,
    reviewer: {
      displayName: review.reviewer?.displayName,
      profilePhotoUrl: review.reviewer?.profilePhotoUrl,
      isAnonymous: review.reviewer?.isAnonymous === true,
    },
    starRating: review.starRating,
    comment: review.comment,
    createTime: review.createTime,
    reviewReply: review.reviewReply?.comment ? { comment: review.reviewReply.comment } : undefined,
  };
}

async function saveSnapshot(snapshot) {
  await mkdir(dirname(OUTPUT), { recursive: true });
  // Write to a temporary file first so a half-written file is never published.
  await writeFile(
    `${OUTPUT}.tmp`,
    `${JSON.stringify(snapshot, null, 2)}
`,
  );
  await rename(`${OUTPUT}.tmp`, OUTPUT);
}

/** Copies the reviews file the live site already serves, when Google can't be reached. */
async function keepPublishedCopy() {
  const url = process.env.REVIEWS_PUBLISHED_URL?.trim();
  if (!url) return;
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    const isJson = response.headers.get("content-type")?.includes("json");
    const snapshot = response.ok && isJson ? await response.json() : undefined;
    if (!Array.isArray(snapshot?.reviews) || snapshot.reviews.length === 0) return;
    await saveSnapshot(snapshot);
    console.log(`Kept the ${snapshot.reviews.length} reviews already on the website.`);
  } catch {
    // Nothing published yet: the site uses its fallback.
  }
}

async function download() {
  const { access_token: accessToken } = await requestToken({
    client_id: values.GOOGLE_OAUTH_CLIENT_ID,
    client_secret: values.GOOGLE_OAUTH_CLIENT_SECRET,
    refresh_token: values.GOOGLE_OAUTH_REFRESH_TOKEN,
    grant_type: "refresh_token",
  });

  const locationName = locationId.slice(locationId.indexOf("locations/"));
  const location = await getJson(
    `https://mybusinessbusinessinformation.googleapis.com/v1/${locationName}?readMask=title,metadata`,
    accessToken,
  );

  const reviews = [];
  let summary = {};
  let pageToken = "";
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL(`https://mybusiness.googleapis.com/v4/${locationId}/reviews`);
    url.searchParams.set("pageSize", "50");
    url.searchParams.set("orderBy", "updateTime desc");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const body = await getJson(url, accessToken);
    summary = { averageRating: body.averageRating, totalReviewCount: body.totalReviewCount };
    reviews.push(...(body.reviews ?? []).map(pickReview));
    pageToken = body.nextPageToken ?? "";
    if (!pageToken) break;
  }

  return {
    version: 1,
    fetchedAt: new Date().toISOString(),
    location: {
      title: location.title,
      placeId: location.metadata?.placeId,
      mapsUri: location.metadata?.mapsUri,
      newReviewUri: location.metadata?.newReviewUri,
    },
    ...summary,
    reviews,
  };
}

try {
  const snapshot = await download();
  if (snapshot.reviews.length === 0) {
    console.warn("::warning::Google returned no reviews; keeping the published reviews file.");
    await keepPublishedCopy();
  } else {
    await saveSnapshot(snapshot);
    console.log(
      `Saved ${snapshot.reviews.length} Google reviews (${snapshot.averageRating ?? "?"} ★).`,
    );
  }
} catch (error) {
  // "::warning::" shows up in the GitHub Actions summary without failing the deploy.
  console.warn(`::warning::Could not download Google reviews: ${error.message}`);
  await keepPublishedCopy();
}
