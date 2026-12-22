# Showing every Google review on the website

The "Customer Reviews" panel on the home page shows **all** reviews of the AiLove Travel & Tours
Google listing. The rating summary, the 3D review ring and the "See all reviews" window all use
them.

## How it works

1. Every day at 6:00 AM (Philippine time), and on every push to `live`, the **Deploy to
   Hostinger** workflow runs `npm run reviews:fetch`.
2. That script signs in to Google **as the listing owner**, using the secrets below. It
   downloads every review from the Google Business Profile API into
   `public/data/google-reviews.json`.
3. The site is built and uploaded. Visitors' browsers read that file and need no API key.

If something is missing or Google is down, the site never breaks:

| Situation                  | What visitors see                                    |
| -------------------------- | ---------------------------------------------------- |
| Reviews file downloaded    | All reviews, rating bars, filters                    |
| Google down on a given day | Yesterday's reviews (the published copy is kept)     |
| No review secrets yet      | The reviews copied into `googleReviews.ts`           |
| Nothing set up             | "Loved by travelers on Google" + link to the listing |

## One-time setup (owner of the Google listing)

You only need to do this once. It takes about 20 minutes, plus Google's approval time.

### 1. Google Cloud project

1. Go to <https://console.cloud.google.com/> and create a project, e.g. "AiLove website".
2. **Request Business Profile API access.** Google gives new projects a quota of 0 until
   you apply. Use the "GBP API contact form", choose _Application for Basic API Access_,
   and enter the project number from the Cloud dashboard. Approval usually takes a few days.
   Instructions: <https://developers.google.com/my-business/content/prereqs>.
3. Once approved, under **APIs & Services → Library**, enable all three:
   - My Business Account Management API
   - My Business Business Information API
   - Google My Business API

### 2. Sign-in app (OAuth)

1. **APIs & Services → OAuth consent screen**: choose _External_, fill in the app name and
   your email, and add yourself as a test user.
2. Then **Publish app** ("In production"). If you leave it in _Testing_, Google expires the
   sign-in after 7 days and the daily download stops. The "unverified app" warning you see
   when signing in yourself is expected; click _Advanced → Continue_.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**, type
   **Desktop app**. Copy the client ID and client secret.

### 3. Get the sign-in token

On your computer, in the project folder:

1. Put the two values in `.env.local`. This file is never committed:
   ```
   GOOGLE_OAUTH_CLIENT_ID=…
   GOOGLE_OAUTH_CLIENT_SECRET=…
   ```
2. Run `npm run reviews:authorize`, open the link it prints, and sign in with the
   **Google account that owns the listing**.
3. It saves `GOOGLE_OAUTH_REFRESH_TOKEN` and your `GOOGLE_BUSINESS_LOCATION`
   (`accounts/…/locations/…`) straight into `.env.local`, so the token never needs copying from
   the screen. If your account manages several listings, it lists them and you add the AiLove one.

Keep these values private. Don't paste them in chats or commit them.

### 4. Save them in GitHub

Go to **Repository → Settings → Secrets and variables → Actions → New repository secret**
and add:

| Secret                       | Value       |
| ---------------------------- | ----------- |
| `GOOGLE_OAUTH_CLIENT_ID`     | from step 2 |
| `GOOGLE_OAUTH_CLIENT_SECRET` | from step 2 |
| `GOOGLE_OAUTH_REFRESH_TOKEN` | from step 3 |
| `GOOGLE_BUSINESS_LOCATION`   | from step 3 |

Then **Actions → Deploy to Hostinger → Run workflow** to publish the reviews right away.
After that, the workflow updates them every morning.

### Try it on your computer

With all four values in `.env.local`, run `npm run reviews:fetch` and then `npm run dev`.
The review ring and the "See all reviews" window then show every review.

## Troubleshooting

- **"quota" / 429 / "has not been used in project"**: the API access from step 1.2 is not
  approved yet, or the three APIs are not enabled.
- **`invalid_grant`**: the sign-in expired or was revoked. Make sure the consent screen is
  _In production_, run `npm run reviews:authorize` again, and update
  `GOOGLE_OAUTH_REFRESH_TOKEN`.
- **The workflow log shows "Skipping Google reviews download"**: one of the four secrets is
  missing.
