import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx } from "@shared/lib/classnames";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAMES = new Intl.DateTimeFormat("en-PH", { month: "long", timeZone: "UTC" });

/*
  Small pop-up for jumping to any month and year. The title of the calendar is the button that
  opens it. Picking a month calls onSelect with the year and month (1 to 12); "Back to today"
  returns to the current month. Closes on Escape or a click outside.
*/
export function MonthYearPicker({
  selected,
  today,
  onSelect,
  children,
}: {
  /* Date the calendar is showing, YYYY-MM-DD. */
  selected: string;
  /* Today's date, YYYY-MM-DD. */
  today: string;
  onSelect: (year: number, month: number) => void;
  /* The button text, normally the calendar title. */
  children: ReactNode;
}) {
  const selectedYear = Number(selected.slice(0, 4));
  const selectedMonth = Number(selected.slice(5, 7));
  const todayYear = Number(today.slice(0, 4));
  const todayMonth = Number(today.slice(5, 7));

  const [isOpen, setIsOpen] = useState(false);
  const [year, setYear] = useState(selectedYear);
  const wrapper = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const pick = (pickedYear: number, month: number) => {
    onSelect(pickedYear, month);
    setIsOpen(false);
  };

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => {
          setYear(selectedYear);
          setIsOpen((open) => !open);
        }}
        className="flex items-center gap-2 rounded-lg px-2 py-1 font-serif text-xl text-cream transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-gold"
      >
        {children}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cx("h-4 w-4 text-gold transition-transform", isOpen && "rotate-180")}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
        <span className="sr-only">Choose month and year</span>
      </button>

      {isOpen && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose month and year"
          className="absolute top-full left-0 z-30 mt-2 w-72 rounded-2xl border border-gold/25 bg-ink-2 p-3 shadow-[0_16px_50px_rgb(0_0_0/0.6)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setYear((value) => value - 1)}
              aria-label="Previous year"
              className="grid h-8 w-8 place-items-center rounded-full border border-gold/25 text-gold transition-colors hover:bg-gold/10"
            >
              ‹
            </button>
            <span className="font-serif text-lg text-cream tabular-nums" aria-live="polite">
              {year}
            </span>
            <button
              type="button"
              onClick={() => setYear((value) => value + 1)}
              aria-label="Next year"
              className="grid h-8 w-8 place-items-center rounded-full border border-gold/25 text-gold transition-colors hover:bg-gold/10"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS.map((label, index) => {
              const month = index + 1;
              const isSelected = year === selectedYear && month === selectedMonth;
              const isCurrent = year === todayYear && month === todayMonth;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => pick(year, month)}
                  aria-pressed={isSelected}
                  aria-label={`${MONTH_NAMES.format(Date.UTC(year, index, 1))} ${year}`}
                  className={cx(
                    "rounded-lg py-2 text-sm font-semibold transition-colors",
                    isSelected
                      ? "bg-gold text-ink"
                      : isCurrent
                        ? "border border-gold/60 text-gold-light hover:bg-gold/10"
                        : "text-parchment hover:bg-white/5 hover:text-cream",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => pick(todayYear, todayMonth)}
            className="mt-3 w-full rounded-full border border-gold/30 py-1.5 text-xs font-semibold text-gold transition-colors hover:bg-gold/10"
          >
            Back to today
          </button>
        </div>
      )}
    </div>
  );
}
