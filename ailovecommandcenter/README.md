# Admin dashboard

The owner's AiLove Command Center, opened at **/ailovecommandcenter/** (locally <http://localhost:5173/ailovecommandcenter/>). It is
a separate page from the website: visitors never download this code.

From here the owner can:

- **Tour packages**: add, edit, delete and reorder the joiner tours (price, stops,
  description, badge, photos).
- **Private tour prices**: add, edit, delete and reorder private tours, with a per-person
  price for every group size and the "best value" badge.
- **Offers**: vans, ferry tickets and extra services on the Offers page.
- **Destinations**: the places on the Destinations page (photo, description, highlights).
- **Review screenshots**: upload screenshots of real Google reviews. They appear as cards
  on the home page review ring.

Its data lives in Supabase: see [`backend/README.md`](backend/README.md)
for the one-time setup. Without the Supabase settings the page explains what's missing.

## Folders

| Folder                   | What's in it                                                   |
| ------------------------ | -------------------------------------------------------------- |
| `../ailovecommandcenter/index.html` | The dashboard page (built to `dist/ailovecommandcenter/index.html`).      |
| `src/main.tsx`           | Starts the dashboard and connects it to Supabase.              |
| `src/components/`        | Sign-in, the tabs, and one panel per thing the owner can edit. |
| `src/data/`              | Sign-in, uploads and saving, through Supabase.                 |
| `src/lib/`               | Form checks, image resizing and small helpers (with tests).    |
| `src/domain/`            | What the dashboard needs from its data sources.                |
| `backend/`               | The Supabase database setup (`schema.sql`) and how to run it.  |

It reuses the website's look and building blocks from `../shared` (imported as
`@shared/…`); its own files are imported as `@admin/…`.
