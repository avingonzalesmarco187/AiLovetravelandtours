import { Link, useParams } from "react-router";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { Letterhead } from "@forecast/components/Letterhead";
import { PrintBar } from "@forecast/components/PrintBar";
import { StatusBadge } from "@forecast/components/StatusBadge";
import { PAPER, PAPER_TABLE, PANEL, SMALL_BUTTON } from "@forecast/components/styles";
import { useBooking } from "@forecast/data/BookingDataContext";
import { foodAllergy } from "@forecast/domain/websiteDetails";
import { formatDate, formatDateTime, manilaDate } from "@forecast/lib/dates";
import { formatMoney } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";

/* Customer copy of the booking, the official confirmation to print or save as PDF. */
export function VoucherPage() {
  const { reference } = useParams();
  const booking = useBooking(reference);

  if (!booking) {
    return (
      <div className={PANEL}>
        <p className="text-sm text-parchment">Booking {reference} could not be found.</p>
        <Link to={PATHS.bookings} className={`${SMALL_BUTTON} mt-3`}>
          Back to bookings
        </Link>
      </div>
    );
  }

  const allergy = foodAllergy(booking.details);
  const isCancelled = booking.tourStatus === "cancelled";

  return (
    <>
      <PrintBar>
        <Link to={PATHS.booking(booking.reference)} className={SMALL_BUTTON}>
          ← Back to booking
        </Link>
      </PrintBar>

      <article className={PAPER}>
        <Letterhead title={isCancelled ? "Cancelled booking" : "Booking voucher"}>
          <p className="text-base font-semibold tracking-wider text-zinc-900">
            {booking.reference}
          </p>
          <p>Booked {formatDate(manilaDate(booking.createdAt))}</p>
          <p>Issued {formatDateTime(new Date().toISOString())}</p>
        </Letterhead>

        <section className="mb-5 grid gap-4 sm:grid-cols-2">
          <div>
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Guest
            </h2>
            <p className="text-base font-semibold">{booking.customerName}</p>
            {booking.phone && <p>{booking.phone}</p>}
            {booking.email && <p className="break-all">{booking.email}</p>}
            <p className="mt-1">
              <span className="text-zinc-500">Passengers:</span> <strong>{booking.pax}</strong>
            </p>
          </div>
          <div>
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Pickup
            </h2>
            <p>{booking.pickupLocation || "To be confirmed with our team"}</p>
            <h2 className="mt-3 mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Payment status
            </h2>
            <StatusBadge status={booking.displayStatus} onPaper />
          </div>
        </section>

        <table className={`${PAPER_TABLE} mb-4`}>
          <thead>
            <tr>
              <th>Tour date</th>
              <th>Tour</th>
              <th className="text-right">Pax</th>
              <th className="text-right">Rate</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {booking.tours.map((tour) => (
              <tr key={tour.id}>
                <td className="whitespace-nowrap">{formatDate(tour.tourDate)}</td>
                <td>
                  {tour.tourName}
                  <span className="block text-[11px] text-zinc-500">
                    {tour.bookingType === "Private" ? "Private tour" : "Joiners tour"}
                  </span>
                </td>
                <td className="text-right tabular-nums">{tour.pax}</td>
                <td className="text-right whitespace-nowrap tabular-nums">
                  {tour.unitPrice === null
                    ? "To be quoted"
                    : `${formatMoney(tour.unitPrice)} ${tour.pricing === "per_pax" ? "/ pax" : "/ group"}`}
                </td>
                <td className="text-right tabular-nums">
                  {tour.lineTotal === null ? "—" : formatMoney(tour.lineTotal)}
                </td>
              </tr>
            ))}
            {booking.adjustments.map((item, index) => (
              <tr key={`adjustment-${index}`}>
                <td />
                <td colSpan={3}>
                  {item.kind === "charge" ? "Add-on" : "Discount"}: {item.label}
                </td>
                <td className="text-right tabular-nums">
                  {item.kind === "discount" ? "− " : ""}
                  {formatMoney(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="mb-5 flex justify-end">
          <dl className="w-full max-w-72 space-y-1">
            <div className="flex justify-between">
              <dt className="text-zinc-600">Subtotal (tours)</dt>
              <dd className="tabular-nums">{formatMoney(booking.toursTotal)}</dd>
            </div>
            {booking.charges > 0 && (
              <div className="flex justify-between">
                <dt className="text-zinc-600">Additional charges</dt>
                <dd className="tabular-nums">{formatMoney(booking.charges)}</dd>
              </div>
            )}
            {booking.discounts > 0 && (
              <div className="flex justify-between">
                <dt className="text-zinc-600">Discounts</dt>
                <dd className="tabular-nums">− {formatMoney(booking.discounts)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t-2 border-zinc-900 pt-1 text-base font-semibold">
              <dt>Total amount</dt>
              <dd className="tabular-nums">{formatMoney(booking.totalAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-600">Amount paid</dt>
              <dd className="tabular-nums">{formatMoney(booking.amountPaid)}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <dt>Remaining balance</dt>
              <dd className="tabular-nums">{formatMoney(booking.balance)}</dd>
            </div>
          </dl>
        </section>

        {(booking.specialRequests || allergy) && (
          <section className="mb-5">
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Special requests
            </h2>
            <p className="whitespace-pre-line">
              {[booking.specialRequests, allergy && `Food allergy: ${allergy}`]
                .filter(Boolean)
                .join("\n")}
            </p>
          </section>
        )}

        {booking.guests.length > 0 && (
          <section className="mb-5">
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Guest list
            </h2>
            <table className={PAPER_TABLE}>
              <thead>
                <tr>
                  <th className="w-10">#</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Nationality</th>
                </tr>
              </thead>
              <tbody>
                {booking.guests.map((guest, index) => (
                  <tr key={`${guest.name}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{guest.name}</td>
                    <td>{guest.age ?? "—"}</td>
                    <td>{guest.gender || "—"}</td>
                    <td>{guest.nationality || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <section className="rounded border border-zinc-300 bg-zinc-50 p-4 text-[12px]">
          {isCancelled ? (
            <p className="font-semibold">This booking has been cancelled and is no longer valid.</p>
          ) : (
            <>
              <p className="font-semibold">
                Your booking is confirmed. Please present this voucher, printed or on your phone, on
                the day of your tour.
              </p>
              <ul className="mt-2 list-inside list-disc space-y-0.5 text-zinc-700">
                <li>
                  Be ready at your pickup point 15 minutes before the pickup time we send you.
                </li>
                {booking.balance > 0 && (
                  <li>
                    Please settle the remaining balance of {formatMoney(booking.balance)} before the
                    tour starts.
                  </li>
                )}
                <li>
                  Tours may be moved or cancelled for safety when the weather or the Coast Guard
                  requires it.
                </li>
                <li>Bring sunscreen, swimwear, a towel and cash for personal expenses.</li>
                <li>
                  For changes, contact us at {SITE_INFO.phone} (Viber or WhatsApp) or{" "}
                  {SITE_INFO.email}.
                </li>
              </ul>
            </>
          )}
        </section>

        <footer className="mt-8 grid grid-cols-2 gap-8 text-[11px] text-zinc-600">
          <p className="border-t border-zinc-400 pt-1">Issued by {SITE_INFO.name}</p>
          <p className="border-t border-zinc-400 pt-1">Guest signature</p>
        </footer>
      </article>
    </>
  );
}
