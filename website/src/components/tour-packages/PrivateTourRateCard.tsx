import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { summarizePrivateRate } from "@website/domain/use-cases/summarizePrivateRate";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
import { AppButton } from "@shared/components/ui/AppButton";

export interface PrivateTourRateCardProps {
  rate: PrivateTourRate;
  /* Position in the list, shown as 01, 02 and so on. */
  number: number;
  /* The front card. Its price bars grow in and it gets the gold glow. */
  isActive: boolean;
  /* Opens the booking form for this tour. Only the front card can be booked. */
  onBook: (rate: PrivateTourRate) => void;
}

/* One delay per group size so the bars grow in one after the other. */
const BAR_DELAY = ["delay-150", "delay-225", "delay-300", "delay-375", "delay-450"] as const;

/* One private tour: from price, a price bar per group size, and how much a group saves. */
export function PrivateTourRateCard({ rate, number, isActive, onBook }: PrivateTourRateCardProps) {
  const { fromPrice, maxSavingsPercent, lines } = summarizePrivateRate(rate);
  const largestGroup = lines.at(-1)?.size ?? "";

  return (
    <article
      className={cx(
        "relative overflow-hidden rounded-3xl border bg-linear-160 from-charcoal via-ink to-ink p-6 transition-[border-color,box-shadow] duration-700 ease-luxe sm:p-8",
        isActive
          ? "border-gold/50 shadow-[0_30px_80px_rgb(0_0_0/0.6),0_0_60px_rgb(212_175_55/0.14)]"
          : "border-hairline shadow-[0_20px_50px_rgb(0_0_0/0.5)]",
      )}
    >
      {/* Soft gold light in the top corner */}
      <div
        aria-hidden
        className={cx(
          "pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-gold/20 blur-3xl transition-opacity duration-700",
          isActive ? "opacity-100" : "opacity-0",
        )}
      />

      <header className="relative mb-6 flex items-start justify-between gap-4">
        <span
          aria-hidden
          className="font-serif text-5xl leading-none text-transparent [-webkit-text-stroke:1px_rgb(212_175_55/0.45)]"
        >
          {String(number).padStart(2, "0")}
        </span>
        {rate.isBestValue && (
          <span className="animate-pulse-soft rounded-full border border-gold-dark bg-gold/10 px-4 py-1 text-xs font-semibold tracking-wide text-gold">
            ★ Best value
          </span>
        )}
      </header>

      <p className="relative text-xs tracking-[0.2em] text-gold-muted uppercase">Private tour</p>
      <h3 className="relative mt-1 font-serif text-2xl text-cream italic sm:text-3xl">
        {rate.tour}
      </h3>

      <p className="relative mt-6 text-xs tracking-[0.16em] text-muted uppercase">From</p>
      <p className="relative text-gold-gradient font-serif text-4xl">
        {formatPeso(fromPrice)}
        <span className="ml-1 font-sans text-sm text-muted">/ pax</span>
      </p>

      <ul className="relative mt-6 space-y-3" aria-label={`${rate.tour} rates per person`}>
        {lines.map(({ size, pricePerPax, shareOfSoloPrice }, index) => (
          <li
            key={size}
            className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 text-sm"
          >
            <span className="text-muted">{size}</span>
            <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-hairline">
              <span
                className={cx(
                  "block h-full rounded-full bg-linear-to-r from-gold-dark to-gold-pale transition-[width] duration-700 ease-luxe",
                  isActive ? BAR_DELAY[index] : "delay-0",
                )}
                style={{ width: isActive ? `${shareOfSoloPrice}%` : "0%" }}
              />
            </span>
            <span className="text-parchment tabular-nums">{formatPeso(pricePerPax)}</span>
          </li>
        ))}
      </ul>

      <p className="relative mt-6 rounded-2xl border border-gold/25 bg-gold/8 px-4 py-2 text-center text-xs text-gold-pale">
        Save up to {maxSavingsPercent}% per person with {largestGroup}
      </p>

      <AppButton
        className="relative mt-5 w-full"
        /* Tapping a side card turns the carousel instead. Only the front card books. */
        tabIndex={isActive ? 0 : -1}
        onClick={() => isActive && onBook(rate)}
      >
        Book Now
      </AppButton>
    </article>
  );
}
