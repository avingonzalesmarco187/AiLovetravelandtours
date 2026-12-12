import { useSearchParams } from "react-router";
import { Letterhead } from "@forecast/components/Letterhead";
import { PrintBar } from "@forecast/components/PrintBar";
import { INPUT, LABEL, PAPER, PAPER_TABLE, SEGMENT } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { type Period, salesReport } from "@forecast/domain/analytics";
import {
  addDays,
  endOfMonth,
  formatDate,
  formatDateTime,
  formatMonth,
  formatShortDate,
  isIsoDate,
  startOfMonth,
  startOfWeek,
} from "@forecast/lib/dates";
import { formatMoney } from "@forecast/lib/money";

const PERIODS: readonly Period[] = ["day", "week", "month"];
const KIND_LABELS = { deposit: "Deposit", additional: "Additional", refund: "Refund" } as const;

/*
  Printable sales report. Money is counted on the day it was RECEIVED (the payment date), never on
  the booking or tour date. A partial payment counts only the amount received. Voided payments are
  listed but not counted; refunds are subtracted.
*/
export function SalesReportPage() {
  const { bookings, payments, today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const requested = params.get("date") ?? "";
  const date = isIsoDate(requested) ? requested : today;
  const period: Period = PERIODS.includes(params.get("by") as Period)
    ? (params.get("by") as Period)
    : "day";
  const [from, to] =
    period === "day"
      ? [date, date]
      : period === "week"
        ? [startOfWeek(date), addDays(startOfWeek(date), 6)]
        : [startOfMonth(date), endOfMonth(date)];
  const report = salesReport(bookings, payments, from, to);
  const bookingById = new Map(bookings.map((booking) => [booking.id, booking]));
  const title =
    period === "day"
      ? "Daily sales report"
      : period === "week"
        ? "Weekly sales report"
        : "Monthly sales report";
  const periodLabel =
    period === "day"
      ? formatDate(from)
      : period === "week"
        ? `${formatShortDate(from)} – ${formatDate(to)}`
        : formatMonth(from);

  return (
    <>
      <PrintBar>
        <div className={SEGMENT} role="group" aria-label="Report period">
          {PERIODS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={period === option}
              onClick={() => setParams({ date, by: option })}
            >
              {option === "day" ? "Daily" : option === "week" ? "Weekly" : "Monthly"}
            </button>
          ))}
        </div>
        <label>
          <span className={LABEL}>{period === "day" ? "Date" : "Any date in the period"}</span>
          <input
            type="date"
            value={date}
            onChange={(event) =>
              event.target.value && setParams({ date: event.target.value, by: period })
            }
            className={`${INPUT} w-44`}
          />
        </label>
      </PrintBar>

      <article className={PAPER}>
        <Letterhead title={title}>
          <p className="text-sm font-semibold text-zinc-900">{periodLabel}</p>
          <p>Generated {formatDateTime(new Date().toISOString())}</p>
          <p>By payment date · Philippine time</p>
        </Letterhead>

        <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="col-span-2 rounded border-2 border-zinc-900 px-3 py-2">
            <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              Total sales collection
            </p>
            <p className="text-2xl font-semibold tabular-nums">
              {formatMoney(report.netCollected)}
            </p>
            <p className="text-[11px] text-zinc-500">Payments received less refunds</p>
          </div>
          {[
            ["Deposits received", formatMoney(report.deposits)],
            ["Additional payments", formatMoney(report.additionalPayments)],
            ["Refunds paid out", `− ${formatMoney(report.refunds)}`],
            ["Bookings recorded", String(report.bookingsRecorded)],
            ["Value of those bookings", formatMoney(report.bookingValue)],
            ["Discounts given", formatMoney(report.discountsGiven)],
            ["Cancelled bookings", String(report.cancelledBookings.length)],
            ["Outstanding (all bookings, now)", formatMoney(report.outstandingNow)],
          ].map(([label, value]) => (
            <div key={label} className="rounded border border-zinc-300 px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                {label}
              </p>
              <p className="text-base font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </section>

        <section className="mb-5">
          <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            By payment method
          </h2>
          <table className={PAPER_TABLE}>
            <thead>
              <tr>
                <th>Method</th>
                <th className="text-right">Transactions</th>
                <th className="text-right">Received</th>
                <th className="text-right">Refunded</th>
                <th className="text-right">Net</th>
              </tr>
            </thead>
            <tbody>
              {report.byMethod.map((row) => (
                <tr key={row.method}>
                  <td>{row.method}</td>
                  <td className="text-right tabular-nums">{row.count}</td>
                  <td className="text-right tabular-nums">{formatMoney(row.received)}</td>
                  <td className="text-right tabular-nums">{formatMoney(row.refunded)}</td>
                  <td className="text-right font-semibold tabular-nums">{formatMoney(row.net)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="font-semibold">Total</td>
                <td className="text-right font-semibold tabular-nums">
                  {report.byMethod.reduce((total, row) => total + row.count, 0)}
                </td>
                <td className="text-right font-semibold tabular-nums">
                  {formatMoney(report.grossCollected)}
                </td>
                <td className="text-right font-semibold tabular-nums">
                  {formatMoney(report.refunds)}
                </td>
                <td className="text-right font-semibold tabular-nums">
                  {formatMoney(report.netCollected)}
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        {period !== "day" && (
          <section className="mb-5">
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Daily summary · days with payments
            </h2>
            <table className={PAPER_TABLE}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="text-right">Transactions</th>
                  <th className="text-right">Net collected</th>
                </tr>
              </thead>
              <tbody>
                {report.byDay
                  .filter((row) => row.count > 0)
                  .map((row) => (
                    <tr key={row.date}>
                      <td>{formatDate(row.date)}</td>
                      <td className="text-right tabular-nums">{row.count}</td>
                      <td className="text-right tabular-nums">{formatMoney(row.net)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        )}

        <section className="mb-5">
          <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Payment transactions
          </h2>
          {report.payments.length === 0 ? (
            <p className="rounded border border-dashed border-zinc-300 p-4 text-center text-zinc-500">
              No payments received in this period.
            </p>
          ) : (
            <table className={PAPER_TABLE}>
              <thead>
                <tr>
                  <th>Received</th>
                  <th>Booking</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Balance now</th>
                </tr>
              </thead>
              <tbody>
                {report.payments.map((payment) => {
                  const booking = bookingById.get(payment.bookingId);
                  return (
                    <tr key={payment.id} className={payment.voidedAt ? "text-zinc-400" : undefined}>
                      <td className="whitespace-nowrap">{formatShortDate(payment.paidOn)}</td>
                      <td>
                        {booking?.customerName ?? "—"}
                        <span className="block text-[11px] text-zinc-500">
                          {booking?.reference}
                        </span>
                      </td>
                      <td>
                        {payment.voidedAt ? "Voided" : KIND_LABELS[payment.kind]}
                        {payment.voidedAt && (
                          <span className="block text-[11px]">{payment.voidReason}</span>
                        )}
                      </td>
                      <td>{payment.method}</td>
                      <td className="text-[11px]">{payment.referenceNo || "—"}</td>
                      <td
                        className={`text-right tabular-nums ${payment.voidedAt ? "line-through" : ""}`}
                      >
                        {payment.kind === "refund" ? "− " : ""}
                        {formatMoney(payment.amount)}
                      </td>
                      <td className="text-right tabular-nums">
                        {booking ? formatMoney(booking.balance) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {report.cancelledBookings.length > 0 && (
          <section className="mb-5">
            <h2 className="mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Cancelled in this period
            </h2>
            <table className={PAPER_TABLE}>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Reason</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Paid</th>
                  <th className="text-right">Refunded</th>
                </tr>
              </thead>
              <tbody>
                {report.cancelledBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      {booking.customerName}
                      <span className="block text-[11px] text-zinc-500">{booking.reference}</span>
                    </td>
                    <td>{booking.cancelReason || "—"}</td>
                    <td className="text-right tabular-nums">{formatMoney(booking.totalAmount)}</td>
                    <td className="text-right tabular-nums">{formatMoney(booking.amountPaid)}</td>
                    <td className="text-right tabular-nums">{formatMoney(booking.refunds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <footer className="mt-8 grid grid-cols-2 gap-8 text-[11px] text-zinc-600">
          <p className="border-t border-zinc-400 pt-1">Prepared by</p>
          <p className="border-t border-zinc-400 pt-1">Checked by</p>
        </footer>
      </article>
    </>
  );
}
