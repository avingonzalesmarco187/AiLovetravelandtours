# AiLove Booking Forecast

The booking management system: every website and walk-in booking in one place, with payments, a
calendar, a forecast, and printable tour reports, sales reports and vouchers.

- **Address:** `/ailovebookingforecast/` on the live site, or
  `http://localhost:5173/ailovebookingforecast/` with `npm run dev`.
- **Sign-in:** the same admin account as the website dashboard (`/admin/`).
- **Data:** stored in the same Supabase project as the dashboard.

## One-time setup

1. Make sure `admin/backend/schema.sql` has already been run (the website dashboard needs it too).
2. In Supabase, open **SQL Editor → New query**, paste all of `backend/schema.sql` and click
   **Run**. It should finish with "Success. No rows returned". Running it again later is safe and
   keeps all data.
3. Open `/ailovebookingforecast/` and sign in.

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
- **Printing:** use the **Print** button. In the print dialog, choose "Save as PDF" to send the
  report or voucher by email.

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
