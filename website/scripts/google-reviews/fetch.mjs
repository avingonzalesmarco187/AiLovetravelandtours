/*
  Downloads every Google review into public/data/google-reviews.json for the website. The deploy
  workflow runs this daily (see .github/workflows/deploy.yml).

    npm run reviews:fetch

  Requires GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN and
  GOOGLE_BUSINESS_LOCATION (accounts/.../locations/...). See website/docs/google-reviews.md.

  This script never fails the build. Without the secrets it writes nothing, and the site uses the
  reviews in website/src/data/content/googleReviews.ts. If Google cannot be reached, it reuses the
  file already published on the live site (REVIEWS_PUBLISHED_URL) so the reviews stay available.
*/
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getJson, readEnv, requestToken } from "./googleApi.mjs";

/* Must match REVIEWS_SNAPSHOT_PATH in website/src/data/repositories/parseReviewsSnapshot.ts. */
const OUTPUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../public/data/google-reviews.json",
);
const MAX_PAGES = 40; /* 50 reviews per page. The limit prevents an endless paging loop. */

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

/* Keeps only the fields the site displays. */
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
  /* Writes to a temporary file first so a partially written file is never published. */
  await writeFile(
    `${OUTPUT}.tmp`,
    `${JSON.stringify(snapshot, null, 2)}
`,
  );
  await rename(`${OUTPUT}.tmp`, OUTPUT);
}

/* Google cannot be reached, so the reviews file from the live site is reused. */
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
  /* ::warning:: appears in the Actions summary without failing the deploy. */
  console.warn(`::warning::Could not download Google reviews: ${error.message}`);
  await keepPublishedCopy();
}
