# Official website

Everything visitors see at the website's address. Its page is `../index.html` (kept at the
project root so the website opens at `/`).

## Folders

| Folder                   | What's in it                                                                 |
| ------------------------ | ---------------------------------------------------------------------------- |
| `src/main.tsx`           | Starts the website and picks where data comes from (Supabase or built-in).   |
| `src/appRouter.tsx`      | The pages and their addresses (`/tour-packages`, `/offers`, …).              |
| `src/pages/`             | One file per page.                                                           |
| `src/components/`        | The parts of each page, grouped by page (home, tour-packages, booking, …).   |
| `src/hooks/`             | Loading data and small behaviours (slideshows, scroll effects).              |
| `src/data/content/`      | The website's own texts: contact details, menu, About Coron, booking terms.  |
| `src/data/repositories/` | Sending bookings by email, Google reviews, the built-in lists as a fallback. |
| `src/domain/`            | Booking rules: totals, private tour prices, form checks, the booking email.  |
| `src/lib/`               | Small helpers (carousel math, email links).                                  |
| `src/theme/`             | Light and dark mode: the switch button, the saved choice, the light colours. |
| `backend/`               | The PHP that emails the forms, served at `/api/`. See `backend/README.md`.   |
| `scripts/`               | Downloads the Google reviews (`npm run reviews:fetch`).                      |
| `docs/`                  | Setup guides, such as connecting Google reviews.                             |

Tour packages, private tour prices, offers and destinations are edited in the admin
dashboard. Their built-in lists, used until the database has its own, are in
`../shared/data/content/`.

## Light and dark mode

The round button in the header switches modes. The first visit follows the device setting; after a
click the choice is remembered. Dark mode is the original design. Light mode is in
`src/theme/theme.css`. Mark anything that sits on a photo or a dark banner with
`data-keep-colors` so it keeps its dark look in both modes.

Its own files are imported as `@website/…`; shared code as `@shared/…`.
