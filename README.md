# AiLove Travel and Tours

The official website, the AiLove Command Center and the AiLove System. Each lives in its own
folder, with everything that belongs to it.

## Where things are

| Folder                 | What's in it                                                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `website/`             | **The official website**. See [`website/README.md`](website/README.md).                                                                                                          |
| `website/src/`         | Every page visitors see. Light and dark mode live in `website/src/theme/`.                                                                                                       |
| `website/backend/`     | The PHP that emails the booking and contact forms (served at `/api/`).                                                                                                           |
| `website/scripts/`     | The Google reviews download (`npm run reviews:fetch`).                                                                                                                           |
| `website/docs/`        | Guides, such as setting up the Google reviews.                                                                                                                                   |
| `ailovecommandcenter/` | **The AiLove Command Center** at `/ailovecommandcenter/`: packages, prices, offers, destinations, reviews. See [`ailovecommandcenter/README.md`](ailovecommandcenter/README.md). |
| `ailovesystem/`        | **The AiLove System** at `/ailovesystem/`: bookings, calendar, van transfers, reports. See [`ailovesystem/README.md`](ailovesystem/README.md).                                   |
| `shared/`              | Code all three use: data types, reading from Supabase, buttons and form fields, styles. See [`shared/README.md`](shared/README.md).                                              |
| `public/`              | Photos, videos and the Hostinger server rules (`.htaccess`), copied as-is.                                                                                                       |
| `index.html`           | The website's front page. It has to stay here so the website opens at `/`.                                                                                                       |

Each app folder has its `index.html` (the page), `src/` (the code) and `backend/` (the database setup).

Imports use short names: `@website/…`, `@admin/…` (the Command Center), `@forecast/…` (the AiLove
System) and `@shared/…`. Anything more than one app needs lives in `shared/`.

## Commands

| Command         | What it does                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`   | Runs the website at <http://localhost:5173> the AiLove Command Center at `/ailovecommandcenter/` and the AiLove System at `/ailovesystem/`. |
| `npm run build` | Checks the code and builds both into `dist/`.                                                                                               |
| `npm test`      | Runs the tests.                                                                                                                             |
| `npm run lint`  | Checks code style.                                                                                                                          |

Publishing: pushes to `main` update the GitHub Pages preview; the `live` branch deploys to
Hostinger (see `.github/workflows/`).
