import { cx } from "@/lib/classnames";

export interface LoadingStateProps {
  label?: string;
  /** Number of placeholder cards to show. */
  placeholders?: number;
  className?: string;
}

/** Skeleton cards shown while data loads. */
export function LoadingState({
  label = "Loading…",
  placeholders = 3,
  className,
}: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: placeholders }, (_, index) => (
          <div
            key={index}
            aria-hidden
            className={cx(
              "h-112 animate-pulse rounded-2xl border border-gold/15 bg-linear-165 from-ink-3 to-ink-2",
              index > 0 && "hidden md:block",
            )}
          />
        ))}
      </div>
    </div>
  );
}
