import { cx } from "@shared/lib/classnames";

export interface LoadingStateProps {
  label?: string;
  /* Number of placeholder cards to show. */
  placeholders?: number;
  className?: string;
}

/* Grey placeholder cards shown while content loads. */
export function LoadingState({
  label = "Loading…",
  placeholders = 3,
  className,
}: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-10 xl:grid-cols-3 2xl:gap-12 3xl:grid-cols-4">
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
