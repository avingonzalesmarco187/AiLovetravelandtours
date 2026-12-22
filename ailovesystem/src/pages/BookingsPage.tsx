import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge } from "@forecast/components/StatusBadge";
import { OUTLINE_BUTTON, PANEL, TABLE } from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { DISPLAY_STATUSES, STATUS_STYLES } from "@forecast/domain/status";
import type { Booking } from "@forecast/domain/types";
import { formatShortDate, manilaToday } from "@forecast/lib/dates";
import { formatMoney, sumAmounts } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { cx } from "@shared/lib/classnames";

const PAGE = 25;

/*
  The payment filter has no control on this page. It is set by the dashboard's Fully paid, Partial
  and Unpaid cards and appears as a removable chip above the list.
*/
const FILTER_KEYS = ["q", "status", "payment", "source", "tour", "sort"] as const;

const PAYMENT_LABELS: Record<string, string> = {
  paid: "Fully paid",
  partial: "Partial payment",
  unpaid: "Unpaid",
};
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

/* All bookings. Search and filters are kept in the URL, so a filtered list can be bookmarked. */
export function BookingsPage() {
  const { bookings } = useBookingData();
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const get = (key: FilterKey) => params.get(key) ?? "";
  const set = (key: FilterKey, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setPage(1);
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

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const currentPage = Math.min(page, pageCount);
  const firstShown = (currentPage - 1) * PAGE;
  const visible = filtered.slice(firstShown, firstShown + PAGE);
  const filterControl =
    "field-select h-9 rounded-lg border border-white/8 bg-[#0d0c09] pr-9 pl-3 text-sm text-cream focus:border-gold/60 focus:outline-none";

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Website and walk-in bookings in one list."
        actions={
          <button
            type="button"
            className={OUTLINE_BUTTON}
            onClick={() => _downloadCsv(filtered)}
            disabled={filtered.length === 0}
          >
            Export list
          </button>
        }
      />

      <section
        className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-gold/30 bg-[#14120e] p-2.5"
        aria-label="Search and filters"
      >
        <label className="min-w-56 flex-[2]">
          <span className="sr-only">Search</span>
          <input
            type="search"
            value={get("q")}
            onChange={(event) => set("q", event.target.value)}
            placeholder="Name, reference, phone, email or tour"
            className="h-9 w-full rounded-lg border border-white/8 bg-[#0d0c09] px-4 text-sm text-cream placeholder:text-muted/70 focus:border-gold/60 focus:outline-none"
          />
        </label>
        <label className="flex-1">
          <span className="sr-only">Source</span>
          <select
            value={get("source")}
            onChange={(event) => set("source", event.target.value)}
            className={`${filterControl} w-full`}
          >
            <option value="">Source: Website and walk-in</option>
            <option value="website">Source: Website</option>
            <option value="walk_in">Source: Walk-in</option>
          </select>
        </label>
        <label className="flex-1">
          <span className="sr-only">Tour package</span>
          <select
            value={get("tour")}
            onChange={(event) => set("tour", event.target.value)}
            className={`${filterControl} w-full`}
          >
            <option value="">All tours</option>
            {tourNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex-1">
          <span className="sr-only">Status</span>
          <select
            value={get("status")}
            onChange={(event) => set("status", event.target.value)}
            className={`${filterControl} w-full`}
          >
            <option value="">All statuses</option>
            {DISPLAY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_STYLES[status].label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1">
          <span className="sr-only">Sort</span>
          <select
            value={sort}
            onChange={(event) => set("sort", event.target.value)}
            className={`${filterControl} w-full`}
          >
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <option key={key} value={key}>
                Sort: {SORTS[key]}
              </option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button
            type="button"
            className="px-2 text-sm font-semibold text-gold hover:text-gold-light"
            onClick={() => setParams(sort === "tourDesc" ? {} : { sort }, { replace: true })}
          >
            Clear
          </button>
        )}
      </section>

      {PAYMENT_LABELS[get("payment")] && (
        <button
          type="button"
          onClick={() => set("payment", "")}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold-light hover:bg-gold/20"
          aria-label={`Remove filter: ${PAYMENT_LABELS[get("payment")]}`}
        >
          {PAYMENT_LABELS[get("payment")]}
          <span aria-hidden>✕</span>
        </button>
      )}

      <section className={`${PANEL} overflow-x-auto !py-1`}>
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-muted">No bookings match these filters.</p>
        ) : (
          <table className={TABLE}>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Tours</th>
                <th>Tour date</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child_td]:border-b-0">
              {visible.map((booking) => (
                <tr
                  key={booking.id}
                  className={cx(booking.tourStatus === "cancelled" && "opacity-70")}
                >
                  <td className="relative min-w-60 !pl-5">
                    <span
                      aria-hidden
                      className={cx(
                        "absolute inset-y-2.5 left-0 w-1 rounded-full",
                        STATUS_STYLES[booking.displayStatus].dot,
                      )}
                    />
                    <Link
                      to={PATHS.booking(booking.reference)}
                      className="text-[0.95rem] font-semibold text-cream hover:text-gold"
                    >
                      {booking.customerName}
                    </Link>
                    <span className="mt-0.5 flex items-center gap-3 text-sm text-muted">
                      {booking.reference}
                      <span
                        className={cx(
                          "rounded-md px-2.5 py-0.5 text-[0.68rem] font-semibold",
                          booking.source === "website"
                            ? "bg-[#3a3112] text-gold-light"
                            : "bg-[#26231d] text-gold-light",
                        )}
                      >
                        {booking.source === "website" ? "Website" : "Walk-in"}
                      </span>
                    </span>
                  </td>
                  <td className="min-w-48">
                    {booking.tours.map((tour) => (
                      <span key={tour.id} className="block">
                        <span className="text-cream">{tour.tourName}</span>
                        <span className="block text-sm text-muted">{tour.pax} pax</span>
                      </span>
                    ))}
                  </td>
                  <td className="whitespace-nowrap text-cream">
                    {booking.firstTourDate ? formatShortDate(booking.firstTourDate) : "—"}
                  </td>
                  <td className="whitespace-nowrap text-cream tabular-nums">
                    {_peso(booking.totalAmount)}
                    {booking.needsQuote && (
                      <span className="block text-xs text-yellow-200">+ quote</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap text-cream tabular-nums">
                    {_peso(booking.amountPaid)}
                  </td>
                  <td
                    className={cx(
                      "whitespace-nowrap tabular-nums",
                      booking.balance > 0 && booking.tourStatus !== "cancelled"
                        ? "text-red-400"
                        : "text-muted line-through decoration-muted/60",
                    )}
                  >
                    {_peso(booking.balance)}
                  </td>
                  <td>
                    <StatusBadge status={booking.displayStatus} />
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <Link
                      to={PATHS.booking(booking.reference)}
                      className="text-sm font-semibold text-gold hover:text-gold-light"
                    >
                      View ›
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <div className="mt-3 flex flex-wrap items-center gap-3 px-4 text-sm text-muted">
        <p aria-live="polite">
          Showing {filtered.length === 0 ? 0 : firstShown + 1}–
          {Math.min(firstShown + PAGE, filtered.length)} of {filtered.length} bookings ·{" "}
          {formatMoney(sumAmounts(active.map((booking) => Math.max(0, booking.balance))))} still to
          collect
        </p>
        {pageCount > 1 && (
          <nav aria-label="Pages" className="ml-auto flex items-center gap-1 text-cream">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="px-1.5 hover:text-gold disabled:opacity-40"
            >
              ‹
            </button>
            {_pageNumbers(currentPage, pageCount).map((number, index) =>
              number === null ? (
                <span key={`gap-${index}`} className="px-1 text-muted">
                  …
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  aria-current={number === currentPage ? "page" : undefined}
                  onClick={() => setPage(number)}
                  className={cx(
                    "min-w-6 rounded px-1.5 hover:text-gold",
                    number === currentPage && "font-semibold text-gold",
                  )}
                >
                  {number}
                </button>
              ),
            )}
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              className="px-1.5 hover:text-gold disabled:opacity-40"
            >
              ›
            </button>
          </nav>
        )}
      </div>
    </>
  );
}

/* ₱9,600 without the centavos, as in the list. */
function _peso(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return `${sign}₱${Math.abs(Math.round(amount)).toLocaleString("en-PH")}`;
}

/* 1 2 3 … 15: the first pages, the current one and the last, with gaps. */
function _pageNumbers(current: number, count: number): (number | null)[] {
  const wanted = new Set([1, 2, 3, current - 1, current, current + 1, count]);
  const numbers = [...wanted].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  return numbers.flatMap((n, index) =>
    index > 0 && n - (numbers[index - 1] ?? n) > 1 ? [null, n] : [n],
  );
}

/* Downloads the filtered list as a spreadsheet file. */
function _downloadCsv(bookings: readonly Booking[]): void {
  // Excel runs text starting with = + - @ as a formula, so a guest name typed on the website could
  // run one when the file is opened. A leading apostrophe makes Excel show it as plain text.
  // Phone numbers such as +63 912 345 6789 are left as they are.
  const cell = (value: string | number) => {
    const risky =
      typeof value === "string" && /^[=+\-@\t\r]/.test(value) && !/^\+?[\d\s()-]+$/.test(value);
    const text = risky ? `'${value}` : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const rows = [
    [
      "Reference",
      "Name",
      "Source",
      "Phone",
      "Email",
      "Tours",
      "Tour date",
      "Pax",
      "Total",
      "Paid",
      "Balance",
      "Status",
    ],
    ...bookings.map((booking) => [
      booking.reference,
      booking.customerName,
      booking.source === "website" ? "Website" : "Walk-in",
      booking.phone,
      booking.email,
      booking.tours.map((tour) => tour.tourName).join("; "),
      booking.firstTourDate ?? "",
      booking.pax,
      booking.totalAmount,
      booking.amountPaid,
      booking.balance,
      STATUS_STYLES[booking.displayStatus].label,
    ]),
  ];
  const blob = new Blob([`\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`], {
    type: "text/csv;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `ailove-bookings-${manilaToday()}.csv`;
  link.click();
  // Some browsers start the download a moment after the click, so free the file a little later.
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
