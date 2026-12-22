import { Link } from "react-router";
import { STATUS_STYLES } from "@forecast/domain/status";
import type { ScheduledTour } from "@forecast/domain/types";
import { PATHS } from "@forecast/lib/paths";
import { cx } from "@shared/lib/classnames";

/*
  One tour of a booking as a compact coloured row, used in schedules and the calendar. With asLink
  set to false it renders as plain text, for use inside a larger clickable area such as a calendar
  day.
*/
export function TourSummary({
  entry,
  compact = false,
  asLink = true,
}: {
  entry: ScheduledTour;
  compact?: boolean;
  asLink?: boolean;
}) {
  const { booking, tour } = entry;
  const style = STATUS_STYLES[booking.displayStatus];
  const isCancelled = booking.tourStatus === "cancelled";
  const title = `${booking.customerName} · ${tour.tourName} · ${tour.pax} pax · ${style.label}`;
  const className = cx(
    "block border-l-2",
    asLink &&
      "transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-gold",
    style.accent,
    compact
      ? "rounded-sm bg-[#201c13] px-1.5 py-0.5 text-[11px]"
      : "rounded-md bg-white/4 px-3 py-2 text-sm",
    isCancelled && "opacity-60",
  );
  const content = (
    <>
      <span className={cx("block truncate text-cream", isCancelled && "line-through")}>
        {booking.customerName}
        <span className={compact ? undefined : "text-muted"}> · {tour.pax} pax</span>
      </span>
      {!compact && (
        <span className="block truncate text-xs text-muted">
          {tour.tourName} · {tour.bookingType} · {booking.reference}
          <span className="sr-only"> · {style.label}</span>
        </span>
      )}
    </>
  );
  return asLink ? (
    <Link to={PATHS.booking(booking.reference)} title={title} className={className}>
      {content}
    </Link>
  ) : (
    <span title={title} className={className}>
      {content}
    </span>
  );
}
