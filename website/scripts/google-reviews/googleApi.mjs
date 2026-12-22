/* Helpers for the Google Business Profile scripts. Plain Node 24 with no dependencies. */

export const SCOPE = "https://www.googleapis.com/auth/business.manage";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

/* Reads the required environment variables and reports any that are missing. */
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

/* Posts a form to Google's token endpoint and returns the JSON response. */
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

/* Requests a Google API URL with the access token and returns the JSON response. */
export async function getJson(url, accessToken) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = body.error?.message ?? response.statusText;
    throw new Error(`${response.status} from ${new URL(url).hostname}: ${reason}`);
  }
  return body;
}

/* All locations managed by this Google account. */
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
          /*
            Format: accounts/123/locations/456, which is the value GOOGLE_BUSINESS_LOCATION expects.
          */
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
