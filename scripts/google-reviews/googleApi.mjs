// Shared helpers for the Google Business Profile scripts. Node 24, no packages needed.

export const SCOPE = "https://www.googleapis.com/auth/business.manage";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

/** Reads required environment variables, or returns the names that are missing. */
export function readEnv(names) {
  const values = {};
  const missing = [];
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) values[name] = value;
    else missing.push(name);
  }
  return { values, missing };
}

/** POSTs a form to Google's token endpoint and returns the JSON answer. */
export async function requestToken(fields) {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.access_token) {
    throw new Error(
      `Google refused the sign-in (${response.status} ${body.error ?? ""}: ${body.error_description ?? ""}).`,
    );
  }
  return body;
}

/** GETs a Google API URL with the access token and returns the JSON answer. */
export async function getJson(url, accessToken) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = body.error?.message ?? response.statusText;
    throw new Error(`${response.status} from ${new URL(url).hostname}: ${reason}`);
  }
  return body;
}

/** Every location the signed-in Google account manages: [{ account, location, title, ... }]. */
export async function listLocations(accessToken) {
  const { accounts = [] } = await getJson(
    "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
    accessToken,
  );
  const found = [];
  for (const account of accounts) {
    let pageToken = "";
    do {
      const url = new URL(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations`,
      );
      url.searchParams.set("readMask", "name,title,metadata");
      url.searchParams.set("pageSize", "100");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const page = await getJson(url, accessToken);
      for (const location of page.locations ?? []) {
        found.push({
          // "accounts/123/locations/456": what GOOGLE_BUSINESS_LOCATION needs.
          id: `${account.name}/${location.name}`,
          title: location.title,
          mapsUri: location.metadata?.mapsUri,
        });
      }
      pageToken = page.nextPageToken ?? "";
    } while (pageToken);
  }
  return found;
}
