import { Link, useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatCard } from "@forecast/components/StatCard";
import {
  INPUT,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  SEGMENT,
  TABLE,
} from "@forecast/components/styles";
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
import { formatMoney, formatMoneyShort } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";

const PERIODS: readonly Period[] = ["day", "week", "month"];
const KIND_LABELS = { deposit: "Deposit", additional: "Additional", refund: "Refund" } as const;

/*
  Printable sales report. Money is counted on the date it was received, never on the booking or tour
  date. A partial payment counts only the amount received. Voided payments are listed but not
  counted, and refunds are subtracted.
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

  const transactions = report.payments.filter((payment) => !payment.voidedAt).length;
  const maxMethod = Math.max(1, ...report.byMethod.map((row) => Math.abs(row.net)));
  const time = (timestamp: string) =>
    new Date(timestamp).toLocaleTimeString("en-PH", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="print:text-black print:[&_*]:border-zinc-300 print:[&_*]:bg-transparent print:[&_*]:text-black">
      <PageHeader
        title={title}
        description={`${periodLabel} · by payment date · Philippine time`}
        actions={
          <>
            <div className={SEGMENT} role="group" aria-label="Report period">
              {PERIODS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={period === option}
                  onClick={() => setParams({ date, by: option })}
                >
                  {option === "day" ? "Day" : option === "week" ? "Week" : "Month"}
                </button>
              ))}
            </div>
            <label className="print:hidden">
              <span className="sr-only">
                {period === "day" ? "Date" : "Any date in the period"}
              </span>
              <input
                type="date"
                value={date}
                onChange={(event) =>
                  event.target.value && setParams({ date: event.target.value, by: period })
                }
                className={`${INPUT} w-44`}
              />
            </label>
            <button
              type="button"
              className={`${PRIMARY_BUTTON} print:hidden`}
              onClick={() => window.print()}
            >
              Print
            </button>
          </>
        }
      />

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Received"
          value={formatMoneyShort(report.grossCollected)}
          hint={`Deposits ${formatMoney(report.deposits)} · additional ${formatMoney(report.additionalPayments)}`}
        />
        <StatCard
          label="Refunded"
          value={`− ${formatMoneyShort(report.refunds)}`}
          hint="Paid back to guests"
        />
        <StatCard
          label="Net collected"
          value={formatMoneyShort(report.netCollected)}
          hint="Total sales collection"
          gold
        />
        <StatCard
          label="Transactions"
          value={transactions}
          hint={`${report.bookingsRecorded} new ${report.bookingsRecorded === 1 ? "booking" : "bookings"} in this period`}
        />
      </section>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
        <div className="space-y-5">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Money by method</h2>
            {report.byMethod.length === 0 ? (
              <p className="text-sm text-muted">No payments in this period.</p>
            ) : (
              <ul className="space-y-4">
                {report.byMethod.map((row) => (
                  <li key={row.method}>
                    <p className="mb-1.5 flex justify-between text-sm">
                      <span className="text-cream">{row.method}</span>
                      <span className="text-muted tabular-nums">{formatMoney(row.net)}</span>
                    </p>
                    <span className="block h-3 rounded-r bg-[#1d1a14]">
                      <span
                        aria-hidden
                        className="block h-3 rounded-r bg-gold"
                        style={{ width: `${(Math.max(0, row.net) / maxMethod) * 100}%` }}
                      />
                    </span>
                    <p className="mt-1 text-xs text-muted">
                      {row.count} {row.count === 1 ? "payment" : "payments"}
                      {row.refunded > 0 && ` · ${formatMoney(row.refunded)} refunded`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Other figures</h2>
            <dl className="divide-y divide-white/8 text-sm">
              {[
                ["Bookings recorded", String(report.bookingsRecorded)],
                ["Value of those bookings", formatMoney(report.bookingValue)],
                ["Discounts given", formatMoney(report.discountsGiven)],
                ["Cancelled bookings", String(report.cancelledBookings.length)],
                ["Outstanding, all bookings", formatMoney(report.outstandingNow)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-cream tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="space-y-5">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Transactions</h2>
            {report.payments.length === 0 ? (
              <p className="text-sm text-muted">No payments received in this period.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className={TABLE}>
                  <thead>
                    <tr>
                      <th>{period === "day" ? "Time" : "Date"}</th>
                      <th>Reference</th>
                      <th>Booking</th>
                      <th>Type</th>
                      <th>Method</th>
                      <th className="text-right">Amount</th>
                      <th className="text-right">Balance now</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.payments.map((payment) => {
                      const booking = bookingById.get(payment.bookingId);
                      return (
                        <tr
                          key={payment.id}
                          className={payment.voidedAt ? "opacity-50" : undefined}
                        >
                          <td className="whitespace-nowrap">
                            {period === "day"
                              ? time(payment.createdAt)
                              : formatShortDate(payment.paidOn)}
                          </td>
                          <td className="text-xs text-muted">{payment.referenceNo || "—"}</td>
                          <td>
                            {booking ? (
                              <Link
                                to={PATHS.booking(booking.reference)}
                                className="text-cream hover:text-gold"
                              >
                                {booking.customerName}
                              </Link>
                            ) : (
                              "—"
                            )}
                            <span className="block text-xs text-muted">{booking?.reference}</span>
                          </td>
                          <td>
                            {payment.voidedAt ? "Voided" : KIND_LABELS[payment.kind]}
                            {payment.voidedAt && (
                              <span className="block text-xs text-muted">{payment.voidReason}</span>
                            )}
                          </td>
                          <td>{payment.method}</td>
                          <td
                            className={`text-right whitespace-nowrap tabular-nums ${payment.kind === "refund" ? "text-red-400" : "text-cream"} ${payment.voidedAt ? "line-through" : ""}`}
                          >
                            {payment.kind === "refund" ? "− " : ""}
                            {formatMoney(payment.amount)}
                          </td>
                          <td className="text-right whitespace-nowrap tabular-nums">
                            {booking ? formatMoney(booking.balance) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-muted">
              {report.payments.length} {report.payments.length === 1 ? "entry" : "entries"} · voided
              payments are listed but not counted
            </p>
          </section>

          {period !== "day" && (
            <section className={PANEL}>
              <h2 className={`${PANEL_TITLE} mb-3`}>Days with payments</h2>
              <table className={TABLE}>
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

          {report.cancelledBookings.length > 0 && (
            <section className={PANEL}>
              <h2 className={`${PANEL_TITLE} mb-3`}>Cancelled in this period</h2>
              <table className={TABLE}>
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
                        <span className="block text-xs text-muted">{booking.reference}</span>
                      </td>
                      <td>{booking.cancelReason || "—"}</td>
                      <td className="text-right tabular-nums">
                        {formatMoney(booking.totalAmount)}
                      </td>
                      <td className="text-right tabular-nums">{formatMoney(booking.amountPaid)}</td>
                      <td className="text-right tabular-nums">{formatMoney(booking.refunds)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <footer className="grid grid-cols-2 gap-10 px-2 pt-6 text-xs text-muted">
            <p className="border-t border-white/25 pt-1.5">Prepared by</p>
            <p className="border-t border-white/25 pt-1.5">Checked by</p>
          </footer>
          <p className="px-2 text-xs text-muted">
            Generated {formatDateTime(new Date().toISOString())}
          </p>
        </div>
      </div>
    </div>
  );
}
