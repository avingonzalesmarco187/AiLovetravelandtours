import { useSearchParams } from "react-router";
import { BarChart } from "@forecast/components/BarChart";
import { PageHeader } from "@forecast/components/PageHeader";
import { PANEL, PANEL_TITLE, SEGMENT, TABLE } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import {
  forecastByDay,
  groupForecast,
  packageDemand,
  type Period,
} from "@forecast/domain/analytics";
import { addDays, endOfMonth, formatDate, formatMonth, formatShortDate } from "@forecast/lib/dates";
import { formatMoney, formatMoneyShort, sumAmounts } from "@forecast/lib/money";

const RANGES = {
  past90: { label: "Past 90 days", from: -89, to: 0 },
  next30: { label: "Next 30 days", from: 0, to: 29 },
  next90: { label: "Next 90 days", from: 0, to: 89 },
  next365: { label: "Next 12 months", from: 0, to: 364 },
} as const;
type RangeKey = keyof typeof RANGES;
const PERIODS: readonly Period[] = ["day", "week", "month"];

/*
  Expected tours, passengers and revenue from saved bookings, by day, week or month. Updates
  whenever a booking is added, edited, cancelled or completed. Cancelled bookings are left out.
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

  return (
    <>
      <PageHeader
        title="Forecast"
        description="Upcoming tours, passengers and expected sales from saved bookings, by tour date."
      />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className={SEGMENT} role="group" aria-label="Date range">
          {(Object.keys(RANGES) as RangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={rangeKey === key}
              onClick={() => set({ range: key })}
            >
              {RANGES[key].label}
            </button>
          ))}
        </div>
        <div className={SEGMENT} role="group" aria-label="Group by">
          {PERIODS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={period === option}
              onClick={() => set({ by: option })}
              className="capitalize"
            >
              By {option}
            </button>
          ))}
        </div>
      </div>

      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Totals">
        {[
          ["Bookings", String(totals.bookings)],
          ["Passengers", String(totals.passengers)],
          ["Expected revenue", formatMoney(totals.expectedRevenue)],
          ["Balance still to collect", formatMoney(totals.balanceDue)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-gold/15 bg-ink-2/90 p-4">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</p>
            <p className="mt-2 font-serif text-2xl text-cream tabular-nums">{value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className={PANEL}>
          <h2 className={`${PANEL_TITLE} mb-3`}>Passengers by {period}</h2>
          <BarChart
            title={`Passengers by ${period}, ${RANGES[rangeKey].label.toLowerCase()}`}
            formatValue={(value) => String(Math.round(value))}
            data={rows.map((row) => ({
              label: shortLabelFor(row.start),
              fullLabel: labelFor(row.start),
              value: row.passengers,
              detail: `${row.bookings} bookings`,
            }))}
          />
        </section>
        <section className={PANEL}>
          <h2 className={`${PANEL_TITLE} mb-3`}>Expected revenue by {period}</h2>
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

      <div className="mt-5 grid gap-5 xl:grid-cols-[3fr_2fr]">
        <section className={`${PANEL} overflow-x-auto`}>
          <h2 className={`${PANEL_TITLE} mb-3`}>Breakdown</h2>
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
        <section className={PANEL}>
          <h2 className={`${PANEL_TITLE} mb-3`}>Tour package demand</h2>
          {demand.length === 0 ? (
            <p className="text-sm text-muted">No tours in this period.</p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Tour</th>
                  <th className="text-right">Bookings</th>
                  <th className="text-right">Pax</th>
                  <th className="text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {demand.map((row) => (
                  <tr key={row.tourName}>
                    <td className="text-cream">{row.tourName}</td>
                    <td className="text-right tabular-nums">{row.bookings}</td>
                    <td className="text-right tabular-nums">{row.passengers}</td>
                    <td className="text-right tabular-nums">{formatMoneyShort(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
