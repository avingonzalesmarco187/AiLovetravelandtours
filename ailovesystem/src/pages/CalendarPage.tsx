import { Link, useSearchParams } from "react-router";
import { MonthYearPicker } from "@forecast/components/MonthYearPicker";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge, StatusLegend } from "@forecast/components/StatusBadge";
import { PANEL, PRIMARY_BUTTON, SEGMENT } from "@forecast/components/styles";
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
  formatDayTitle,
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
  "w-full border-collapse text-left text-[0.7rem] text-cream [&_td]:px-2 [&_td]:py-1.5 [&_th]:bg-[#1d1a14] [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[0.62rem] [&_th]:font-semibold [&_th]:text-gold";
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

  const navButton =
    "grid size-9 place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold/10";
  return (
    <>
      {view === "day" ? (
        <PageHeader
          eyebrow={
            <button
              type="button"
              onClick={() => go("month", anchor)}
              className="hover:text-gold-light"
            >
              ← Back to month
            </button>
          }
          title={formatDayTitle(anchor)}
          description={`${_pax(entries)} passengers on ${_plural(_bookingCount(entries), "booking")}`}
          actions={
            <Link to={`${PATHS.tourReport}?date=${anchor}`} className={PRIMARY_BUTTON}>
              Printable tour report
            </Link>
          }
        />
      ) : (
        <PageHeader title="Booking calendar" />
      )}

      <div className="mb-5 flex flex-wrap items-center gap-4">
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
        <p className={cx("ml-auto text-[0.95rem] text-cream", view === "day" && "hidden")}>
          {new Set(activePeriod.map((entry) => entry.booking.id)).size} bookings
          <span className="text-muted"> · </span>
          {_pax(periodEntries)} passengers
          <span className="text-muted"> · </span>
          {formatMoneyShort(expected)} in tours
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button type="button" className={navButton} onClick={() => step(-1)} aria-label="Previous">
          ‹
        </button>
        <button
          type="button"
          className="h-9 rounded-full border border-gold/40 px-6 text-sm text-cream transition-colors hover:bg-gold/10"
          onClick={() => go(view, today)}
        >
          Today
        </button>
        <button type="button" className={navButton} onClick={() => step(1)} aria-label="Next">
          ›
        </button>
        <div className="ml-2">
          <MonthYearPicker selected={anchor} today={today} onSelect={jumpTo}>
            <span>{title}</span>
          </MonthYearPicker>
        </div>
      </div>
      {view !== "day" && <StatusLegend className="mb-5" />}

      {view === "month" && (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[46rem] grid-cols-7 gap-2">
            {dateRange(from, addDays(from, 6)).map((date) => (
              <div
                key={date}
                className="pb-1 text-center text-[0.7rem] font-semibold tracking-widest text-gold uppercase"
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
                    "flex min-h-[5.4rem] flex-col gap-0.5 rounded-xl border p-2 text-left transition-colors hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-gold",
                    date === today
                      ? "border-gold bg-[#14120e]"
                      : isOtherMonth
                        ? "border-transparent bg-[#0e0d0a]"
                        : "border-white/8 bg-[#14120e]",
                  )}
                >
                  <span className="mb-0.5 flex w-full items-baseline justify-between px-0.5">
                    <span
                      className={cx(
                        "text-[0.95rem] font-semibold",
                        date === today
                          ? "text-gold"
                          : isOtherMonth
                            ? "text-muted/50"
                            : "text-cream",
                      )}
                    >
                      {Number(date.slice(8))}
                    </span>
                    {pax > 0 && <span className="text-[0.7rem] text-muted">{pax} pax</span>}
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
                    <span className="px-0.5 text-[11px] font-semibold text-gold">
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

      {view === "day" &&
        (entries.length === 0 ? (
          <p className={`${PANEL} text-sm text-muted`}>No tours on this day.</p>
        ) : (
          <div className="space-y-6">
            {[...new Set(entries.map((entry) => entry.tour.tourName))].map((tourName) => {
              const tourEntries = entries.filter((entry) => entry.tour.tourName === tourName);
              return (
                <section key={tourName}>
                  <h2 className="mb-2.5 font-sans text-xs font-semibold tracking-wider text-gold uppercase">
                    {tourName} · {_pax(tourEntries)} pax ·{" "}
                    {_plural(_bookingCount(tourEntries), "booking")}
                  </h2>
                  <div className="space-y-2.5">
                    {tourEntries.map(({ booking, tour }) => {
                      const isCancelled = booking.tourStatus === "cancelled";
                      return (
                        <article
                          key={`${booking.id}-${tour.id}`}
                          className={cx(
                            "grid gap-5 rounded-lg border border-l-4 border-gold/30 bg-[#14120e] p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]",
                            STATUS_STYLES[booking.displayStatus].accent,
                            isCancelled && "opacity-60",
                          )}
                        >
                          <div className="min-w-0 overflow-x-auto md:border-r md:border-white/8 md:pr-5">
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
                                      <td>{index + 1}</td>
                                      <td>{guest.name}</td>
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
                            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <Link
                                  to={PATHS.booking(booking.reference)}
                                  className={cx(
                                    "text-lg font-semibold text-gold-light underline underline-offset-4 hover:text-gold",
                                    isCancelled && "line-through",
                                  )}
                                >
                                  {booking.customerName}
                                </Link>
                                <span className="block text-sm text-muted">
                                  {booking.reference}
                                </span>
                              </div>
                              <StatusBadge
                                status={booking.displayStatus}
                                className="min-w-36 justify-center"
                              />
                            </div>
                            <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3 [&_dd]:inline [&_dd]:text-cream [&_dt]:mr-2 [&_dt]:inline [&_dt]:text-muted">
                              <div>
                                <dt>Type</dt>
                                <dd className="capitalize">{tour.bookingType}</dd>
                              </div>
                              <div>
                                <dt>Passengers</dt>
                                <dd>{_plural(tour.pax, "guest")}</dd>
                              </div>
                              <div>
                                <dt>Pickup</dt>
                                <dd>{booking.pickupLocation || "—"}</dd>
                              </div>
                              <div>
                                <dt>Contact</dt>
                                <dd>{booking.phone || booking.email || "—"}</dd>
                              </div>
                              <div>
                                <dt>Total</dt>
                                <dd className="tabular-nums">{formatMoney(booking.totalAmount)}</dd>
                              </div>
                              <div>
                                <dt>Balance</dt>
                                <dd className="tabular-nums">{formatMoney(booking.balance)}</dd>
                              </div>
                              {booking.specialRequests && (
                                <div className="sm:col-span-3">
                                  <dt>Requests</dt>
                                  <dd>{booking.specialRequests}</dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ))}
    </>
  );
}

function _bookingCount(entries: Parameters<typeof _active>[0]): number {
  return new Set(_active(entries).map((entry) => entry.booking.id)).size;
}

function _plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
