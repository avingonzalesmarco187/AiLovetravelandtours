import type {
  Adjustment,
  Booking,
  BookingEvent,
  DisplayStatus,
  Guest,
  Payment,
  PaymentKind,
  PaymentMethod,
  PaymentStatus,
  TourLine,
  TourStatus,
} from "@forecast/domain/types";
import { PAYMENT_METHODS } from "@forecast/domain/types";

/*
  Converts database rows into the app's types. Each field is checked, so an unexpected value falls
  back to a default instead of breaking a screen. Pure functions, so they can be unit tested.
*/

type Row = Record<string, unknown>;

function _record(value: unknown): Row {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {};
}

function _list(value: unknown): Row[] {
  return Array.isArray(value) ? value.map(_record) : [];
}

function _text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function _textOrNull(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

/* PostgREST returns numeric columns as numbers, but strings are accepted as well. */
/*
  Calendar dates as YYYY-MM-DD, including when a full timestamp such as 2026-12-06T00:00:00Z comes
  back.
*/
function _date(value: unknown): string {
  const text = _text(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : "";
}

function _dateOrNull(value: unknown): string | null {
  return _date(value) || null;
}

function _number(value: unknown): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : 0;
}

function _numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : null;
}

function _oneOf<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

const TOUR_STATUSES: readonly TourStatus[] = ["scheduled", "completed", "cancelled"];
const PAYMENT_STATUSES: readonly PaymentStatus[] = ["paid", "partial", "unpaid"];
const DISPLAY_STATUSES: readonly DisplayStatus[] = [
  "paid",
  "partial",
  "unpaid",
  "completed_paid",
  "completed_unpaid",
  "cancelled",
];
const PAYMENT_KINDS: readonly PaymentKind[] = ["deposit", "additional", "refund"];

function _parseTour(row: Row): TourLine {
  return {
    id: _text(row.id),
    tourId: _text(row.tour_id),
    tourName: _text(row.tour_name) || "Tour",
    tourDate: _date(row.tour_date),
    bookingType: _oneOf(row.booking_type, ["Joiners", "Private"] as const, "Joiners"),
    pax: Math.max(0, Math.trunc(_number(row.pax))),
    pricing: _oneOf(row.pricing, ["per_pax", "per_group"] as const, "per_pax"),
    priceSource: _oneOf(row.price_source, ["list", "manual"] as const, "list"),
    unitPrice: _numberOrNull(row.unit_price),
    lineTotal: _numberOrNull(row.line_total),
  };
}

function _parseGuest(row: Row): Guest {
  return {
    name: _text(row.name),
    age: _numberOrNull(row.age),
    gender: _text(row.gender),
    nationality: _text(row.nationality),
  };
}

function _parseAdjustment(row: Row): Adjustment {
  return {
    id: _text(row.id),
    kind: row.kind === "discount" ? "discount" : "charge",
    label: _text(row.label),
    amount: _number(row.amount),
  };
}

export function parseBooking(value: unknown): Booking {
  const row = _record(value);
  return {
    id: _text(row.id),
    reference: _text(row.reference),
    source: row.source === "walk_in" ? "walk_in" : "website",
    customerName: _text(row.customer_name),
    email: _text(row.email),
    phone: _text(row.phone),
    contactMethod: _text(row.contact_method),
    pickupLocation: _text(row.pickup_location),
    specialRequests: _text(row.special_requests),
    remarks: _text(row.remarks),
    details: _record(row.details),
    tourStatus: _oneOf(row.tour_status, TOUR_STATUSES, "scheduled"),
    completedAt: _textOrNull(row.completed_at),
    cancelledAt: _textOrNull(row.cancelled_at),
    cancelReason: _text(row.cancel_reason),
    createdByEmail: _text(row.created_by_email),
    createdAt: _text(row.created_at),
    updatedAt: _text(row.updated_at),
    tours: _list(row.tours).map(_parseTour),
    guests: _list(row.guests).map(_parseGuest),
    adjustments: _list(row.adjustments).map(_parseAdjustment),
    firstTourDate: _dateOrNull(row.first_tour_date),
    lastTourDate: _dateOrNull(row.last_tour_date),
    pax: Math.trunc(_number(row.pax)),
    needsQuote: row.needs_quote === true,
    toursTotal: _number(row.tours_total),
    charges: _number(row.charges),
    discounts: _number(row.discounts),
    totalAmount: _number(row.total_amount),
    deposits: _number(row.deposits),
    additionalPayments: _number(row.additional_payments),
    refunds: _number(row.refunds),
    amountPaid: _number(row.amount_paid),
    balance: _number(row.balance),
    paymentStatus: _oneOf(row.payment_status, PAYMENT_STATUSES, "unpaid"),
    displayStatus: _oneOf(row.display_status, DISPLAY_STATUSES, "unpaid"),
    lastPaidOn: _dateOrNull(row.last_paid_on),
  };
}

export function parsePayment(value: unknown): Payment {
  const row = _record(value);
  return {
    id: _text(row.id),
    bookingId: _text(row.booking_id),
    paidOn: _date(row.paid_on),
    amount: _number(row.amount),
    kind: _oneOf(row.kind, PAYMENT_KINDS, "additional"),
    method: _oneOf<PaymentMethod>(row.method, PAYMENT_METHODS, "Cash"),
    referenceNo: _text(row.reference_no),
    notes: _text(row.notes),
    voidedAt: _textOrNull(row.voided_at),
    voidReason: _text(row.void_reason),
    recordedByEmail: _text(row.recorded_by_email),
    createdAt: _text(row.created_at),
  };
}

export function parseEvent(value: unknown): BookingEvent {
  const row = _record(value);
  return {
    id: Math.trunc(_number(row.id)),
    at: _text(row.at),
    actor: _text(row.actor),
    action: _text(row.action),
    details: _record(row.details),
  };
}
