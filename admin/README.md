# Admin dashboard

The owner's dashboard, opened at **/admin/** (locally <http://localhost:5173/admin/>). It is
a separate page from the website: visitors never download this code.

From here the owner can:

- **Tour packages**: add, edit, delete and reorder the joiner tours (price, stops,
  description, badge, photos).
- **Private tour prices**: change each private tour's per-person price for every group size,
  add or delete tours, and set the "best value" badge.
- **Review screenshots**: upload screenshots of real Google reviews. They appear as cards
  on the home page review ring.

Its data lives in Supabase: see [`../admin-backend/README.md`](../admin-backend/README.md)
for the one-time setup. Without the Supabase settings the page explains what's missing.

## Folders

| Folder            | What's in it                                                   |
| ----------------- | -------------------------------------------------------------- |
| `index.html`      | The dashboard page (built to `dist/admin/index.html`).         |
| `src/main.tsx`    | Starts the dashboard and connects it to Supabase.              |
| `src/components/` | Sign-in, the tabs, and one panel per thing the owner can edit. |
| `src/data/`       | Sign-in, uploads and saving, through Supabase.                 |
| `src/lib/`        | Form checks, image resizing and small helpers (with tests).    |

It reuses the website's look and building blocks from `../src` (imported as `@/…`); its
own files are imported as `@admin/…`.
