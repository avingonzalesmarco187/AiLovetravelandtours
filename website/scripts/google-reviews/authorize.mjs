/*
  One-time Google sign-in that allows the build to download all reviews. The full guide is in
  website/docs/google-reviews.md.

    npm run reviews:authorize

  Requires GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET, set in .env.local or in the shell.
  The script opens Google's sign-in page; sign in with the account that owns the business listing.
  It then prints GOOGLE_OAUTH_REFRESH_TOKEN and GOOGLE_BUSINESS_LOCATION for the GitHub secrets. No
  data is sent anywhere other than Google.
*/
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { listLocations, readEnv, requestToken, SCOPE } from "./googleApi.mjs";

const { values, missing } = readEnv(["GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET"]);
if (missing.length > 0) {
  console.error(
    `Missing ${missing.join(" and ")}. Add them to .env.local first (see website/docs/google-reviews.md).`,
  );
  process.exit(1);
}

const state = randomBytes(16).toString("hex");

const server = createServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const redirectUri = `http://127.0.0.1:${server.address().port}`;

const consentUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
consentUrl.search = new URLSearchParams({
  client_id: values.GOOGLE_OAUTH_CLIENT_ID,
  redirect_uri: redirectUri,
  response_type: "code",
  scope: SCOPE,
  access_type: "offline",
  /* Always show the consent screen. Without it, Google does not return a refresh token. */
  prompt: "consent",
  state,
}).toString();

console.log(
  "\nOpen this link, sign in with the Google account that owns the listing, and allow access:\n",
);
console.log(consentUrl.toString());
console.log("\nWaiting for Google…");

const code = await new Promise((resolve, reject) => {
  server.on("request", (request, response) => {
    const params = new URL(request.url ?? "/", redirectUri).searchParams;
    if (!params.has("code") && !params.has("error")) {
      response.writeHead(404).end();
      return;
    }
    const isValid = params.get("state") === state && params.has("code");
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(
      isValid
        ? "<h2>Done. You can close this tab and go back to the terminal.</h2>"
        : "<h2>Sign-in was cancelled or failed. Check the terminal.</h2>",
    );
    server.close();
    if (isValid) resolve(params.get("code"));
    else reject(new Error(`Google sign-in failed: ${params.get("error") ?? "unexpected answer"}`));
  });
});

const tokens = await requestToken({
  code,
  client_id: values.GOOGLE_OAUTH_CLIENT_ID,
  client_secret: values.GOOGLE_OAUTH_CLIENT_SECRET,
  redirect_uri: redirectUri,
  grant_type: "authorization_code",
});

if (!tokens.refresh_token) {
  console.error(
    "Google did not return a refresh token. Remove the app's access at https://myaccount.google.com/permissions and run this again.",
  );
  process.exit(1);
}

/*
  Writes a value into .env.local, replacing the line if it is already there. Saving it directly avoids
  copy mistakes when a long token wraps onto two lines in the terminal, and keeps it off the screen.
*/
function saveToEnvLocal(key, value) {
  let text = "";
  try {
    text = readFileSync(".env.local", "utf8");
  } catch {
    /* No .env.local yet: it is created. */
  }
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  text = pattern.test(text)
    ? text.replace(pattern, line)
    : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${line}\n`;
  writeFileSync(".env.local", text);
}

saveToEnvLocal("GOOGLE_OAUTH_REFRESH_TOKEN", tokens.refresh_token);
console.log("\nSigned in. GOOGLE_OAUTH_REFRESH_TOKEN was saved in .env.local.");

try {
  const locations = await listLocations(tokens.access_token);
  if (locations.length === 0) {
    console.log(
      "\nThis Google account manages no business listings. Sign in with the owner account.",
    );
  } else if (locations.length === 1) {
    saveToEnvLocal("GOOGLE_BUSINESS_LOCATION", locations[0].id);
    console.log(
      `GOOGLE_BUSINESS_LOCATION was saved in .env.local (${locations[0].title ?? locations[0].id}).`,
    );
  } else {
    console.log(
      "\nGOOGLE_BUSINESS_LOCATION = one of these (the AiLove listing). Add it to .env.local:",
    );
    for (const location of locations) {
      console.log(`  ${location.id}    ${location.title ?? ""}  ${location.mapsUri ?? ""}`);
    }
  }
} catch (error) {
  console.log(`\nCould not list your listings yet: ${error.message}`);
  console.log(
    "If it says the quota is 0, Google has not approved API access yet (see website/docs/google-reviews.md).",
  );
}

console.log(
  "\nFor the daily update, copy all four GOOGLE_ values from .env.local into GitHub secrets\n(Settings → Secrets and variables → Actions). Never commit .env.local.\n",
);
