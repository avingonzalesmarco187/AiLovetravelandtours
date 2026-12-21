import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BarChart } from "@forecast/components/BarChart";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatCard } from "@forecast/components/StatCard";
import { StatusBadge } from "@forecast/components/StatusBadge";
import { PANEL, PANEL_TITLE, TABLE } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import {
  bookingsReceivedByDay,
  dashboardStats,
  forecastByDay,
  monthlyCollections,
  netAmount,
  packageDemand,
  toursBetween,
} from "@forecast/domain/analytics";
import { STATUS_STYLES } from "@forecast/domain/status";
import { addDays, formatDate, formatMonth, formatShortDate } from "@forecast/lib/dates";
import { formatMoney, formatMoneyShort } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { vanDaySummary, type VanTransfer } from "@forecast/vantransfer/transfers";

/* Overview of today, with headline figures, the coming week, recent activity and trends. */
export function DashboardPage() {
  const { bookings, payments, today } = useBookingData();
  const stats = dashboardStats(bookings, payments, today);
  const vans = useVanTransfers(today, addDays(today, 1));
  const vanCard = (direction: VanTransfer["direction"], route: string) => {
    if (vans === "error") return { value: "—", hint: "Van transfers couldn't be loaded" };
    if (vans === null) return { value: "…", hint: route };
    const now = vanDaySummary(vans, today, direction);
    const next = vanDaySummary(vans, addDays(today, 1), direction);
    return {
      value: `${now.pax} pax`,
      hint: `${route} · ${now.transfers} ${now.transfers === 1 ? "transfer" : "transfers"} · tomorrow ${next.pax} pax`,
    };
  };
  const arrivals = vanCard("arrival", "Airport to Town");
  const departures = vanCard("departure", "Town to Airport");
  const nextWeek = toursBetween(bookings, today, addDays(today, 6));
  const forecast = forecastByDay(bookings, today, addDays(today, 29));
  const months = monthlyCollections(payments, today, 12);
  const received = bookingsReceivedByDay(bookings, addDays(today, -29), today);
  const demand = packageDemand(bookings, addDays(today, -30), addDays(today, 90)).slice(0, 8);
  const recentBookings = [...bookings]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);
  const recentPayments = [...payments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);
  const bookingById = new Map(bookings.map((booking) => [booking.id, booking]));
  const maxDemand = Math.max(1, ...demand.map((row) => row.passengers));

  return (
    <>
      <PageHeader title="Dashboard" description="Today · Coron, Palawan · Philippine time" />

      <section
        aria-label="Summary"
        className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
      >
        <StatCard
          label="Today's bookings"
          value={stats.todaysBookings}
          hint="Tours scheduled today"
          to={PATHS.tourReport}
        />
        <StatCard
          label="Today's passengers"
          value={stats.todaysPassengers}
          hint="On today's tours"
          to={PATHS.tourReport}
        />
        <StatCard
          label="Today's collections"
          value={formatMoneyShort(stats.todaysCollections)}
          hint="Received today, less refunds"
          to={PATHS.salesReport}
          gold
        />
        <StatCard
          label="Van arrivals today"
          value={arrivals.value}
          hint={arrivals.hint}
          to={`${PATHS.van}?from=${today}&days=1`}
        />
        <StatCard
          label="Van departures today"
          value={departures.value}
          hint={departures.hint}
          to={`${PATHS.van}?from=${today}&days=1`}
        />
        <StatCard
          label="Unpaid bookings"
          value={stats.unpaid}
          dotClass={STATUS_STYLES.unpaid.dot}
          hint="No payment yet"
          to={`${PATHS.bookings}?payment=unpaid`}
        />
        <StatCard
          label="Partial payments"
          value={stats.partial}
          dotClass={STATUS_STYLES.partial.dot}
          hint="Deposit received"
          to={`${PATHS.bookings}?payment=partial`}
        />
        <StatCard
          label="Fully paid"
          value={stats.fullyPaid}
          dotClass={STATUS_STYLES.paid.dot}
          hint="Nothing left to collect"
          to={`${PATHS.bookings}?payment=paid`}
        />
        <StatCard
          label="Completed tours"
          value={stats.completedTours}
          dotClass={STATUS_STYLES.completed_paid.dot}
          hint="Marked as done"
        />
        <StatCard
          label="Outstanding balances"
          value={formatMoneyShort(stats.outstanding)}
          hint={`Expected ${formatMoneyShort(stats.expectedRevenue)} · collected ${formatMoneyShort(stats.collected)}`}
          gold
        />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className={PANEL}>
          <h2 className={PANEL_TITLE}>Bookings received per day</h2>
          <p className="mb-3 text-xs text-muted">Last 30 days · website and walk-in</p>
          <BarChart
            title="Bookings received per day for the last 30 days"
            formatValue={(value) => String(Math.round(value))}
            data={received.map((day) => ({
              label: formatShortDate(day.date),
              fullLabel: formatDate(day.date),
              value: day.count,
            }))}
          />
        </section>

        <section className={PANEL}>
          <h2 className={PANEL_TITLE}>Passengers per day</h2>
          <p className="mb-3 text-xs text-muted">
            Next 30 days · cancelled bookings left out ·{" "}
            <Link to={PATHS.forecast} className="text-gold hover:underline">
              Full forecast
            </Link>
          </p>
          <BarChart
            title="Passengers per day for the next 30 days"
            formatValue={(value) => String(Math.round(value))}
            data={forecast.map((day) => ({
              label: formatShortDate(day.date),
              fullLabel: formatDate(day.date),
              value: day.passengers,
              detail: `${day.bookings} bookings · ${formatMoney(day.expectedRevenue)} expected`,
            }))}
          />
        </section>

        <section className={PANEL}>
          <h2 className={PANEL_TITLE}>Money collected per month</h2>
          <p className="mb-3 text-xs text-muted">Last 12 months · by payment date, less refunds</p>
          <BarChart
            kind="line"
            title="Money collected per month for the last 12 months"
            formatValue={formatMoneyShort}
            data={months.map((month) => ({
              label: formatMonth(month.month).slice(0, 3),
              fullLabel: formatMonth(month.month),
              value: month.amount,
            }))}
          />
        </section>

        <section className={PANEL}>
          <h2 className={PANEL_TITLE}>Tour package popularity</h2>
          <p className="mb-4 text-xs text-muted">
            Passengers on tours from 30 days ago to 90 days ahead
          </p>
          {demand.length === 0 ? (
            <p className="text-sm text-muted">No tours in this period.</p>
          ) : (
            <ul className="space-y-3">
              {demand.map((row) => (
                <li
                  key={row.tourName}
                  className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm"
                  title={`${row.bookings} bookings · ${formatMoney(row.revenue)}`}
                >
                  <span className="truncate text-cream">{row.tourName}</span>
                  <span className="h-3 rounded-r bg-[#1d1a14]">
                    <span
                      aria-hidden
                      className="block h-3 rounded-r bg-gold"
                      style={{ width: `${(row.passengers / maxDemand) * 100}%` }}
                    />
                  </span>
                  <span className="w-16 text-right text-muted tabular-nums">
                    {row.passengers} pax
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <section className={PANEL}>
          <PanelHead title="Upcoming tour schedule" to={PATHS.calendar} />
          {nextWeek.length === 0 ? (
            <p className="text-sm text-muted">No tours in the next 7 days.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Tour</th>
                  <th className="text-right">Pax</th>
                </tr>
              </thead>
              <tbody>
                {nextWeek.slice(0, 8).map((entry) => (
                  <tr key={`${entry.booking.id}-${entry.tour.id}`}>
                    <td className="whitespace-nowrap">
                      {entry.tour.tourDate === today
                        ? "Today"
                        : formatShortDate(entry.tour.tourDate)}
                    </td>
                    <td>
                      <Link
                        to={PATHS.booking(entry.booking.reference)}
                        className="text-cream hover:text-gold"
                      >
                        {entry.tour.tourName}
                      </Link>
                      <span className="block text-xs text-muted">{entry.booking.customerName}</span>
                    </td>
                    <td className="text-right tabular-nums">{entry.tour.pax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className={PANEL}>
          <PanelHead title="Recent bookings" to={PATHS.bookings} />
          {recentBookings.length === 0 ? (
            <p className="text-sm text-muted">No bookings yet.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Guest</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <Link
                        to={PATHS.booking(booking.reference)}
                        className="text-cream hover:text-gold"
                      >
                        {booking.customerName}
                      </Link>
                      <span className="block text-xs text-muted">{booking.reference}</span>
                    </td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {formatMoney(booking.totalAmount)}
                    </td>
                    <td>
                      <StatusBadge status={booking.displayStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className={PANEL}>
          <PanelHead title="Recent payments" to={PATHS.salesReport} />
          {recentPayments.length === 0 ? (
            <p className="text-sm text-muted">No payments recorded yet.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Method</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((payment) => {
                  const booking = bookingById.get(payment.bookingId);
                  return (
                    <tr key={payment.id} className={payment.voidedAt ? "opacity-50" : undefined}>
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
                        <span className="block text-xs text-muted">
                          {formatShortDate(payment.paidOn)} ·{" "}
                          {payment.voidedAt ? "Voided" : payment.kind}
                        </span>
                      </td>
                      <td className="capitalize">{payment.method}</td>
                      <td
                        className={`text-right whitespace-nowrap tabular-nums ${payment.kind === "refund" ? "text-red-400" : ""} ${payment.voidedAt ? "line-through" : ""}`}
                      >
                        {formatMoney(netAmount({ ...payment, voidedAt: null }))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}

function PanelHead({ title, to }: { title: string; to: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className={PANEL_TITLE}>{title}</h2>
      <Link to={to} className="text-xs text-gold hover:underline">
        View all
      </Link>
    </div>
  );
}

/*
  Van transfers for the dashboard cards, from the first day to the last. null while loading, and
  "error" when they can't be read, for example before backend/vantransfer.sql has been run.
*/
function useVanTransfers(from: string, to: string): VanTransfer[] | null | "error" {
  const { transfers } = useServices();
  const [state, setState] = useState<VanTransfer[] | null | "error">(null);
  useEffect(() => {
    let isCurrent = true;
    transfers
      .listRange(from, to)
      .then((loaded) => isCurrent && setState(loaded))
      .catch(() => isCurrent && setState("error"));
    return () => {
      isCurrent = false;
    };
  }, [transfers, from, to]);
  return state;
}
