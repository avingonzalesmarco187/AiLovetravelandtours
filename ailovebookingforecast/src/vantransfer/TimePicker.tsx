import { useEffect, useRef, useState } from "react";
import { INPUT, PRIMARY_BUTTON } from "@forecast/components/styles";
import {
  type ClockTime,
  formatTime,
  fromClock,
  type Period,
  presetLabel,
  TIME_PRESETS,
  toClock,
} from "./time";

const ROW = 36;
const VISIBLE = 5;
const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTES = Array.from({ length: 60 }, (_, index) => index);
const PERIODS: Period[] = ["am", "pm"];

/* One scrolling column of the wheel. The row under the middle band is the selected one. */
function Wheel<T extends string | number>({
  label,
  items,
  value,
  render,
  onChange,
}: {
  label: string;
  items: T[];
  value: T;
  render: (item: T) => string;
  onChange: (item: T) => void;
}) {
  const column = useRef<HTMLDivElement>(null);
  const settle = useRef<number | undefined>(undefined);
  const index = Math.max(0, items.indexOf(value));
  const hasScrolled = useRef(false);

  /* Keeps the column on the selected row, for example after a preset is chosen. */
  useEffect(() => {
    const element = column.current;
    if (element && Math.round(element.scrollTop / ROW) !== index) {
      element.scrollTo({ top: index * ROW, behavior: hasScrolled.current ? "smooth" : "instant" });
    }
    hasScrolled.current = true;
  }, [index]);

  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const element = column.current;
      if (!element) return;
      const next =
        items[Math.min(items.length - 1, Math.max(0, Math.round(element.scrollTop / ROW)))];
      if (next !== undefined && next !== value) onChange(next);
    }, 90);
  };

  return (
    <div
      ref={column}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onScroll={onScroll}
      onKeyDown={(event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const next = items[index + (event.key === "ArrowDown" ? 1 : -1)];
        if (next !== undefined) onChange(next);
      }}
      className="relative z-10 snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto overscroll-contain focus:outline-none [&::-webkit-scrollbar]:hidden"
      style={{
        height: ROW * VISIBLE,
        paddingBlock: ROW * 2,
        maskImage: "linear-gradient(transparent, black 35%, black 65%, transparent)",
      }}
    >
      {items.map((item) => (
        <button
          key={item}
          type="button"
          role="option"
          aria-selected={item === value}
          tabIndex={-1}
          onClick={() => onChange(item)}
          className={`block w-full snap-center text-center tabular-nums transition-colors ${
            item === value ? "text-xl font-semibold text-cream" : "text-base text-muted"
          }`}
          style={{ height: ROW }}
        >
          {render(item)}
        </button>
      ))}
    </div>
  );
}

/*
  Pickup time field. Opens a wheel picker with hour, minute and am/pm columns, quick presets and a
  Done button. The value is 24-hour "HH:MM" text, or "" for no time.
*/
export function TimePicker({
  value,
  onChange,
  label = "Pickup time",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<ClockTime>(() => toClock(value));
  const root = useRef<HTMLDivElement>(null);

  /* Closes the picker on a click outside it, keeping the time chosen so far. */
  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [isOpen]);

  const open = () => {
    setDraft(toClock(value));
    setIsOpen(true);
  };

  const done = () => {
    onChange(fromClock(draft));
    setIsOpen(false);
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        className={`${INPUT} flex items-center justify-between text-left`}
      >
        <span className={value ? "text-cream" : "text-muted/60"}>
          {formatTime(value) || "Select time"}
        </span>
        <span aria-hidden="true" className="text-gold">
          ◷
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={label}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              setIsOpen(false);
            }
          }}
          className="absolute top-full left-0 z-30 mt-2 w-72 rounded-2xl border border-gold/25 bg-ink-2 p-4 shadow-[0_20px_50px_rgb(0_0_0/0.6)]"
        >
          <p className="mb-2 text-center font-serif text-base text-cream">Time</p>
          <div className="relative grid grid-cols-[1fr_auto_1fr_1fr] items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 rounded-lg bg-gold/12"
              style={{ top: ROW * 2, height: ROW }}
            />
            <Wheel
              label="Hour"
              items={HOURS}
              value={draft.hour}
              render={String}
              onChange={(hour) => setDraft((current) => ({ ...current, hour }))}
            />
            <span className="relative z-10 text-xl font-semibold text-cream">:</span>
            <Wheel
              label="Minute"
              items={MINUTES}
              value={draft.minute}
              render={(minute) => String(minute).padStart(2, "0")}
              onChange={(minute) => setDraft((current) => ({ ...current, minute }))}
            />
            <Wheel
              label="am or pm"
              items={PERIODS}
              value={draft.period}
              render={String}
              onChange={(period) => setDraft((current) => ({ ...current, period }))}
            />
          </div>

          <p className="mt-3 mb-1.5 text-xs text-muted">Presets</p>
          <div className="grid grid-cols-4 gap-1.5">
            {TIME_PRESETS.map((preset) => {
              const isActive = fromClock(draft) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDraft(toClock(preset))}
                  className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-gold bg-gold/15 text-gold-light"
                      : "border-gold/20 text-parchment hover:border-gold/50"
                  }`}
                >
                  {presetLabel(preset)}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2">
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="text-xs font-semibold text-muted hover:text-cream"
              >
                Clear
              </button>
            )}
            <button type="button" onClick={done} className={`${PRIMARY_BUTTON} flex-1`}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
