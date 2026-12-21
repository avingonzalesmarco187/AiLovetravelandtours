# AiLove Travel and Tours

The official website and the owner's admin dashboard. Each has its own folder.

## Where things are

| Folder             | What's in it                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `website/`         | **The official website**: every page visitors see. See [`website/README.md`](website/README.md).                                             |
| `website/backend/` | The PHP that emails the booking and contact forms (served at `/api/`).                                                                       |
| `admin/`           | **The AiLove Command Center** at `/ailovecommandcenter/`: edit packages, prices, offers, destinations, reviews. See [`admin/README.md`](admin/README.md). |
| `admin/backend/`   | The Supabase database setup (`schema.sql`) the dashboard saves into.                                                                         |
| `shared/`          | Code both use: data types, reading from Supabase, buttons and form fields, styles. See [`shared/README.md`](shared/README.md).               |
| `public/`          | Photos, videos and the Hostinger server rules (`.htaccess`), copied as-is.                                                                   |
| `scripts/`         | The Google reviews download (`npm run reviews:fetch`).                                                                                       |
| `docs/`            | Extra guides.                                                                                                                                |
| `index.html`       | The website's page. It stays here so the website opens at `/`.                                                                               |

Imports use the folder names: `@website/…`, `@admin/…` and `@shared/…`. The website and
the dashboard never import from each other; anything both need lives in `shared/`.

## Commands

| Command         | What it does                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`   | Runs the website at <http://localhost:5173> the AiLove Command Center at `/ailovecommandcenter/` and the AiLove System at `/ailovesystem/`. |
| `npm run build` | Checks the code and builds both into `dist/`.                                                                                  |
| `npm test`      | Runs the tests.                                                                                                                |
| `npm run lint`  | Checks code style.                                                                                                             |

Publishing: pushes to `main` update the GitHub Pages preview; the `live` branch deploys to
Hostinger (see `.github/workflows/`).
