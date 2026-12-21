import { useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { PANEL, PRIMARY_BUTTON, STAT_LABEL } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { tourReport } from "@forecast/domain/analytics";
import { STATUS_STYLES } from "@forecast/domain/status";
import type { DisplayStatus } from "@forecast/domain/types";
import { foodAllergy } from "@forecast/domain/websiteDetails";
import { addDays, formatDate, isIsoDate } from "@forecast/lib/dates";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";

/* Payment wording and colour on the printed sheet. */
const PAPER_PAYMENT: Record<DisplayStatus, string> = {
  paid: "text-emerald-700",
  partial: "text-[#9a7b12]",
  unpaid: "text-red-700",
  completed_paid: "text-[#8a6d1c]",
  completed_unpaid: "text-pink-700",
  cancelled: "text-zinc-500",
};

const SEGMENT_BUTTON = "rounded-full px-6 py-1.5 text-sm transition-colors";

/*
  Printable list of the tours on a given day, today by default, grouped by tour. Cancelled bookings
  are listed at the end for reference and never counted in the totals.
*/
export function TourReportPage() {
  const { bookings, today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const requested = params.get("date") ?? "";
  const date = isIsoDate(requested) ? requested : today;
  const report = tourReport(bookings, date);
  const tomorrow = addDays(today, 1);
  const tourNames = [...new Set(report.entries.map((entry) => entry.tour.tourName))];
  const dayBookings = bookings.filter((booking) =>
    report.entries.some((entry) => entry.booking.id === booking.id),
  );
  const collected = dayBookings.reduce((total, booking) => total + booking.amountPaid, 0);
  const pickups = [...report.entries].sort((a, b) =>
    a.booking.pickupLocation.localeCompare(b.booking.pickupLocation),
  );

  return (
    <>
      <PageHeader
        title="Daily tour report"
        description="Printable tour sheet for Coron, grouped by tour."
        actions={
          <>
            <div
              className="flex items-center rounded-full border border-gold/30 bg-[#0f0e0b] p-1"
              role="group"
              aria-label="Report day"
            >
              <button
                type="button"
                aria-pressed={date === today}
                onClick={() => setParams({ date: today })}
                className={cx(
                  SEGMENT_BUTTON,
                  date === today ? "bg-gold font-semibold text-ink" : "text-cream hover:text-gold",
                )}
              >
                Today
              </button>
              <button
                type="button"
                aria-pressed={date === tomorrow}
                onClick={() => setParams({ date: tomorrow })}
                className={cx(
                  SEGMENT_BUTTON,
                  date === tomorrow
                    ? "bg-gold font-semibold text-ink"
                    : "text-cream hover:text-gold",
                )}
              >
                Tomorrow
              </button>
              <label
                className={cx(
                  SEGMENT_BUTTON,
                  "relative flex cursor-pointer items-center gap-2",
                  date !== today && date !== tomorrow
                    ? "bg-gold font-semibold text-ink"
                    : "text-cream hover:text-gold",
                )}
              >
                {date !== today && date !== tomorrow ? formatDate(date) : "Pick date"}
                <span aria-hidden className="text-[0.6rem]">
                  ▼
                </span>
                <input
                  type="date"
                  aria-label="Pick a tour date"
                  value={date}
                  onChange={(event) =>
                    event.target.value && setParams({ date: event.target.value })
                  }
                  className="absolute inset-0 cursor-pointer [color-scheme:dark] opacity-0"
                />
              </label>
            </div>
            <button type="button" className={PRIMARY_BUTTON} onClick={() => window.print()}>
              Print report
            </button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] print:block">
        <article className="rounded-md bg-[#faf6ec] p-6 text-[13px] text-zinc-900 sm:p-8 print:rounded-none print:p-0">
          <header className="mb-4 flex flex-wrap items-start gap-4 border-b border-[#d4af37] pb-4">
            <img
              src={assetUrl(SITE_INFO.logo)}
              alt=""
              className="size-10 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="font-serif text-2xl text-zinc-900">{SITE_INFO.name}</p>
              <p className="text-xs text-zinc-500">Coron, Palawan · Daily tour report</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-zinc-900">{formatDate(date)}</p>
              <p className="text-xs text-zinc-500">
                {_plural(report.totalBookings, "booking")} ·{" "}
                {_plural(report.totalPassengers, "passenger")}
              </p>
            </div>
          </header>

          {report.entries.length === 0 ? (
            <p className="rounded border border-dashed border-zinc-300 p-6 text-center text-zinc-500">
              No tours scheduled on this day.
            </p>
          ) : (
            tourNames.map((tourName) => {
              const entries = report.entries.filter((entry) => entry.tour.tourName === tourName);
              const pax = entries.reduce((total, entry) => total + entry.tour.pax, 0);
              return (
                <section key={tourName} className="mb-5 break-inside-avoid-page">
                  <h2 className="mb-2 font-sans text-[13px] font-bold text-zinc-900">
                    {tourName}{" "}
                    <span className="ml-1 font-normal text-zinc-500">
                      {_plural(entries.length, "booking")} · {pax} pax
                    </span>
                  </h2>
                  <table className="w-full border-collapse text-left text-[12px] [&_td]:border-b [&_td]:border-zinc-200 [&_td]:px-2 [&_td]:py-2 [&_td]:align-top [&_th]:border-b [&_th]:border-zinc-300 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[10px] [&_th]:font-semibold [&_th]:tracking-wide [&_th]:text-zinc-500 [&_th]:uppercase">
                    <thead>
                      <tr>
                        <th>Booking</th>
                        <th>Contact</th>
                        <th>Pickup</th>
                        <th>Payment</th>
                        <th>Requests</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map(({ booking, tour }) => {
                        const allergy = foodAllergy(booking.details);
                        const requests =
                          [
                            booking.specialRequests,
                            allergy && `Food allergy: ${allergy}`,
                            booking.remarks && `Note: ${booking.remarks}`,
                          ]
                            .filter(Boolean)
                            .join("\n") || "None";
                        return (
                          <tr key={`${booking.id}-${tour.id}`} className="break-inside-avoid">
                            <td className="relative min-w-40 !pl-3.5">
                              <span
                                aria-hidden
                                className={cx(
                                  "absolute top-2 bottom-2 left-0 w-[3px] rounded-full",
                                  STATUS_STYLES[booking.displayStatus].dot,
                                )}
                              />
                              <strong className="text-[13px]">{booking.customerName}</strong>
                              <span className="block text-[11px] text-zinc-500">
                                {booking.reference} · {tour.pax} pax · {tour.bookingType}
                              </span>
                              {booking.guests.length > 0 && (
                                <ol className="mt-1 list-inside list-decimal text-[11px] text-zinc-700">
                                  {booking.guests.map((guest, guestIndex) => (
                                    <li key={`${guest.name}-${guestIndex}`}>
                                      {guest.name}
                                      <span className="text-zinc-500">
                                        {[
                                          guest.age !== null ? String(guest.age) : "",
                                          guest.gender,
                                          guest.nationality,
                                        ]
                                          .filter(Boolean)
                                          .map((part) => ` · ${part}`)
                                          .join("")}
                                      </span>
                                    </li>
                                  ))}
                                </ol>
                              )}
                            </td>
                            <td className="whitespace-nowrap">
                              {booking.phone || booking.email || "—"}
                            </td>
                            <td>{booking.pickupLocation || "—"}</td>
                            <td
                              className={cx("font-semibold", PAPER_PAYMENT[booking.displayStatus])}
                            >
                              {STATUS_STYLES[booking.displayStatus].label}
                              {booking.balance > 0 && ` · ${_peso(booking.balance)} due`}
                            </td>
                            <td className="max-w-48 whitespace-pre-line">{requests}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>
              );
            })
          )}

          {report.entries.length > 0 && (
            <p className="border-t border-zinc-300 pt-2 text-[12px] font-bold">
              Total · {_plural(report.totalBookings, "booking")} · {report.totalPassengers} pax · To
              collect {_peso(report.balanceDue)}
            </p>
          )}

          {report.cancelled.length > 0 && (
            <section className="mt-5">
              <h2 className="mb-1 font-sans text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Cancelled · not counted above
              </h2>
              <ul className="text-[12px] text-zinc-500">
                {report.cancelled.map(({ booking, tour }) => (
                  <li key={`${booking.id}-${tour.id}`}>
                    {booking.reference} · {booking.customerName} · {tour.tourName} · {tour.pax} pax
                    {booking.cancelReason && ` · ${booking.cancelReason}`}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className={`${PANEL} sm:p-6 print:hidden`}>
          <h2 className="mb-4 font-serif text-2xl text-cream">Day at a glance</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Passengers", String(report.totalPassengers), false],
              ["Bookings", String(report.totalBookings), false],
              ["Collected", _peso(collected), true],
              ["Balance due", _peso(report.balanceDue), true],
            ].map(([label, value, gold]) => (
              <div key={String(label)} className="rounded-xl border border-gold/30 bg-ink p-4">
                <p className={STAT_LABEL}>{label}</p>
                <p
                  className={cx(
                    "mt-3 font-serif text-3xl tabular-nums",
                    gold ? "text-gold" : "text-cream",
                  )}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
          <h3 className="mt-7 mb-2 font-serif text-xl text-cream">Pickup list</h3>
          {pickups.length === 0 ? (
            <p className="text-sm text-muted">No pickups on this day.</p>
          ) : (
            <ul className="divide-y divide-white/8">
              {pickups.map(({ booking, tour }) => (
                <li
                  key={`${booking.id}-${tour.id}`}
                  className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 py-3"
                >
                  <span className="font-semibold text-gold">{tour.pax} pax</span>
                  <span className="truncate text-cream">{booking.customerName}</span>
                  <span className="truncate text-xs text-muted">
                    {booking.pickupLocation || "No pickup set"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  );
}

/* ₱2,600 without the centavos. */
function _peso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-PH")}`;
}

function _plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
