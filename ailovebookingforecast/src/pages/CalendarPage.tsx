import { Link, useSearchParams } from "react-router";
import { MonthYearPicker } from "@forecast/components/MonthYearPicker";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge, StatusLegend } from "@forecast/components/StatusBadge";
import { PANEL, SEGMENT, SMALL_BUTTON } from "@forecast/components/styles";
import { TourSummary } from "@forecast/components/TourSummary";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { allToursBetween } from "@forecast/domain/analytics";
import { STATUS_STYLES } from "@forecast/domain/status";
import type { ScheduledTour } from "@forecast/domain/types";
import {
  addDays,
  addMonths,
  dateRange,
  endOfMonth,
  formatDate,
  formatMonth,
  formatShortDate,
  formatWeekday,
  isIsoDate,
  startOfMonth,
  startOfWeek,
} from "@forecast/lib/dates";
import { formatMoney, formatMoneyShort } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { cx } from "@shared/lib/classnames";

type View = "day" | "week" | "month";
const VIEWS: readonly View[] = ["day", "week", "month"];
/* Compact guest table shown to the left of each booking in the day view. */
const GUEST_TABLE =
  "w-full border-collapse text-left text-xs [&_td]:border-b [&_td]:border-white/6 [&_td]:px-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-gold/20 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[10px] [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-muted [&_th]:uppercase";
/* Number of entries shown in a month cell before the + more link. */
const MONTH_CELL_LIMIT = 3;

function _active(entries: readonly ScheduledTour[]): ScheduledTour[] {
  return entries.filter((entry) => entry.booking.tourStatus !== "cancelled");
}

function _pax(entries: readonly ScheduledTour[]): number {
  return _active(entries).reduce((total, entry) => total + entry.tour.pax, 0);
}

