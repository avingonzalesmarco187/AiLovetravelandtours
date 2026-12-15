import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx } from "@shared/lib/classnames";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  /* Coloured dot that ties the card to a booking status. */
  dotClass?: string;
  to?: string;
}

/* A single headline figure on the dashboard. */
export function StatCard({ label, value, hint, dotClass, to }: StatCardProps) {
  const body = (
    <>
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted uppercase">
        {dotClass && <span aria-hidden className={cx("size-2.5 rounded-full", dotClass)} />}
        {label}
      </p>
      <p className="mt-2 font-serif text-2xl text-cream tabular-nums sm:text-[1.7rem]">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  const className = "block rounded-2xl border border-gold/15 bg-ink-2/90 p-4 transition-colors";
  return to ? (
    <Link
      to={to}
      className={cx(
        className,
        "hover:border-gold/50 focus-visible:outline-2 focus-visible:outline-gold",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
