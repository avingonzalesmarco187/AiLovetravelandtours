# AiLove Command Center — redesign build guide

This folder holds the approved redesign of the Web Admin dashboard (`/webadmin/…`), **one page per screen**, each in a desktop and a phone version. Use it to rebuild the admin UI in this repo **without changing what the admin does**: same Supabase data, same services, same save/delete/reorder logic. Only the look and layout change.

- `pages/NN-<page>.desktop.html`: the screen at 1440 px wide
- `pages/NN-<page>.mobile.html`: the same screen at 390 px wide

Open each HTML file in a browser to see the target. Each one is static: the markup shows one representative state. Picture boxes (dark gradient rectangles labelled "Photo") stand for the real uploaded images.

## Pages and where they live in the code

| # | Page (file prefix) | Route / component today | What changes |
|---|---|---|---|
| 01 | `01-sign-in` | `ailovecommandcenter/src/components/AdminLogin.tsx` | Split screen: brand photo left, form right (stacked on phones). Email, Password with show/hide button, gold **Sign in**. |
| 02 | `02-tour-packages` | `TourPackagesPanel.tsx` at `/webadmin/tour-packages` | New app shell (sidebar + top bar), 4 stat cards, filter chips, table in website order. Rows become cards on phones. |
| 03 | `03-edit-package` | `TourPackageForm.tsx` (today a `Modal`) | Desktop: the form opens as a **side panel beside the table** instead of a modal. Phone: full-screen page with a fixed Cancel / Save bar. Sections: Basics, Schedule, Stops, Photos. |
| 04 | `04-private-tour-prices` | `PrivateRatesPanel.tsx`, `PrivateRateForm.tsx` | Table with one column per group size (1, 2–3, 4–5, 6–8, 9–10 pax). The 9–10 price is the "From" price on the site. Side-panel editor with 5 price inputs and a "Best value" switch. |
| 05 | `05-offers` | `OffersPanel.tsx`, `OfferForm.tsx` | Three grouped cards: Van transportation, Ferry tickets, Extra services, each with its own **+ Add**. An empty group is hidden on the website (keep that note). |
| 06 | `06-destinations` | `DestinationsPanel.tsx`, `DestinationForm.tsx` | Card grid (photo, name, description, highlight tags, order number) with move up/down, Edit, Delete. |
| 07 | `07-review-screenshots` | `ReviewScreenshotsPanel.tsx` | Upload card with a drop zone at the top, then a grid of portrait screenshot cards (Edit details, Delete). Newest first. |

Keep every existing behaviour: `useEditableList`, reorder up/down, delete confirmations, "Copy the website's built-in items" empty states, loading and error states (`LoadingState`, `ErrorState`, `EmptyState`), `AdminNotice` messages, presence heartbeat, sign out, "View website".

## App shell (every page except sign-in)

- **Sidebar** (`<aside>`, 260 px, background `#0E0D0A`, right border `rgba(212,175,55,0.14)`)
  - Logo (round, 44 px) + "AiLove" (Playfair 20 px, `#F0D98C`) + "COMMAND CENTER" (10 px, tracking 0.22em, `#A99F8A`).
  - Label "WEBSITE CONTENT", then one link per tab from `ADMIN_TABS`, each with icon, label, hint (the existing `TABS` hints in `AdminDashboard.tsx`) and an item count badge.
  - Active link: gold gradient background `linear-gradient(135deg, rgba(230,200,107,0.16), rgba(212,175,55,0.06))`, border `rgba(212,175,55,0.35)`, icon tile filled with `linear-gradient(135deg, #E6C86B, #A8862A)`. Keep `role="tablist"` keyboard support (arrow keys) and `aria-current="page"`.
  - Bottom: "View website" (outline button), then the admin card (initial, "Admin", email, Sign out icon button).
- **Top bar**: breadcrumb "Command Center / <page>", search field (filters the current list), green status pill "Changes go live instantly".
- **Content**: page title (Playfair 34 px; last word italic `#E6C86B`), one-line description (the existing panel descriptions), primary gold button on the right.

## Design tokens (match the existing Tailwind theme)

| Token | Value | Existing theme name |
|---|---|---|
| Page background | `#0B0A08` | `ink` |
| Panel | `#110F0C` / `#14120E` | `ink-2` |
| Raised card | `#1D1A14` | `ink-3` |
| Sidebar | `#0E0D0A` | (new) |
| Gold | `#D4AF37` | `gold` |
| Gold light | `#F0D98C` | `gold-light` |
| Gold soft | `#E6C86B` | `gold-soft` |
| Gold dark | `#A8862A` | `gold-dark` |
| Gold muted (labels) | `#C9A24C` | `gold-muted` |
| Text | `#F7F1E3` | `cream` |
| Secondary text | `#DCD4C1` | `parchment` |
| Muted text | `#A99F8A` | `muted` |
| Faint text / icons | `#8C8576`, `#6E685C` | (new) |
| Lines | `#33301F` (inputs), `#262318` (dividers), `#1F1C15` (row lines) | `hairline` |
| Card border | `rgba(212,175,55,0.16)`; active `0.35–0.5` | `gold/16`, `gold/35` |
| Live status | `#4ADE80` dot, text `#86EFAC` | (new) |
| Danger | `#F87171`; Best Seller badge `linear-gradient(135deg, #B3121B, #7D0C12)` | existing badge |

