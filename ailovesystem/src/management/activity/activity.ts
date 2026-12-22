import type { AccountAccess } from "@forecast/management/accounts/accounts";

/* Where the change was made. */
export type ActivityArea = "booking" | "website" | "accounts" | "security";

export const AREA_LABELS: Record<ActivityArea, string> = {
  booking: "Bookings and payments",
  website: "AiLove Command Center",
  accounts: "Staff accounts",
  security: "Security",
};

export interface ActivityEntry {
  at: string;
  actor: string;
  area: ActivityArea;
  action: string;
  target: string;
  /* Booking reference, so the entry can link to the booking. */
  reference: string | null;
  details: Record<string, unknown>;
}

export interface PresenceEntry {
  userId: string;
  email: string;
  fullName: string;
  access: AccountAccess;
  bookingLastSeen: string | null;
  bookingPage: string;
  adminLastSeen: string | null;
  adminPage: string;
  online: boolean;
}

export interface SecurityAlert {
  id: string;
  at: string;
  email: string;
  fullName: string;
  attempts: number;
  reviewedAt: string | null;
  reviewedByEmail: string;
}

/* Online means a heartbeat in the last 2 minutes, the same rule the database uses. */
export const ONLINE_WINDOW_MS = 2 * 60_000;

export function isOnline(lastSeen: string | null, now: number): boolean {
  if (!lastSeen) return false;
  const time = Date.parse(lastSeen);
  return !Number.isNaN(time) && now - time < ONLINE_WINDOW_MS;
}

type Row = Record<string, unknown>;
const _rows = (value: unknown): Row[] =>
  Array.isArray(value) ? value.filter((row): row is Row => !!row && typeof row === "object") : [];
const _text = (value: unknown) => (typeof value === "string" ? value : "");
const _textOrNull = (value: unknown) => (typeof value === "string" && value ? value : null);
const AREAS: readonly ActivityArea[] = ["booking", "website", "accounts", "security"];

export function parseActivity(value: unknown): ActivityEntry[] {
  return _rows(value).map((row) => ({
    at: _text(row.at),
    actor: _text(row.actor),
    area: AREAS.includes(row.area as ActivityArea) ? (row.area as ActivityArea) : "booking",
    action: _text(row.action),
    target: _text(row.target),
    reference: _textOrNull(row.reference),
    details:
      row.details && typeof row.details === "object" && !Array.isArray(row.details)
        ? (row.details as Record<string, unknown>)
        : {},
  }));
}

export function parsePresence(value: unknown): PresenceEntry[] {
  return _rows(value).map((row) => ({
    userId: _text(row.user_id),
    email: _text(row.email),
    fullName: _text(row.full_name),
    access: row.access === "both" || row.access === "admin" ? row.access : "booking",
    bookingLastSeen: _textOrNull(row.booking_last_seen),
    bookingPage: _text(row.booking_page),
    adminLastSeen: _textOrNull(row.admin_last_seen),
    adminPage: _text(row.admin_page),
    online: row.online === true,
  }));
}

export function parseAlerts(value: unknown): SecurityAlert[] {
  return _rows(value).map((row) => ({
    id: _text(row.id),
    at: _text(row.at),
    email: _text(row.email),
    fullName: _text(row.full_name),
    attempts: typeof row.attempts === "number" ? row.attempts : 3,
    reviewedAt: _textOrNull(row.reviewed_at),
    reviewedByEmail: _text(row.reviewed_by_email),
  }));
}

/* Short summary of the change, built from the details stored with the entry. */
export function describeDetails(details: Record<string, unknown>): string {
  const parts: string[] = [];
  if (Array.isArray(details.changed) && details.changed.length > 0) {
    parts.push(
      `Changed: ${details.changed.map((field) => String(field).replace(/_/g, " ")).join(", ")}`,
    );
  }
  if (typeof details.amount === "number") {
    parts.push(
      `₱${details.amount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}${typeof details.method === "string" ? ` by ${details.method}` : ""}`,
    );
  }
  if (typeof details.reason === "string" && details.reason) parts.push(`Reason: ${details.reason}`);
  return parts.join(" · ");
}
