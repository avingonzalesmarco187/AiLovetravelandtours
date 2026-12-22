import { useSearchParams } from "react-router";
import { BarChart } from "@forecast/components/BarChart";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatCard } from "@forecast/components/StatCard";
import { PANEL, TABLE } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import {
  forecastByDay,
  groupForecast,
  packageDemand,
  type Period,
} from "@forecast/domain/analytics";
import { addDays, endOfMonth, formatDate, formatMonth, formatShortDate } from "@forecast/lib/dates";
import { formatMoney, formatMoneyShort, sumAmounts } from "@forecast/lib/money";
import { cx } from "@shared/lib/classnames";

const RANGES = {
  next7: { label: "Next 7 days", from: 0, to: 6 },
  next30: { label: "Next 30 days", from: 0, to: 29 },
  next90: { label: "Next 90 days", from: 0, to: 89 },
  next365: { label: "Next 12 months", from: 0, to: 364 },
  past90: { label: "Past 90 days", from: -89, to: 0 },
} as const;
type RangeKey = keyof typeof RANGES;
const PERIODS: readonly Period[] = ["day", "week", "month"];

/*
  Expected tours, passengers and revenue from saved bookings, by day, week or month. Updates
  whenever a booking is added, edited, cancelled or completed. Cancelled bookings are excluded.
*/
export function ForecastPage() {
  const { bookings, today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const rangeKey: RangeKey =
    (params.get("range") as RangeKey) in RANGES ? (params.get("range") as RangeKey) : "next30";
  const requestedPeriod = params.get("by") as Period;
  const range = RANGES[rangeKey];
  const period: Period = PERIODS.includes(requestedPeriod)
    ? requestedPeriod
    : rangeKey === "next365"
      ? "month"
      : rangeKey === "next90"
        ? "week"
        : rangeKey === "next30"
          ? "week"
          : "day";

  const from = addDays(today, range.from);
  const to =
    rangeKey === "next365" ? endOfMonth(addDays(today, range.to)) : addDays(today, range.to);
  const days = forecastByDay(bookings, from, to);
  const rows = groupForecast(days, period);
  const demand = packageDemand(bookings, from, to);
  const totals = {
    bookings: new Set(
      bookings
        .filter((booking) => booking.tourStatus !== "cancelled")
        .filter((booking) =>
          booking.tours.some((tour) => tour.tourDate >= from && tour.tourDate <= to),
        )
        .map((booking) => booking.id),
    ).size,
    passengers: rows.reduce((total, row) => total + row.passengers, 0),
    expectedRevenue: sumAmounts(rows.map((row) => row.expectedRevenue)),
    balanceDue: sumAmounts(rows.map((row) => row.balanceDue)),
  };
  const labelFor = (start: string) =>
    period === "month"
      ? formatMonth(start)
      : period === "week"
        ? `Week of ${formatShortDate(start)}`
        : formatDate(start);
  const shortLabelFor = (start: string) =>
    period === "month" ? formatMonth(start).slice(0, 3) : formatShortDate(start);

  const set = (next: { range?: RangeKey; by?: Period }) =>
    setParams({ range: next.range ?? rangeKey, ...(next.by ? { by: next.by } : {}) });

  const topDemand = Math.max(1, ...demand.map((row) => row.bookings));

  return (
    <>
      <PageHeader
        title="Forecast"
        description="Upcoming tours, passengers and expected sales by tour date"
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {(Object.keys(RANGES) as RangeKey[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={rangeKey === key}
            onClick={() => set({ range: key })}
            className={cx(
              "h-9 rounded-full px-5 text-sm font-semibold transition-colors",
              rangeKey === key ? "bg-gold text-ink" : "bg-[#1d1a14] text-cream hover:text-gold",
            )}
          >
            {RANGES[key].label}
          </button>
        ))}
        <div
          className="ml-auto flex items-center gap-1 rounded-full border border-gold/30 bg-[#0f0e0b] p-1 pl-4 text-sm"
          role="group"
          aria-label="Group by"
        >
          <span className="mr-3 text-muted">Group by</span>
          {PERIODS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={period === option}
              onClick={() => set({ by: option })}
              className={cx(
                "rounded-full px-4 py-1.5 capitalize transition-colors",
                period === option
                  ? "bg-[#26231a] font-semibold text-gold"
                  : "text-cream hover:text-gold",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <section className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Totals">
        <StatCard label="Bookings" value={String(totals.bookings)} />
        <StatCard label="Passengers" value={String(totals.passengers)} />
        <StatCard label="Expected revenue" value={formatPeso(totals.expectedRevenue)} gold />
        <StatCard label="To collect" value={formatPeso(totals.balanceDue)} gold />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className={`${PANEL} sm:p-6`}>
          <h2 className="font-serif text-2xl text-cream">Passengers by {period}</h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            {RANGES[rangeKey].label} · {period === "day" ? "daily" : `${period}ly`} totals,{" "}
            {totals.passengers} passengers
          </p>
          <BarChart
            title={`Passengers by ${period}, ${RANGES[rangeKey].label.toLowerCase()}`}
            formatValue={(value) => String(Math.round(value))}
            height={250}
            data={rows.map((row) => ({
              label: shortLabelFor(row.start),
              fullLabel: labelFor(row.start),
              value: row.passengers,
              detail: `${row.bookings} bookings`,
            }))}
          />
        </section>
        <section className={`${PANEL} sm:p-6`}>
          <h2 className="font-serif text-2xl text-cream">Tour package demand</h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            Bookings by package, {RANGES[rangeKey].label.toLowerCase()}
          </p>
          {demand.length === 0 ? (
            <p className="text-sm text-muted">No tours in this period.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th className="!pl-0">Package</th>
                  <th className="text-right">Bkgs</th>
                  <th className="w-[45%]">Demand</th>
                </tr>
              </thead>
              <tbody>
                {demand.map((row) => (
                  <tr key={row.tourName}>
                    <td className="!pl-0 text-cream">{row.tourName}</td>
                    <td className="text-right font-semibold text-cream tabular-nums">
                      {row.bookings}
                    </td>
                    <td className="!pr-0">
                      <span
                        className="block h-2 overflow-hidden rounded-full bg-[#1d1a14]"
                        title={`${row.passengers} pax · ${formatMoneyShort(row.revenue)}`}
                      >
                        <span
                          className="block h-full rounded-full bg-gold"
                          style={{ width: `${(row.bookings / topDemand) * 100}%` }}
                        />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className={`${PANEL} overflow-x-auto sm:p-6`}>
          <h2 className="mb-4 font-serif text-2xl text-cream">Breakdown</h2>
          <table className={TABLE}>
            <thead>
              <tr>
                <th>{period === "day" ? "Date" : period === "week" ? "Week" : "Month"}</th>
                <th className="text-right">Bookings</th>
                <th className="text-right">Passengers</th>
                <th className="text-right">Expected revenue</th>
                <th className="text-right">To collect</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.start} className={row.start === today ? "bg-gold/8" : undefined}>
                  <td className="whitespace-nowrap text-cream">{labelFor(row.start)}</td>
                  <td className="text-right tabular-nums">{row.bookings}</td>
                  <td className="text-right tabular-nums">{row.passengers}</td>
                  <td className="text-right tabular-nums">{formatMoney(row.expectedRevenue)}</td>
                  <td className="text-right tabular-nums">{formatMoney(row.balanceDue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">
            A booking with tours on several days is counted on each of those days. Charges,
            discounts and balances count on its first tour date.
          </p>
        </section>
        <section className={`${PANEL} sm:p-6`}>
          <h2 className="font-serif text-2xl text-cream">Expected revenue by {period}</h2>
          <p className="mt-1 mb-4 text-sm text-muted">{RANGES[rangeKey].label}</p>
          <BarChart
            title={`Expected revenue by ${period}, ${RANGES[rangeKey].label.toLowerCase()}`}
            formatValue={formatMoneyShort}
            data={rows.map((row) => ({
              label: shortLabelFor(row.start),
              fullLabel: labelFor(row.start),
              value: row.expectedRevenue,
              detail: `${formatMoney(row.balanceDue)} still to collect`,
            }))}
          />
        </section>
      </div>
    </>
  );
}

/* ₱642,500 without the centavos, for the headline figures. */
function formatPeso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-PH")}`;
}
