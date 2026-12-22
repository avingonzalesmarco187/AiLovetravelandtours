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
  /* Money figures are shown in gold. */
  gold?: boolean;
}

/* A single headline figure on the dashboard. */
export function StatCard({ label, value, hint, dotClass, to, gold = false }: StatCardProps) {
  const body = (
    <>
      <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-wide text-muted uppercase">
        {dotClass && <span aria-hidden className={cx("size-2.5 rounded-full", dotClass)} />}
        {label}
      </p>
      <p
        className={cx(
          "mt-3 font-serif text-3xl tabular-nums sm:text-[2.4rem] sm:leading-tight",
          gold ? "text-gold" : "text-cream",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  const className =
    "block rounded-2xl border border-gold/30 bg-[#14120e] px-5 py-5 transition-colors";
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
