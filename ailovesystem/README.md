# AiLove System (booking forecast)

The booking management system: every website and walk-in booking in one place, with payments, a
calendar, a forecast, and printable tour reports, sales reports and vouchers.

- **Address:** `/ailovesystem/` on the live site, or
  `http://localhost:5173/ailovesystem/` with `npm run dev`. The old address
  `/ailovebookingforecast/` forwards there.
- **Sign-in:** the same admin account as the AiLove Command Center (`/ailovecommandcenter/`).
- **Data:** stored in the same Supabase project as the dashboard.

## One-time setup

1. Make sure `ailovecommandcenter/backend/schema.sql` has already been run (the website dashboard needs it too).
2. In Supabase, open **SQL Editor → New query**, paste all of `backend/schema.sql` and click
   **Run**. It should finish with "Success. No rows returned". Running it again later is safe and
   keeps all data.
3. Open `/ailovesystem/` and sign in.

From then on, every booking sent from the website is saved here automatically, with a reference
such as `AL2612-00042`. The guest sees the reference on the confirmation screen, and it is added
to the booking email.

## How the numbers work

- **Total:** tour price × passengers (or the group price for private tours) + additional charges −
  discounts.
- **Balance:** total − payments received. Refunds are subtracted, and voided payments are ignored.
- **Where they're calculated:** the database calculates both, in the `booking_overview` view. Every
  screen and report reads them from there, so the totals always agree.
- **Website booking prices:** the database prices website bookings itself, from the dashboard's
  price lists (or the built-in ones). Prices sent by the browser are ignored.

## Status colours

| Colour | Meaning                           |
| ------ | --------------------------------- |
| Green  | Fully paid                        |
| Yellow | Partial payment                   |
| Red    | Unpaid                            |
| Gold   | Tour completed and fully paid     |
| Pink   | Tour completed, balance still due |
| Grey   | Cancelled                         |

Payment status and tour status are stored separately, so marking a tour as completed never marks
it as paid. Cancelled bookings stay in the records but are left out of schedules, forecasts and
tour reports.

## Reports

- **Daily tour report:** tours by **tour date**. Today and tomorrow are one click away.
- **Daily sales report:** money by **payment date**, the day it was received. You can also view it
  by week or month, with a breakdown by payment method.
- **Voucher:** the customer's copy of the booking.

## Management only

The **Dashboard**, the **Daily sales report** and **Accounts** are grouped under **Management only**
in the sidebar and need the 6-digit manager PIN. The PIN is asked every time the area is opened;
moving between its pages stays unlocked, and leaving the area locks it again.

The PIN is checked in the database. Set it up by running `backend/managementpin.sql` in the
Supabase SQL Editor after `schema.sql`; the existing PIN keeps working.

**Owner accounts** are the only ones that can change the PIN (**Change PIN** at the top of the
Accounts page), add staff accounts and change anyone's access. They are the accounts that had both
AiLove Command Center and AiLove System access the first time `schema.sql` set them up, and they
are marked **Owner** on the Accounts page. Accounts created later are never owners, even with
access to both apps, and rerunning the SQL files does not add them. Other managers can still open
the Management only area and view the accounts list.

### Activity

**Management only → Activity** shows managers (accounts with AiLove Command Center + AiLove System access):

- **Security alerts:** after 3 wrong manager PINs in a row, the PIN screen pauses for 30 seconds
  and an alert names who tried. A red notice appears on every Management only page, and a badge on
  Activity, until a manager marks it as reviewed.
- **Who is online:** each staff member's status in the booking system and the website admin
  dashboard, and which page they are on. Both apps report every minute; online means active in the
  last 2 minutes.
- **Change log:** every booking created or edited (website and walk-in), payments, cancellations,
  website admin dashboard changes, account changes and security events, with who did it.

The code is in `src/management/activity/`.

### Import file

Each booking page has an **Import file** section. **+ Import file** attaches a **guest ID**, a
**payment receipt**, an **incidental receipt** or another document, in one of two ways:

