import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge, StatusLegend } from "@forecast/components/StatusBadge";
import {
  INPUT,
  LABEL,
  PANEL,
  PRIMARY_BUTTON,
  SELECT,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { DISPLAY_STATUSES, STATUS_STYLES } from "@forecast/domain/status";
import type { Booking } from "@forecast/domain/types";
import { formatDate, formatShortDate, manilaDate } from "@forecast/lib/dates";
import { formatMoney, sumAmounts } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { cx } from "@shared/lib/classnames";

const PAGE = 50;

const FILTER_KEYS = [
  "q",
  "status",
  "payment",
  "source",
  "tour",
  "tourFrom",
  "tourTo",
  "bookedFrom",
  "bookedTo",
  "sort",
] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

const SORTS = {
  tourDesc: "Tour date, latest first",
  tourAsc: "Tour date, earliest first",
  createdDesc: "Newest bookings first",
  balanceDesc: "Largest balance first",
} as const;
type Sort = keyof typeof SORTS;

function _matchesText(booking: Booking, query: string): boolean {
  if (!query) return true;
  const haystack = [
    booking.reference,
    booking.customerName,
    booking.email,
    booking.phone,
    booking.pickupLocation,
    ...booking.guests.map((guest) => guest.name),
    ...booking.tours.map((tour) => tour.tourName),
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/* Every booking, with search and filters kept in the address so a filtered list can be bookmarked. */
export function BookingsPage() {
  const { bookings } = useBookingData();
  const [params, setParams] = useSearchParams();
  const [shown, setShown] = useState(PAGE);
  const get = (key: FilterKey) => params.get(key) ?? "";
  const set = (key: FilterKey, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setShown(PAGE);
  };

  const tourNames = [
    ...new Set(bookings.flatMap((booking) => booking.tours.map((tour) => tour.tourName))),
  ].sort();
  const sort: Sort = get("sort") in SORTS ? (get("sort") as Sort) : "tourDesc";
  const filtered = bookings
    .filter((booking) => _matchesText(booking, get("q").trim()))
    .filter((booking) => !get("status") || booking.displayStatus === get("status"))
    .filter(
      (booking) =>
        !get("payment") ||
        (booking.tourStatus !== "cancelled" && booking.paymentStatus === get("payment")),
    )
    .filter((booking) => !get("source") || booking.source === get("source"))
    .filter(
      (booking) => !get("tour") || booking.tours.some((tour) => tour.tourName === get("tour")),
    )
    .filter(
      (booking) =>
        (!get("tourFrom") && !get("tourTo")) ||
        booking.tours.some(
          (tour) =>
            (!get("tourFrom") || tour.tourDate >= get("tourFrom")) &&
            (!get("tourTo") || tour.tourDate <= get("tourTo")),
        ),
    )
    .filter((booking) => {
      const booked = manilaDate(booking.createdAt);
      return (
        (!get("bookedFrom") || booked >= get("bookedFrom")) &&
        (!get("bookedTo") || booked <= get("bookedTo"))
      );
    })
    .sort((a, b) => {
      switch (sort) {
        case "tourAsc":
          return (a.firstTourDate ?? "").localeCompare(b.firstTourDate ?? "");
        case "createdDesc":
          return b.createdAt.localeCompare(a.createdAt);
        case "balanceDesc":
          return b.balance - a.balance;
        default:
          return (b.firstTourDate ?? "").localeCompare(a.firstTourDate ?? "");
      }
    });
  const active = filtered.filter((booking) => booking.tourStatus !== "cancelled");
  const hasFilters = FILTER_KEYS.some((key) => key !== "sort" && get(key));

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Website and walk-in bookings in one list."
        actions={
          <Link to={PATHS.newBooking} className={PRIMARY_BUTTON}>
            + Walk-in booking
          </Link>
        }
      />

      <section className={`${PANEL} mb-4`} aria-label="Search and filters">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="sm:col-span-2">
            <span className={LABEL}>Search</span>
            <input
              type="search"
              value={get("q")}
              onChange={(event) => set("q", event.target.value)}
              placeholder="Name, reference, phone, email or tour"
              className={INPUT}
            />
          </label>
          <label>
            <span className={LABEL}>Status</span>
            <select
              value={get("status")}
              onChange={(event) => set("status", event.target.value)}
              className={SELECT}
            >
              <option value="">All statuses</option>
              {DISPLAY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_STYLES[status].colorName} · {STATUS_STYLES[status].label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className={LABEL}>Tour package</span>
            <select
              value={get("tour")}
              onChange={(event) => set("tour", event.target.value)}
              className={SELECT}
            >
              <option value="">All tours</option>
              {tourNames.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className={LABEL}>Tour date from</span>
            <input
              type="date"
              value={get("tourFrom")}
              onChange={(event) => set("tourFrom", event.target.value)}
              className={INPUT}
            />
          </label>
          <label>
            <span className={LABEL}>Tour date to</span>
            <input
              type="date"
              value={get("tourTo")}
              onChange={(event) => set("tourTo", event.target.value)}
              className={INPUT}
            />
          </label>
          <label>
            <span className={LABEL}>Booked from</span>
            <input
              type="date"
              value={get("bookedFrom")}
              onChange={(event) => set("bookedFrom", event.target.value)}
              className={INPUT}
            />
          </label>
          <label>
            <span className={LABEL}>Booked to</span>
            <input
              type="date"
              value={get("bookedTo")}
              onChange={(event) => set("bookedTo", event.target.value)}
              className={INPUT}
            />
          </label>
          <label>
            <span className={LABEL}>Payment</span>
            <select
              value={get("payment")}
              onChange={(event) => set("payment", event.target.value)}
              className={SELECT}
            >
              <option value="">Any payment status</option>
              <option value="paid">Fully paid</option>
              <option value="partial">Partial payment</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </label>
          <label>
            <span className={LABEL}>Source</span>
            <select
              value={get("source")}
              onChange={(event) => set("source", event.target.value)}
              className={SELECT}
            >
              <option value="">Website and walk-in</option>
              <option value="website">Website</option>
              <option value="walk_in">Walk-in</option>
            </select>
          </label>
          <label>
            <span className={LABEL}>Sort</span>
            <select
              value={sort}
              onChange={(event) => set("sort", event.target.value)}
              className={SELECT}
            >
              {(Object.keys(SORTS) as Sort[]).map((key) => (
                <option key={key} value={key}>
                  {SORTS[key]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={!hasFilters}
              onClick={() => setParams(sort === "tourDesc" ? {} : { sort }, { replace: true })}
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          <strong className="text-cream">{filtered.length}</strong> bookings ·{" "}
          {formatMoney(sumAmounts(active.map((booking) => booking.totalAmount)))} total ·{" "}
          {formatMoney(sumAmounts(active.map((booking) => Math.max(0, booking.balance))))} still to
          collect
          {filtered.length !== active.length && " (cancelled bookings not counted)"}
        </p>
        <StatusLegend className="ml-auto" />
      </div>

      <section className={`${PANEL} overflow-x-auto p-0 sm:p-0`}>
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-muted">No bookings match these filters.</p>
        ) : (
          <table className={TABLE}>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Tours</th>
                <th className="text-right">Pax</th>
                <th className="text-right">Total</th>
                <th className="text-right">Paid</th>
                <th className="text-right">Balance</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, shown).map((booking) => (
                <tr
                  key={booking.id}
                  className={cx(
                    "border-l-4",
                    STATUS_STYLES[booking.displayStatus].accent,
                    booking.tourStatus === "cancelled" && "opacity-60",
                  )}
                >
                  <td className="min-w-48">
                    <Link
                      to={PATHS.booking(booking.reference)}
                      className="font-semibold text-cream hover:text-gold"
                    >
                      {booking.customerName}
                    </Link>
                    <span className="block text-xs text-muted">
                      {booking.reference} · {booking.source === "website" ? "Website" : "Walk-in"} ·
                      booked {formatShortDate(manilaDate(booking.createdAt))}
                    </span>
                    {booking.phone && (
                      <span className="block text-xs text-muted">{booking.phone}</span>
                    )}
                  </td>
                  <td className="min-w-56">
                    {booking.tours.map((tour) => (
                      <span key={tour.id} className="block">
                        <span className="text-cream">{formatDate(tour.tourDate)}</span>{" "}
                        <span className="text-muted">
                          · {tour.tourName} ({tour.bookingType})
                        </span>
                      </span>
                    ))}
                  </td>
                  <td className="text-right tabular-nums">{booking.pax}</td>
                  <td className="text-right whitespace-nowrap tabular-nums">
                    {formatMoney(booking.totalAmount)}
                    {booking.needsQuote && (
                      <span className="block text-xs text-yellow-200">+ quote</span>
                    )}
                  </td>
                  <td className="text-right whitespace-nowrap tabular-nums">
                    {formatMoney(booking.amountPaid)}
                  </td>
                  <td className="text-right whitespace-nowrap tabular-nums">
                    {formatMoney(booking.balance)}
                  </td>
                  <td>
                    <StatusBadge status={booking.displayStatus} />
                  </td>
                  <td className="whitespace-nowrap">
                    <Link
                      to={PATHS.booking(booking.reference)}
                      className="text-xs text-gold hover:underline"
                    >
                      View
                    </Link>
                    <span className="text-muted"> · </span>
                    <Link
                      to={PATHS.voucher(booking.reference)}
                      className="text-xs text-gold hover:underline"
                    >
                      Voucher
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {filtered.length > shown && (
        <div className="mt-4 text-center">
          <button
            type="button"
            className={SMALL_BUTTON}
            onClick={() => setShown((count) => count + PAGE)}
          >
            Show {Math.min(PAGE, filtered.length - shown)} more
          </button>
        </div>
      )}
    </>
  );
}