/*
  Every tour by tour date, past and upcoming. Cancelled bookings are shown struck through and never
  counted in passenger totals.
*/
export function CalendarPage() {
  const { bookings, today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const view: View = VIEWS.includes(params.get("view") as View)
    ? (params.get("view") as View)
    : "month";
  const requested = params.get("date") ?? "";
  const anchor = isIsoDate(requested) ? requested : today;

  const go = (nextView: View, date: string) => setParams({ view: nextView, date });
  const step = (direction: 1 | -1) =>
    go(
      view,
      view === "day"
        ? addDays(anchor, direction)
        : view === "week"
          ? addDays(anchor, 7 * direction)
          : addMonths(anchor, direction),
    );

  /*
    Handles a selection from the month and year picker. Choosing the current month goes back to
    today.
  */
  const jumpTo = (year: number, month: number) => {
    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
    if (monthStart === startOfMonth(today)) return go(view, today);
    if (view === "month") return go(view, monthStart);
    const day = Math.min(Number(anchor.slice(8, 10)), Number(endOfMonth(monthStart).slice(8, 10)));
    go(view, `${monthStart.slice(0, 8)}${String(day).padStart(2, "0")}`);
  };

  const [from, to] =
    view === "day"
      ? [anchor, anchor]
      : view === "week"
        ? [startOfWeek(anchor), addDays(startOfWeek(anchor), 6)]
        : [startOfWeek(startOfMonth(anchor)), addDays(startOfWeek(endOfMonth(anchor)), 6)];
  const entries = allToursBetween(bookings, from, to);
  const byDate = (date: string) => entries.filter((entry) => entry.tour.tourDate === date);
  const periodEntries =
    view === "month"
      ? entries.filter((entry) => entry.tour.tourDate.slice(0, 7) === anchor.slice(0, 7))
      : entries;
  const activePeriod = _active(periodEntries);
  const expected = activePeriod.reduce((total, entry) => total + (entry.tour.lineTotal ?? 0), 0);

  const title =
    view === "day"
      ? formatDate(anchor)
      : view === "week"
        ? `${formatShortDate(from)} – ${formatDate(to)}`
        : formatMonth(anchor);

  return (
    <>
      <PageHeader
        title="Booking calendar"
        description="Tours by tour date. Click a day to see all its tours, then a booking to open it."
        actions={
          <div className={SEGMENT} role="group" aria-label="Calendar view">
            {VIEWS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => go(option, anchor)}
                className="capitalize"
              >
                {option}
              </button>
            ))}
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={SMALL_BUTTON}
          onClick={() => step(-1)}
          aria-label="Previous"
        >
          ‹
        </button>
        <button type="button" className={SMALL_BUTTON} onClick={() => go(view, today)}>
          Today
        </button>
        <button type="button" className={SMALL_BUTTON} onClick={() => step(1)} aria-label="Next">
          ›
        </button>
        <div className="ml-1">
          <MonthYearPicker selected={anchor} today={today} onSelect={jumpTo}>
            <span>{title}</span>
          </MonthYearPicker>
        </div>
        <p className="ml-auto text-sm text-muted">
          <strong className="text-cream">
            {new Set(activePeriod.map((entry) => entry.booking.id)).size}
          </strong>{" "}
          bookings · <strong className="text-cream">{_pax(periodEntries)}</strong> passengers ·{" "}
          <strong className="text-cream">{formatMoneyShort(expected)}</strong> in tours
        </p>
      </div>
      <StatusLegend className="mb-4" />

      {view === "month" && (
        <div className={`${PANEL} overflow-x-auto p-2 sm:p-3`}>
          <div className="grid min-w-[46rem] grid-cols-7 gap-1">
            {dateRange(from, addDays(from, 6)).map((date) => (
              <div
                key={date}
                className="px-2 py-1 text-xs font-semibold tracking-wider text-gold-light uppercase"
              >
                {formatWeekday(date)}
              </div>
            ))}
            {dateRange(from, to).map((date) => {
              const dayEntries = byDate(date);
              const isOtherMonth = date.slice(0, 7) !== anchor.slice(0, 7);
              const pax = _pax(dayEntries);
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => go("day", date)}
                  aria-label={`${formatDate(date)}: ${dayEntries.length} tours, ${pax} passengers. Show all tours on this day.`}
                  className={cx(
                    "flex min-h-28 flex-col gap-1 rounded-lg border p-1.5 text-left transition-colors hover:border-gold/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-gold",
                    date === today ? "border-gold/70 bg-gold/8" : "border-white/6 bg-ink/40",
                    isOtherMonth && "opacity-45",
                  )}
                >
                  <span className="flex w-full items-center justify-between px-1 text-xs">
                    <span
                      className={cx("font-semibold", date === today ? "text-gold" : "text-cream")}
                    >
                      {Number(date.slice(8))}
                    </span>
                    {pax > 0 && <span className="text-muted">{pax} pax</span>}
                  </span>
                  {dayEntries.slice(0, MONTH_CELL_LIMIT).map((entry) => (
                    <TourSummary
                      key={`${entry.booking.id}-${entry.tour.id}`}
                      entry={entry}
                      compact
                      asLink={false}
                    />
                  ))}
                  {dayEntries.length > MONTH_CELL_LIMIT && (
                    <span className="px-1 text-[11px] text-gold">
                      + {dayEntries.length - MONTH_CELL_LIMIT} more
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "week" && (
        <div className="overflow-x-auto">
          <div className="grid min-w-[56rem] grid-cols-7 gap-2">
            {dateRange(from, to).map((date) => {
              const dayEntries = byDate(date);
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => go("day", date)}
                  aria-label={`${formatDate(date)}: ${dayEntries.length} tours. Show all tours on this day.`}
                  className={cx(
                    "flex min-h-64 flex-col gap-1.5 rounded-xl border p-2 text-left transition-colors hover:border-gold/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-gold",
                    date === today ? "border-gold/70 bg-gold/8" : "border-gold/10 bg-ink-2/80",
                  )}
                >
                  <span className="block px-1">
                    <span className="block text-xs font-semibold tracking-wider text-gold-light uppercase">
                      {formatWeekday(date)}
                    </span>
                    <span className="text-sm text-cream">{formatShortDate(date)}</span>
                    <span className="block text-xs text-muted">{_pax(dayEntries)} pax</span>
                  </span>
                  {dayEntries.map((entry) => (
                    <TourSummary
                      key={`${entry.booking.id}-${entry.tour.id}`}
                      entry={entry}
                      compact
                      asLink={false}
                    />
                  ))}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "day" && (
        <section className={PANEL}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button type="button" className={SMALL_BUTTON} onClick={() => go("month", anchor)}>
              ← Back to month
            </button>
            <p className="text-sm text-muted">
              {_pax(entries)} passengers on {_plural(_bookingCount(entries), "booking")}
            </p>
            <Link to={`${PATHS.tourReport}?date=${anchor}`} className={`${SMALL_BUTTON} ml-auto`}>
              Printable tour report
            </Link>
          </div>
          {entries.length === 0 ? (
            <p className="text-sm text-muted">No tours on this day.</p>
          ) : (
            <div className="space-y-5">
              {[...new Set(entries.map((entry) => entry.tour.tourName))].map((tourName) => {
                const tourEntries = entries.filter((entry) => entry.tour.tourName === tourName);
                return (
                  <div key={tourName}>
                    <h3 className="mb-2 text-xs font-semibold tracking-wider text-gold-light uppercase">
                      {tourName} · {_pax(tourEntries)} pax ·{" "}
                      {_plural(_bookingCount(tourEntries), "booking")}
                    </h3>
                    <div className="space-y-3">
                      {tourEntries.map(({ booking, tour }) => {
                        const isCancelled = booking.tourStatus === "cancelled";
                        return (
                          <article
                            key={`${booking.id}-${tour.id}`}
                            className={cx(
                              "grid gap-4 rounded-lg border-l-4 bg-white/4 p-4 md:grid-cols-2",
                              STATUS_STYLES[booking.displayStatus].accent,
                              isCancelled && "opacity-60",
                            )}
                          >
                            <div className="min-w-0 overflow-x-auto">
                              <h4 className="mb-2 text-xs font-semibold tracking-wider text-gold-light uppercase">
                                Guest list ({booking.guests.length})
                              </h4>
                              {booking.guests.length === 0 ? (
                                <p className="text-sm text-muted">No guest names recorded.</p>
                              ) : (
                                <table className={GUEST_TABLE}>
                                  <thead>
                                    <tr>
                                      <th className="w-8">#</th>
                                      <th>Name</th>
                                      <th>Age</th>
                                      <th>Gender</th>
                                      <th>Nationality</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {booking.guests.map((guest, index) => (
                                      <tr key={`${guest.name}-${index}`}>
                                        <td className="text-muted">{index + 1}</td>
                                        <td className="text-cream">{guest.name}</td>
                                        <td>{guest.age ?? "—"}</td>
                                        <td>{guest.gender || "—"}</td>
                                        <td>{guest.nationality || "—"}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <Link
                                    to={PATHS.booking(booking.reference)}
                                    className={cx(
                                      "font-semibold text-cream hover:text-gold",
                                      isCancelled && "line-through",
                                    )}
                                  >
                                    {booking.customerName}
                                  </Link>
                                  <span className="block text-xs text-muted">
                                    {booking.reference}
                                  </span>
                                </div>
                                <StatusBadge status={booking.displayStatus} />
                              </div>
                              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                                <dt className="text-muted">Type</dt>
                                <dd className="text-cream capitalize">{tour.bookingType}</dd>
                                <dt className="text-muted">Passengers</dt>
                                <dd className="text-cream">{tour.pax}</dd>
                                <dt className="text-muted">Contact</dt>
                                <dd className="text-cream">
                                  {booking.phone || booking.email || "—"}
                                </dd>
                                <dt className="text-muted">Pickup</dt>
                                <dd className="text-cream">{booking.pickupLocation || "—"}</dd>
                                <dt className="text-muted">Total</dt>
                                <dd className="text-cream tabular-nums">
                                  {formatMoney(booking.totalAmount)}
                                </dd>
                                <dt className="text-muted">Balance</dt>
                                <dd className="text-cream tabular-nums">
                                  {formatMoney(booking.balance)}
                                </dd>
                                {booking.specialRequests && (
                                  <>
                                    <dt className="text-muted">Requests</dt>
                                    <dd className="text-cream">{booking.specialRequests}</dd>
                                  </>
                                )}
                              </dl>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </>
  );
}

function _bookingCount(entries: Parameters<typeof _active>[0]): number {
  return new Set(_active(entries).map((entry) => entry.booking.id)).size;
}

function _plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
