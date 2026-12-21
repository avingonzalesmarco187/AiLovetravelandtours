# Admin backend (Supabase)

The backend of the admin dashboard (`admin/`, opened at **/ailovecommandcenter/** on the website). It is
a free Supabase project: a Postgres database, image storage and sign-in. There is no server of
our own to run.

| File         | What it is                                                            |
| ------------ | --------------------------------------------------------------------- |
| `schema.sql` | Tables, security rules and the image bucket. Run it once in Supabase. |

What it stores:

- **tour_packages**: the joiner tours on the Tour Packages page (price, stops, photos…).
- **private_tour_rates**: the private tour prices for each group size.
- **offers**: the vans, ferry tickets and extra services on the Offers page.
- **destinations**: the places on the Destinations page (photo, description, highlights).
- **review_screenshots**: screenshots of Google reviews shown on the home page review ring.
- **site-images** (storage bucket): photos and screenshots uploaded in the dashboard.

Security is enforced by the database itself (row-level security): anyone can read, but
only accounts listed in `public.admins` can add, change or delete anything or upload images.

## One-time setup (about 10 minutes, free)

1. **Create the project.** Go to <https://supabase.com>, sign up, then **New project**.
   Pick a region close to the Philippines (e.g. Singapore) and save the database password
   somewhere safe (you won't need it for the website).
2. **Create the tables.** In the project: **SQL Editor → New query**, paste everything from
   `schema.sql`, press **Run**. It should end with "Success. No rows returned".
3. **Turn off public sign-ups**, so strangers can't create accounts:
   **Authentication → Sign In / Providers → Email**: keep Email on, turn **off**
   "Allow new users to sign up". Once the AiLove System is installed
   ([ailovebookingforecast/README.md](../../ailovebookingforecast/README.md)), turn it back on:
   its database then only accepts sign-ups invited from its Accounts page, which is where all
   later staff accounts are created.
4. **Create your admin login.** **Authentication → Users → Add user → Create new user**:
   your email and a strong password, tick "Auto Confirm User".
5. **Make that user an admin.** Back in the **SQL Editor**, run (with your email):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com'
   on conflict do nothing;
   ```

6. **Connect the website.** **Project Settings → API** (or **Data API**) shows the
   **Project URL** and the **anon / publishable key**. Never use the `service_role` /
   secret key: it bypasses every rule.
   - On your computer: put them in `.env.local` (see `.env.example`):

     ```
     VITE_SUPABASE_URL=https://xxxx.supabase.co
     VITE_SUPABASE_ANON_KEY=eyJ...
     ```

     then restart `npm run dev` and open <http://localhost:5173/ailovecommandcenter/>.

   - For the live website: GitHub → the repository → **Settings → Secrets and variables →
     Actions → New repository secret**: `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

7. **Copy the current content in.** Sign in to the dashboard. The Tour packages and
   Private tour prices tabs each offer **"Copy the website's … here"**: press both. From then
   on, what you save in the dashboard is what the website shows.

Until step 7 the website keeps showing its built-in packages and prices, so nothing
disappears while you set things up.

## Day to day

- Changes show on the website **immediately**: no rebuild or deploy needed.
- Uploaded photos are resized in the browser first (to save space: the free plan has 1 GB
  of storage and 500 MB of database).
- Free Supabase projects pause after a week with no visits at all. Normal website traffic
  keeps it awake; if it ever pauses, press **Restore** in the Supabase dashboard.

## Adding another admin

Create their user (step 4), then run the `insert into public.admins` query (step 5) with
their email. To remove someone: `delete from public.admins where user_id = (select id from
auth.users where email = 'them@example.com');`
