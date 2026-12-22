import { Link, useParams } from "react-router";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge } from "@forecast/components/StatusBadge";
import {
  DARK_BUTTON,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import { STATUS_STYLES } from "@forecast/domain/status";
import { assetUrl } from "@shared/lib/assetUrl";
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

  const firstTour = booking.tours[0];
  const others = booking.guests.length - 1;
  const fieldLabel = "text-[10px] font-semibold tracking-wide text-zinc-500 uppercase";

  return (
    <>
      <PageHeader
        title="Booking voucher"
        actions={
          <>
            <Link to={PATHS.booking(booking.reference)} className={DARK_BUTTON}>
              Back
            </Link>
            <button type="button" className={PRIMARY_BUTTON} onClick={() => window.print()}>
              Print voucher
            </button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.75fr)_minmax(0,1.15fr)_minmax(0,0.8fr)] print:block">
        <aside className="space-y-5 print:hidden">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Print settings</h2>
            <dl className="divide-y divide-white/8 text-sm">
              {[
                ["Paper", "A4, portrait"],
                ["Margins", "12 mm"],
                ["Fit", "One page"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-cream">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Shown on the voucher</h2>
            <ul className="space-y-2 text-sm text-cream">
              {[
                "Guest list and ages",
                "Payments received to date",
                "Tour rates and totals",
                "Terms and signature line",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span aria-hidden className="size-2 rounded-full bg-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Hidden from print</h2>
            <ul className="space-y-2 text-sm text-muted">
              {[
                "Internal remarks (Team only)",
                "Staff notes and activity log",
                "Payment receipts and ID scans",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span aria-hidden className="size-2 rounded-[2px] bg-gold/50" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="rounded-md bg-[#1d1a14] p-2.5 print:bg-transparent print:p-0">
          <article className="bg-white p-7 text-[12px] leading-relaxed text-zinc-900 print:p-0">
            <header className="flex items-center gap-4 border-b border-[#d4af37] pb-3">
              <img
                src={assetUrl(SITE_INFO.logo)}
                alt=""
                className="size-11 rounded-full object-cover"
              />
              <div>
                <p className="font-serif text-xl text-zinc-900">{SITE_INFO.name}</p>
                <p className="text-[11px] text-zinc-500">{SITE_INFO.addressShort}</p>
                <p className="text-[11px] text-zinc-500">
                  {SITE_INFO.phone} · {SITE_INFO.email}
                </p>
              </div>
            </header>

            <div className="mt-4 mb-4 flex items-end justify-between gap-3">
              <p className="font-serif text-2xl text-zinc-900">
                {isCancelled ? (
                  "Cancelled booking"
                ) : (
                  <>
                    Booking <em className="text-[#c9a227]">voucher</em>
                  </>
                )}
              </p>
              <p className="text-right">
                <span className="block text-[10px] text-zinc-500">Reference</span>
                <strong className="text-sm tracking-wide">{booking.reference}</strong>
              </p>
            </div>

            <dl className="mb-4 grid grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <dt className={fieldLabel}>Guest</dt>
                <dd>
                  {booking.customerName}
                  {others > 0 && ` (+${others} guest${others === 1 ? "" : "s"})`}
                </dd>
              </div>
              <div>
                <dt className={fieldLabel}>Tour date</dt>
                <dd>{booking.firstTourDate ? formatDate(booking.firstTourDate) : "—"}</dd>
              </div>
              <div>
                <dt className={fieldLabel}>Pickup</dt>
                <dd>{booking.pickupLocation || "To be confirmed with our team"}</dd>
              </div>
              <div>
                <dt className={fieldLabel}>Passengers</dt>
                <dd>
                  {booking.pax}
                  {firstTour && ` · ${firstTour.bookingType}`}
                </dd>
              </div>
              <div>
                <dt className={fieldLabel}>Contact</dt>
                <dd className="break-all">{booking.phone || booking.email || "—"}</dd>
              </div>
              <div>
                <dt className={fieldLabel}>Status</dt>
                <dd>{STATUS_STYLES[booking.displayStatus].label}</dd>
              </div>
            </dl>

            <table className="mb-3 w-full border-collapse text-left text-[12px] [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold">
              <thead className="bg-black text-[#d4af37]">
                <tr>
                  <th className="rounded-l">Tour</th>
                  <th className="text-right">Rate</th>
                  <th className="text-right">Pax</th>
                  <th className="rounded-r text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="[&_td]:border-b [&_td]:border-zinc-200">
                {booking.tours.map((tour) => (
                  <tr key={tour.id}>
                    <td>
                      {tour.tourName} · {tour.bookingType}
                      <span className="block text-[10px] text-zinc-500">
                        {formatDate(tour.tourDate)}
                      </span>
                    </td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {tour.unitPrice === null
                        ? "To be quoted"
                        : `${formatMoney(tour.unitPrice)}${tour.pricing === "per_pax" ? "" : " / group"}`}
                    </td>
                    <td className="text-right tabular-nums">{tour.pax}</td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {tour.lineTotal === null ? "—" : formatMoney(tour.lineTotal)}
                    </td>
                  </tr>
                ))}
                {booking.adjustments.map((item, index) => (
                  <tr key={`adjustment-${index}`}>
                    <td colSpan={3}>
                      {item.kind === "charge" ? "Add-on" : "Discount"}: {item.label}
                    </td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {item.kind === "discount" ? "− " : ""}
                      {formatMoney(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mb-4 grid grid-cols-2 gap-6">
              <div>
                <p className="mb-1 font-semibold">Guests ({booking.guests.length})</p>
                <ul className="space-y-0.5 text-[11px]">
                  {booking.guests.map((guest, index) => (
                    <li key={`${guest.name}-${index}`}>
                      {guest.name}
                      {guest.age !== null &&
                        (guest.age < 12 ? ` — Child, ${guest.age}` : ` — Adult, ${guest.age}`)}
                    </li>
                  ))}
                </ul>
                {(booking.specialRequests || allergy) && (
                  <p className="mt-2 text-[10px] whitespace-pre-line text-zinc-500">
                    {[
                      allergy && `Food allergy: ${allergy}`,
                      booking.specialRequests && `Special request: ${booking.specialRequests}`,
                    ]
                      .filter(Boolean)
                      .join("\n")}
                  </p>
                )}
              </div>
              <dl className="space-y-1 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Subtotal (tours)</dt>
                  <dd className="tabular-nums">{formatMoney(booking.toursTotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Additional charges</dt>
                  <dd className="tabular-nums">{formatMoney(booking.charges)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Discounts</dt>
                  <dd className="tabular-nums">− {formatMoney(booking.discounts)}</dd>
                </div>
                <div className="flex justify-between border-t border-zinc-300 pt-1.5 font-bold">
                  <dt>Total amount</dt>
                  <dd className="tabular-nums">{formatMoney(booking.totalAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Amount paid</dt>
                  <dd className="tabular-nums">{formatMoney(booking.amountPaid)}</dd>
                </div>
                <div className="flex justify-between font-bold text-[#a8862a]">
                  <dt>Remaining balance</dt>
                  <dd className="tabular-nums">{formatMoney(booking.balance)}</dd>
                </div>
              </dl>
            </div>

            <section className="text-[10.5px] text-zinc-600">
              <p className="mb-0.5 text-[12px] font-semibold text-zinc-900">Terms</p>
              {isCancelled ? (
                <p className="font-semibold">
                  This booking has been cancelled and is no longer valid.
                </p>
              ) : (
                <p>
                  Present this voucher, printed or on your phone, on the day of your tour. Be ready
                  at your pickup point 15 minutes before the pickup time we send you. Tours may be
                  moved or cancelled for safety when the weather or the Coast Guard requires it.
                  {booking.balance > 0 &&
                    ` Please settle the remaining balance of ${formatMoney(booking.balance)} before the tour starts.`}{" "}
                  For changes, contact us at {SITE_INFO.phone} (Viber or WhatsApp) or{" "}
                  {SITE_INFO.email}.
                </p>
              )}
            </section>

            <footer className="mt-8 grid grid-cols-2 gap-8 text-[10px] text-zinc-500">
              <p className="border-t border-zinc-500 pt-1">Guest signature</p>
              <p className="border-t border-zinc-500 pt-1">Date</p>
            </footer>
            <p className="mt-4 text-center text-[10px] text-zinc-500">
              Thank you for travelling with AiLove · Coron, Palawan · Issued{" "}
              {formatDateTime(new Date().toISOString())} · Booked{" "}
              {formatDate(manilaDate(booking.createdAt))}
            </p>
          </article>
        </div>

        <aside className="space-y-5 print:hidden">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Guest</h2>
            <p className="font-serif text-2xl text-cream">{booking.customerName}</p>
            <p className="mt-1 text-sm break-all text-muted">{booking.email || "No email given"}</p>
            {booking.phone && <p className="text-sm text-muted">{booking.phone}</p>}
            <button
              type="button"
              className={`${DARK_BUTTON} mt-4 w-full`}
              onClick={() => window.print()}
            >
              Save as PDF
            </button>
            <p className="mt-2 text-xs text-muted">
              Choose Save as PDF in the print window to send the voucher to the guest.
            </p>
          </section>
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-2`}>Balance</h2>
            <p className="font-serif text-[2.6rem] leading-tight text-gold tabular-nums">
              {formatMoney(booking.balance)}
            </p>
            <StatusBadge status={booking.displayStatus} className="mt-2" />
            <p className="mt-3 text-xs text-muted">
              {booking.balance > 0
                ? "Printed on the voucher as the amount still due."
                : "Nothing left to pay."}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
