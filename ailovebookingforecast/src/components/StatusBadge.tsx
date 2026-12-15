import { STATUS_STYLES, DISPLAY_STATUSES } from "@forecast/domain/status";
import type { DisplayStatus } from "@forecast/domain/types";
import { cx } from "@shared/lib/classnames";

export interface StatusBadgeProps {
  status: DisplayStatus;
  /* Light variant for reports and vouchers. */
  onPaper?: boolean;
  className?: string;
}

/* Status badge. The label always names the status, so colour is never the only indicator. */
export function StatusBadge({ status, onPaper = false, className }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        onPaper ? style.paperBadge : style.badge,
        className,
      )}
    >
      <span aria-hidden className={cx("size-2 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
}

/* Colour key, shown on the dashboard, the calendar and the bookings list. */
export function StatusLegend({ className }: { className?: string }) {
  return (
    <ul className={cx("flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-parchment", className)}>
      {DISPLAY_STATUSES.map((status) => (
        <li key={status} className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cx("size-2.5 rounded-full", STATUS_STYLES[status].dot)} />
          <span>
            <strong className="font-semibold text-cream">{STATUS_STYLES[status].colorName}</strong>{" "}
            {STATUS_STYLES[status].label}
          </span>
        </li>
      ))}
    </ul>
  );
}
