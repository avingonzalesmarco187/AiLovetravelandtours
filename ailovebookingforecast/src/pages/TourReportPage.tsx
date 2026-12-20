import { useSearchParams } from "react-router";
import { Letterhead } from "@forecast/components/Letterhead";
import { PrintBar } from "@forecast/components/PrintBar";
import { StatusBadge } from "@forecast/components/StatusBadge";
import { INPUT, LABEL, PAPER, PAPER_TABLE, SEGMENT } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { tourReport } from "@forecast/domain/analytics";
import { STATUS_STYLES } from "@forecast/domain/status";
import { foodAllergy } from "@forecast/domain/websiteDetails";
import { addDays, formatDate, formatDateTime, isIsoDate } from "@forecast/lib/dates";
import { formatMoney } from "@forecast/lib/money";

/*
  Printable list of the tours on a given day, today by default, by tour date. Cancelled bookings are
  listed at the end for reference and never counted in the totals.
*/
export function TourReportPage() {
  const { bookings, today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const requested = params.get("date") ?? "";
  const date = isIsoDate(requested) ? requested : today;
  const report = tourReport(bookings, date);
  const tomorrow = addDays(today, 1);

  return (
    <>
      <PrintBar>
        <div className={SEGMENT} role="group" aria-label="Report day">
          <button
            type="button"
            aria-pressed={date === today}
            onClick={() => setParams({ date: today })}
          >
            Today
          </button>
          <button
            type="button"
            aria-pressed={date === tomorrow}
            onClick={() => setParams({ date: tomorrow })}
          >
            Tomorrow
          </button>
        </div>
        <label>
          <span className={LABEL}>Tour date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => event.target.value && setParams({ date: event.target.value })}
            className={`${INPUT} w-44`}
          />
        </label>
      </PrintBar>

      <article className={PAPER}>
        <Letterhead title="Daily tour report">
          <p className="text-sm font-semibold text-zinc-900">
            {date === today ? "Today · " : date === tomorrow ? "Tomorrow · " : ""}
            {formatDate(date)}
          </p>
          <p>Generated {formatDateTime(new Date().toISOString())}</p>
        </Letterhead>

        <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Bookings", String(report.totalBookings)],
            ["Passengers", String(report.totalPassengers)],
            ["Tours", String(report.byTour.length)],
            ["Balance to collect", formatMoney(report.balanceDue)],
          ].map(([label, value]) => (
            <div key={label} className="rounded border border-zinc-300 px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                {label}
              </p>
              <p className="text-lg font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </section>

        {report.entries.length > 0 && (
          <section className="mb-5 grid gap-4 sm:grid-cols-2">
            <div>
              <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                Payment status
              </h2>
              <ul className="flex flex-wrap gap-2">
                {report.byStatus.map((row) => (
                  <li key={row.status} className="flex items-center gap-1.5">
                    <StatusBadge status={row.status} onPaper />
                    <span className="font-semibold">{row.bookings}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                By tour
              </h2>
              <ul>
                {report.byTour.map((row) => (
                  <li key={row.tourName} className="flex justify-between gap-3">
                    <span>{row.tourName}</span>
                    <span className="tabular-nums">
                      {_plural(row.bookings, "booking")} · <strong>{row.passengers} pax</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {report.entries.length === 0 ? (
          <p className="rounded border border-dashed border-zinc-300 p-6 text-center text-zinc-500">
            No tours scheduled on this day.
          </p>
        ) : (
          <table className={PAPER_TABLE}>
            <thead>
              <tr>
                <th>#</th>
                <th>Booking</th>
                <th>Tour</th>
                <th className="text-right">Pax</th>
                <th>Contact</th>
                <th>Pickup</th>
                <th>Payment</th>
                <th>Requests and remarks</th>
              </tr>
            </thead>
            <tbody>
              {report.entries.map(({ booking, tour }, index) => {
                const allergy = foodAllergy(booking.details);
                return (
                  <tr key={`${booking.id}-${tour.id}`} className="break-inside-avoid">
                    <td className="tabular-nums">{index + 1}</td>
                    <td className="min-w-40">
                      {booking.guests.length === 0 && <strong>{booking.customerName}</strong>}
                      <span className="block text-[11px] text-zinc-500">{booking.reference}</span>
                      {booking.guests.length > 0 && (
                        <ol className="mt-1.5 list-inside list-decimal border-t border-zinc-200 pt-1 text-[11px]">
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
                    <td>
                      {tour.tourName}
                      <span className="block text-[11px] text-zinc-500">{tour.bookingType}</span>
                    </td>
                    <td className="text-right font-semibold tabular-nums">{tour.pax}</td>
                    <td>
                      {booking.phone || "—"}
                      {booking.contactMethod && (
                        <span className="block text-[11px] text-zinc-500">
                          {booking.contactMethod}
                        </span>
                      )}
                      {booking.email && (
                        <span className="block text-[11px] break-all text-zinc-500">
                          {booking.email}
                        </span>
                      )}
                    </td>
                    <td>{booking.pickupLocation || "—"}</td>
                    <td>
                      <StatusBadge status={booking.displayStatus} onPaper />
                      {booking.balance > 0 && (
                        <span className="mt-0.5 block text-[11px] tabular-nums">
                          Due {formatMoney(booking.balance)}
                        </span>
                      )}
                    </td>
                    <td className="max-w-56 whitespace-pre-line">
                      {[
                        booking.specialRequests,
                        allergy && `Food allergy: ${allergy}`,
                        booking.remarks && `Note: ${booking.remarks}`,
                      ]
                        .filter(Boolean)
                        .join("\n") || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="font-semibold">
                  Total: {_plural(report.totalBookings, "booking")}
                </td>
                <td className="text-right font-semibold tabular-nums">{report.totalPassengers}</td>
                <td colSpan={4} />
              </tr>
            </tfoot>
          </table>
        )}

        {report.cancelled.length > 0 && (
          <section className="mt-5">
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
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

        <footer className="mt-6 flex flex-wrap gap-x-4 gap-y-1 border-t border-zinc-300 pt-3 text-[10px] text-zinc-500">
          {(["paid", "partial", "unpaid", "completed_paid", "completed_unpaid"] as const).map(
            (status) => (
              <span key={status}>
                {STATUS_STYLES[status].colorName} = {STATUS_STYLES[status].label}
              </span>
            ),
          )}
        </footer>
      </article>
    </>
  );
}

function _plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