- **📁 Import file:** a photo or PDF already on the computer or phone.
- **📷 Camera:** takes a photo with the phone or tablet camera.

Photos are reduced to at most 2000 pixels
before upload. Files are kept in a private Supabase bucket: only AiLove System accounts can open
them, through links that expire after 10 minutes. Removing a document asks for a reason, deletes the
file and keeps a record in the booking history.

Set up once: run `backend/importfile.sql` in the Supabase SQL Editor, **after** `backend/schema.sql`.

## Van transfers

The **Van transfers** page (below Calendar in the sidebar) is the schedule for arrivals (Busuanga Airport to town) and departures (town to the airport), shared (joiner) or private. Staff add transfers by hand with **+ Add van transfer**, and print the schedule for the driver.

Every transfer is linked to the guest folio when the guest also booked a tour. When it is saved, the system looks for a tour booking with the same phone number or email. If the tour booking comes in later, the transfer is linked then. Staff can also choose the booking themselves or mark the transfer as van only. Linked transfers show in the **Van transfers** section of the booking page and in its history.

To charge for a van, open the booking and choose **Additional charges → Van transfer**, or fill in **Van fare** when adding a transfer from the booking page. The fare is added to the booking total and the transfer goes on the schedule. Removing the fare cancels the transfer, and cancelling the transfer removes the fare. Rentals, purchases, requests and discounts are added the same way, from **Additional charges** on the booking page.

Set up once: run `backend/vantransfer.sql` in the Supabase SQL Editor, **after** `backend/schema.sql`.
The code is in `src/importfile/`.

### Staff accounts

**Management only → Accounts** creates staff accounts with one of three kinds of access:

- **AiLove System only:** bookings, calendar, forecast, reports and payments.
- **AiLove Command Center only:** edits the website (tour packages, prices, offers, destinations,
  reviews). Cannot sign in to the AiLove System.
- **AiLove Command Center + AiLove System:** both apps. These people are managers: they can create
  accounts, change access and see Activity.

Accounts that existed before this choice was added keep both apps. Nobody can change their own
access, and there is always at least one manager. The code is in
`src/management/accounts/`.

Managers create every staff account on the Accounts page; nobody needs to open Supabase for it.
The page records an invitation for the email and then signs the person up. The database refuses
any sign-up without an invitation, and gives an invited sign-in its access straight away. Two
one-time settings in Supabase, under **Authentication → Sign In / Providers → User Signups**:

- **Allow new users to sign up: on.** Needed for the Accounts page to create sign-ins. Strangers
  still cannot sign up, because the database only accepts invited emails. (This also means users
  added from Supabase's own **Add user** button are refused; use the Accounts page instead.)
- **Confirm email: off**, unless you set up your own email sender (SMTP). Supabase's built-in
  sender only delivers to a few addresses, so confirmation emails would fail.

## Payments

- **Methods:** Cash, GCash, Bank transfer and Card. Payments are recorded by hand for now; online
  payments are not connected yet.
- **Deposits:** the first payment of a booking is saved as its deposit.
- **Mistakes:** payments are never deleted. A payment entered by mistake is **voided** with a
  reason, and it stays visible in the booking history.

## Safety rules enforced by the database

- **Who can see it:** only admins can read bookings. Visitors can only submit the booking form.
- **How changes are made:** every change goes through the functions in `backend/schema.sql`, which
  validate the data and write the booking history.
- **Duplicates:** a double click or a retry never saves a booking or a payment twice. The same
  person booking the same tour again within 15 minutes is treated as the same booking.
- **Payment limits:** payments above the remaining balance, future payment dates, and payments on
  cancelled bookings are refused.

## Folder layout

- `backend/schema.sql`: tables, the `booking_overview` view, and the database functions.
- `src/domain/`: status colours, dashboard, forecast and report calculations (unit tested).
- `src/data/`: reading and writing Supabase.
- `src/pages/`: Dashboard, Calendar, Forecast, Bookings, booking details and form, reports, and
  voucher.
