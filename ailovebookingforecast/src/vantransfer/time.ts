/*
  Pickup times are stored as 24-hour "HH:MM" text and shown to staff as "9:30 am". No browser
  dependencies, so it can be unit tested.
*/

export type Period = "am" | "pm";

export interface ClockTime {
  /* 1 to 12 */
  hour: number;
  /* 0 to 59 */
  minute: number;
  period: Period;
}

const PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function toClock(value: string, fallback: ClockTime = { hour: 9, minute: 0, period: "am" }) {
  const match = PATTERN.exec(value);
  if (!match) return fallback;
  const hours = Number(match[1]);
  return {
    hour: hours % 12 === 0 ? 12 : hours % 12,
    minute: Number(match[2]),
    period: hours < 12 ? "am" : "pm",
  } satisfies ClockTime;
}

export function fromClock({ hour, minute, period }: ClockTime): string {
  const hours = (hour % 12) + (period === "pm" ? 12 : 0);
  return `${String(hours).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/* "13:05" → "1:05 pm". Empty or invalid values give "". */
export function formatTime(value: string): string {
  if (!PATTERN.test(value)) return "";
  const { hour, minute, period } = toClock(value);
  return `${hour}:${String(minute).padStart(2, "0")} ${period}`;
}

export const TIME_PRESETS = ["09:00", "12:00", "16:00", "18:00"] as const;

/* "09:00" → "9 am", for the preset buttons. */
export function presetLabel(value: string): string {
  const { hour, minute, period } = toClock(value);
  return minute === 0 ? `${hour} ${period}` : formatTime(value);
}