- **Primary button**: `linear-gradient(135deg, #E6C86B, #D4AF37 50%, #A8862A)`, text `#0B0A08`, 600 weight, pill radius, min-height 46 px, shadow `0 8px 28px rgba(212,175,55,0.28)`.
- **Secondary button**: border `rgba(212,175,55,0.5)`, background `rgba(212,175,55,0.08)`, text `#F0D98C`, radius 10 px, min-height 40 px.
- **Icon button**: 36 px square, radius 10 px, border `#33301F`, transparent.
- **Input**: min-height 44 px, radius 12 px, border `#33301F`, background `#0F0E0B`, text 14 px; label above in 12 px `#A99F8A`.
- **Section label** (inside forms): 11 px, 600, tracking 0.18em, uppercase, `#C9A24C`.
- **Radius**: cards 16–20 px, inputs 12 px, chips pill.
- **Fonts**: Playfair Display (titles, prices, numbers), Poppins (everything else). Both are already loaded by the site.
- **Icons**: simple 1.8 px stroke line icons (box, users, tag, map-pin, image, search, plus, edit, trash, grip, arrows, external link, sign out). Use the project's icon approach; no emoji in the admin.

## Responsive rules

- **≥ 1024 px**: sidebar + content side by side. Edit forms open as a side panel (`max-width: 400px`) next to the list; the list shrinks, it does not hide.
- **640–1023 px**: sidebar collapses to a top bar (logo + menu button) with the section tabs in a horizontal scroll row. Edit panel becomes a full-width sheet.
- **< 640 px** (see the `.mobile.html` files):
  - Tables become cards (photo, number, name, badge, meta line, price, then a row of 44 px buttons: up, down, Edit, delete).
  - The primary action moves to a fixed bottom bar ("View website" icon + gold "+ Add …").
  - Edit screens are full-page with a fixed Cancel / **Save changes** bar.
- All touch targets ≥ 44 px on phones. Wide tables sit in an `overflow-x: auto` box as a fallback.

## Per-page details

### 01 Sign in
Fields come from `AdminLogin.tsx` (Email, Password, Sign in). Add a show/hide password button with `aria-label="Show password"`. Footer note: "Only staff accounts can sign in. Every change goes live on the website." Keep current error handling.

### 02 Tour packages
- Stat cards: Packages (count), Lowest price, Highest price, With a badge. Compute from the loaded list.
- Filter chips by duration: All, Full day, Half day, Evening & sunrise (derive from the package's duration text). Chips show counts.
- Table columns: Order (grip + number), Package (thumb 64×44, name, badge, "duration · N stops"), Pick-up, Price, Actions (Edit icon + "⋯" menu holding Move up, Move down, Delete).
- Footer line: "12 packages · the first one shows first on the website".

### 03 Add / edit package
Same fields as `TourPackageForm.tsx`, regrouped:
- **Basics**: Package name, Price per person (₱), Badge (optional)
- **Schedule**: Duration, Pick-up time, Description
- **Stops**: list with drag handle, number, remove ×, plus "+ Add stop" (still saved as one per line)
- **Photos**: 3-column thumbnails with captions, move/remove, "+ Add photos" (JPG, PNG or WebP; big photos resized automatically)
- Footer: Delete (red, left), Cancel, **Save changes**. The row being edited is highlighted in the table (gold left bar).

### 04 Private tour prices
Columns: #, Private tour (+ "★ Best value" tag), 1 pax, 2–3, 4–5, 6–8, 9–10 (gold, bold), edit. The best-value row is highlighted. Editor: Tour name, five prices in a 2-column grid, "Mark as Best value" switch, Delete / Cancel / Save.

### 05 Offers
Group cards in this order: Van transportation ("Airport ↔ Coron Town transfers"), Ferry tickets ("Ferry routes"), Extra services ("Hotel booking, massage, rentals…"). Rows: grip, photo, title (+ badge such as "Private Service"), route/description line, price + unit when the offer has one, then up, down, Edit, delete.

### 06 Destinations
Card grid `repeat(auto-fill, minmax(260px, 1fr))`: 16:9 photo with order number, name, description, highlight tags, then up, down, Edit, delete.

### 07 Review screenshots
Top card: title "Add a review screenshot", the existing guidance text, dashed drop zone with "Upload screenshot". Then "Newest first…" note and a grid of 3:4 screenshot cards with "Edit details" and delete.

## Accessibility
Real `<button>`, `<a>`, `<label>` + `<input>` everywhere; `aria-label` on every icon-only button (e.g. "Move Coron Island Tour A up", matching today's labels). Text contrast ≥ 4.5:1 on the dark panels (the muted greys above pass on `#110F0C`). Keep visible focus rings (gold outline).
