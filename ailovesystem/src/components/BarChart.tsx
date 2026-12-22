import { useEffect, useId, useRef, useState } from "react";

export interface BarDatum {
  /* Short label under the bar, for example 12 Dec. */
  label: string;
  /* Full label for the tooltip and the table, for example Fri, 12 Dec 2026. */
  fullLabel?: string;
  value: number;
  /* Additional tooltip line, for example 8 passengers. */
  detail?: string;
}

export interface BarChartProps {
  data: readonly BarDatum[];
  formatValue: (value: number) => string;
  /* Accessible name. Also used as the caption of the hidden data table. */
  title: string;
  height?: number;
  /* "line" joins the values with a 2px line and a dot per value, for trends over time. */
  kind?: "bar" | "line";
}

/* Bar colour, checked for contrast against the dark panel (#14120e). */
const BAR = "#d4af37";
const BAR_HOVER = "#e6c86b";
const AXIS_WIDTH = 64;
const LABEL_HEIGHT = 22;
const TOP_GAP = 8;

/* Rounds the axis maximum up to 1, 2 or 5 times a power of ten. */
function _niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].find((factor) => factor * power >= value) ?? 10;
  return step * power;
}

/*
  Single-series bar chart with a tooltip on hover and keyboard focus. Thin bars with rounded tops
  start at zero over a light grid, and a hidden table describes the data for screen readers.
*/
export function BarChart({ data, formatValue, title, height = 200, kind = "bar" }: BarChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState<number | null>(null);
  const tableId = useId();

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(240, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const maxValue = _niceMax(Math.max(0, ...data.map((datum) => datum.value)));
  const minValue = Math.min(0, ...data.map((datum) => datum.value));
  const range = maxValue - minValue || 1;
  const plotWidth = width - AXIS_WIDTH;
  const plotHeight = height - LABEL_HEIGHT - TOP_GAP;
  const slot = plotWidth / Math.max(1, data.length);
  const barWidth = Math.max(2, Math.min(140, slot - Math.max(2, slot * 0.06)));
  const yFor = (value: number) => TOP_GAP + ((maxValue - value) / range) * plotHeight;
  const zeroY = yFor(0);
  /* Limits the axis to about 8 labels so they don't overlap. */
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotWidth / 70))));
  // The middle line is shown only when it is a whole number. Half of 1 would read "1" after rounding.
  const ticks = Number.isInteger(maxValue / 2) ? [maxValue, maxValue / 2, 0] : [maxValue, 0];
  const activeDatum = active === null ? null : data[active];
  const centerX = (index: number) => AXIS_WIDTH + index * slot + slot / 2;
  const linePath = data
    .map((datum, index) => `${index === 0 ? "M" : "L"}${centerX(index)},${yFor(datum.value)}`)
    .join(" ");

  return (
    <figure className="relative">
      <div ref={containerRef} className="w-full">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={title}
          aria-describedby={tableId}
          className="block overflow-visible"
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={AXIS_WIDTH}
                x2={width}
                y1={yFor(tick)}
                y2={yFor(tick)}
                stroke="rgb(255 255 255 / 0.08)"
                strokeWidth={1}
              />
              <text
                x={AXIS_WIDTH - 8}
                y={yFor(tick)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted text-[11px] tabular-nums"
              >
                {formatValue(tick)}
              </text>
            </g>
          ))}
          {kind === "line" && data.length > 0 && (
            <path d={linePath} fill="none" stroke={BAR} strokeWidth={2} strokeLinejoin="round" />
          )}
          {data.map((datum, index) => {
            const x = AXIS_WIDTH + index * slot + (slot - barWidth) / 2;
            const top = Math.min(yFor(datum.value), zeroY);
            const barHeight = Math.abs(yFor(datum.value) - zeroY);
            const radius = Math.min(6, barWidth / 2, barHeight);
            const isActive = active === index;
            return (
              <g key={`${datum.label}-${index}`}>
                {kind === "line" && (
                  <circle
                    cx={centerX(index)}
                    cy={yFor(datum.value)}
                    r={isActive ? 6 : 4}
                    fill={isActive ? BAR_HOVER : BAR}
                    stroke="#14120e"
                    strokeWidth={2}
                  />
                )}
                {kind === "bar" && barHeight > 0 && (
                  <path
                    d={
                      datum.value >= 0
                        ? `M${x},${zeroY} V${top + radius} Q${x},${top} ${x + radius},${top} H${x + barWidth - radius} Q${x + barWidth},${top} ${x + barWidth},${top + radius} V${zeroY} Z`
                        : `M${x},${zeroY} H${x + barWidth} V${zeroY + barHeight} H${x} Z`
                    }
                    fill={isActive ? BAR_HOVER : BAR}
                  />
                )}
                {/* Hit area: the whole column, wider and taller than the bar itself. */}
                <rect
                  x={AXIS_WIDTH + index * slot}
                  y={TOP_GAP}
                  width={slot}
                  height={plotHeight}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${datum.fullLabel ?? datum.label}: ${formatValue(datum.value)}`}
                  onPointerEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  className="cursor-default outline-none focus-visible:stroke-gold"
                />
                {index % labelEvery === 0 && (
                  <text
                    x={AXIS_WIDTH + index * slot + slot / 2}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-muted text-[11px]"
                  >
                    {datum.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {activeDatum && active !== null && (
        <div
          role="presentation"
          className="pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-lg border border-gold/30 bg-ink px-3 py-2 text-xs shadow-lg"
          style={{
            left: Math.min(Math.max(AXIS_WIDTH + active * slot + slot / 2, 80), width - 80),
          }}
        >
          <p className="text-sm font-semibold text-cream tabular-nums">
            {formatValue(activeDatum.value)}
          </p>
          <p className="text-muted">{activeDatum.fullLabel ?? activeDatum.label}</p>
          {activeDatum.detail && <p className="text-muted">{activeDatum.detail}</p>}
        </div>
      )}

      {/* Hidden copy of the numbers for screen readers. A table ignores the 1px size of sr-only and
          keeps its full height, which stretched the page, so the wrapper is what gets hidden. */}
      <div className="sr-only">
        <table id={tableId}>
          <caption>{title}</caption>
          <tbody>
            {data.map((datum, index) => (
              <tr key={`${datum.label}-${index}`}>
                <th scope="row">{datum.fullLabel ?? datum.label}</th>
                <td>{formatValue(datum.value)}</td>
                {datum.detail && <td>{datum.detail}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
