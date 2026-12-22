/*
  Calendar dates as YYYY-MM-DD strings, the format used by the database and by date inputs. The
  business runs on Philippine time, so today always means the date in Asia/Manila regardless of the
  computer's time zone. Date arithmetic is done in UTC so daylight saving never shifts a day.
*/

export const BUSINESS_TIME_ZONE = "Asia/Manila";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

const MANILA_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/* The date in the Philippines at the given moment. */
export function manilaDate(moment: Date | string = new Date()): string {
  const date = typeof moment === "string" ? new Date(moment) : moment;
  if (Number.isNaN(date.getTime())) return "";
  return MANILA_DAY.format(date);
}

export function manilaToday(now: Date = new Date()): string {
  return manilaDate(now);
}

function _toUtc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function _fromUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const date = _toUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return _fromUtc(date);
}

export function addMonths(iso: string, months: number): string {
  const date = _toUtc(startOfMonth(iso));
  date.setUTCMonth(date.getUTCMonth() + months);
  return _fromUtc(date);
}

/* Number of whole days between two dates. Negative when to is earlier than from. */
export function daysBetween(from: string, to: string): number {
  return Math.round((_toUtc(to).getTime() - _toUtc(from).getTime()) / 86_400_000);
}

/* Weeks start on Monday. */
export function startOfWeek(iso: string): string {
  const weekday = (_toUtc(iso).getUTCDay() + 6) % 7;
  return addDays(iso, -weekday);
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function endOfMonth(iso: string): string {
  return addDays(addMonths(iso, 1), -1);
}

/* Every date from from to to, inclusive. */
export function dateRange(from: string, to: string): string[] {
  const days = daysBetween(from, to);
  return Array.from({ length: Math.max(0, days + 1) }, (_, index) => addDays(from, index));
}

export function isWithin(iso: string, from: string, to: string): boolean {
  return iso >= from && iso <= to;
}

const LONG_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const SHORT_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
});
const MONTH = new Intl.DateTimeFormat("en-PH", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
const WEEKDAY = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", weekday: "short" });
const DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  timeZone: BUSINESS_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/* Fri, 11 Dec 2026 */
export function formatDate(iso: string | null): string {
  return iso && isIsoDate(iso) ? LONG_DATE.format(_toUtc(iso)) : "—";
}

/* 11 Dec */
export function formatShortDate(iso: string): string {
  return isIsoDate(iso) ? SHORT_DATE.format(_toUtc(iso)) : "—";
}

/* December 2026 */
export function formatMonth(iso: string): string {
  return isIsoDate(iso) ? MONTH.format(_toUtc(iso)) : "—";
}

const DAY_TITLE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/* Monday 21 December */
export function formatDayTitle(iso: string): string {
  return isIsoDate(iso) ? DAY_TITLE.format(_toUtc(iso)).replace(",", "") : "—";
}

export function formatWeekday(iso: string): string {
  return WEEKDAY.format(_toUtc(iso));
}

/* 11 Dec 2026, 3:45 PM, in Philippine time. */
export function formatDateTime(timestamp: string | null): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "—" : DATE_TIME.format(date);
}
