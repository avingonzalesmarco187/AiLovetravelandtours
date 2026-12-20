import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BarChart } from "@forecast/components/BarChart";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatCard } from "@forecast/components/StatCard";
import { StatusBadge, StatusLegend } from "@forecast/components/StatusBadge";
import { PANEL, PANEL_TITLE, TABLE } from "@forecast/components/styles";
import { TourSummary } from "@forecast/components/TourSummary";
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
import {
  addDays,
  formatDate,
  formatDateTime,
  formatMonth,
  formatShortDate,
} from "@forecast/lib/dates";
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
    .slice(0, 8);
  const recentPayments = [...payments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8);
  const bookingById = new Map(bookings.map((booking) => [booking.id, booking]));
  const scheduleDays = [...new Set(nextWeek.map((entry) => entry.tour.tourDate))];
  const maxDemand = Math.max(1, ...demand.map((row) => row.passengers));

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Every number comes from saved bookings and payments, and updates on its own."
      />
      <StatusLegend className="mb-5" />

      <section
        aria-label="Summary"
        className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
      >
        <StatCard
          label="Today's bookings"
          value={stats.todaysBookings}
          hint="Tours scheduled today"
          to={PATHS.tourReport}
        />
        <StatCard label="Today's passengers" value={stats.todaysPassengers} to={PATHS.tourReport} />
        <StatCard
          label="Tomorrow's tours"
          value={stats.tomorrowsTours}
          hint={`${stats.tomorrowsPassengers} passengers`}
          to={`${PATHS.tourReport}?date=${addDays(today, 1)}`}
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
          label="Upcoming bookings"
          value={stats.upcomingBookings}
          hint="Tours after today"
          to={PATHS.calendar}
        />
        <StatCard
          label="Completed tours"
          value={stats.completedTours}
          dotClass={STATUS_STYLES.completed_paid.dot}
        />
        <StatCard
          label="Fully paid"
          value={stats.fullyPaid}
          dotClass={STATUS_STYLES.paid.dot}
          to={`${PATHS.bookings}?payment=paid`}
        />
        <StatCard
          label="Partial payments"
          value={stats.partial}
          dotClass={STATUS_STYLES.partial.dot}
          to={`${PATHS.bookings}?payment=partial`}
        />
        <StatCard
          label="Unpaid bookings"
          value={stats.unpaid}
          dotClass={STATUS_STYLES.unpaid.dot}
          to={`${PATHS.bookings}?payment=unpaid`}
        />
        <StatCard
          label="Today's collections"
          value={formatMoney(stats.todaysCollections)}
          hint="Payments received today, less refunds"
          to={PATHS.salesReport}
        />
        <StatCard
          label="Outstanding balances"
          value={formatMoney(stats.outstanding)}
          hint={`Expected ${formatMoneyShort(stats.expectedRevenue)} · collected ${formatMoneyShort(stats.collected)}`}
        />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className={PANEL}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className={PANEL_TITLE}>Upcoming tour schedule</h2>
            <Link to={PATHS.calendar} className="text-xs text-gold hover:underline">
              Open calendar
            </Link>
          </div>
          {scheduleDays.length === 0 ? (
            <p className="text-sm text-muted">No tours in the next 7 days.</p>
          ) : (
            <div className="max-h-[26rem] scrollbar-gold space-y-4 overflow-y-auto pr-1">
              {scheduleDays.map((date) => {
                const entries = nextWeek.filter((entry) => entry.tour.tourDate === date);
                return (
                  <div key={date}>
                    <h3 className="mb-1.5 text-xs font-semibold tracking-wider text-gold-light uppercase">
                      {date === today
                        ? "Today · "
                        : date === addDays(today, 1)
                          ? "Tomorrow · "
                          : ""}
                      {formatDate(date)} ·{" "}
                      {entries.reduce((total, entry) => total + entry.tour.pax, 0)} pax
                    </h3>
                    <div className="space-y-1.5">
                      {entries.map((entry) => (
                        <TourSummary key={`${entry.booking.id}-${entry.tour.id}`} entry={entry} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className={PANEL}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className={PANEL_TITLE}>Recent bookings</h2>
            <Link to={PATHS.bookings} className="text-xs text-gold hover:underline">
              All bookings
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-muted">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className={TABLE}>
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Tour date</th>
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
                          className="font-semibold text-cream hover:text-gold"
                        >
                          {booking.customerName}
                        </Link>
                        <span className="block text-xs text-muted">
                          {booking.reference} ·{" "}
                          {booking.source === "website" ? "Website" : "Walk-in"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">{formatDate(booking.firstTourDate)}</td>
                      <td className="text-right tabular-nums">
                        {formatMoney(booking.totalAmount)}
                      </td>
                      <td>
                        <StatusBadge status={booking.displayStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={PANEL}>
          <h2 className={PANEL_TITLE}>Passengers per day · next 30 days</h2>
          <p className="mb-3 text-xs text-muted">
            From saved bookings, cancelled ones left out.{" "}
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
          <p className="mb-3 text-xs text-muted">By payment date, less refunds. Last 12 months.</p>
          <BarChart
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
          <h2 className={PANEL_TITLE}>Bookings received per day · last 30 days</h2>
          <p className="mb-3 text-xs text-muted">
            Website and walk-in bookings, by the day they were made.
          </p>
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
          <h2 className={PANEL_TITLE}>Tour package popularity</h2>
          <p className="mb-3 text-xs text-muted">
            Tours dated from 30 days ago to 90 days ahead, ranked by passengers.
          </p>
          {demand.length === 0 ? (
            <p className="text-sm text-muted">No tours in this period.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Tour</th>
                  <th className="text-right">Bookings</th>
                  <th className="w-2/5">Passengers</th>
                  <th className="text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {demand.map((row) => (
                  <tr key={row.tourName}>
                    <td className="text-cream">{row.tourName}</td>
                    <td className="text-right tabular-nums">{row.bookings}</td>
                    <td>
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="h-2 rounded-r bg-[#b8922f]"
                          style={{ width: `${(row.passengers / maxDemand) * 100}%` }}
                        />
                        <span className="tabular-nums">{row.passengers}</span>
                      </span>
                    </td>
                    <td className="text-right tabular-nums">{formatMoneyShort(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className={`${PANEL} mt-5`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className={PANEL_TITLE}>Recent payments</h2>
          <Link to={PATHS.salesReport} className="text-xs text-gold hover:underline">
            Sales report
          </Link>
        </div>
        {recentPayments.length === 0 ? (
          <p className="text-sm text-muted">No payments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Received</th>
                  <th>Booking</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th className="text-right">Amount</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((payment) => {
                  const booking = bookingById.get(payment.bookingId);
                  return (
                    <tr key={payment.id} className={payment.voidedAt ? "opacity-50" : undefined}>
                      <td className="whitespace-nowrap">{formatDate(payment.paidOn)}</td>
                      <td>
                        {booking ? (
                          <Link
                            to={PATHS.booking(booking.reference)}
                            className="text-cream hover:text-gold"
                          >
                            {booking.customerName}{" "}
                            <span className="text-xs text-muted">{booking.reference}</span>
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="capitalize">{payment.voidedAt ? "Voided" : payment.kind}</td>
                      <td>{payment.method}</td>
                      <td
                        className={`text-right tabular-nums ${payment.voidedAt ? "line-through" : ""}`}
                      >
                        {formatMoney(netAmount({ ...payment, voidedAt: null }))}
                      </td>
                      <td className="text-xs whitespace-nowrap text-muted">
                        {formatDateTime(payment.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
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
