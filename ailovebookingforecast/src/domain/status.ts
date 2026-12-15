import type { Booking, DisplayStatus, PaymentStatus, TourStatus } from "./types";

/*
  Booking colours used in every list, calendar, dashboard and report.

    Green   fully paid
    Yellow  partial payment
    Red     unpaid
    Gold    completed and paid
    Pink    completed with a balance due
    Grey    cancelled

  The database decides the status (booking_overview.display_status). This file only controls how
  each status looks. Colour is never used on its own, because every badge also shows its label.
*/
export interface StatusStyle {
  label: string;
  colorName: string;
  /* Small round dot. */
  dot: string;
  /* Badge on the dark screens. */
  badge: string;
  /* Left border of calendar entries and table rows. */
  accent: string;
  /* Badge on white paper, for reports and vouchers. */
  paperBadge: string;
}

export const STATUS_STYLES: Record<DisplayStatus, StatusStyle> = {
  paid: {
    label: "Fully paid",
    colorName: "Green",
    dot: "bg-emerald-500",
    badge: "border-emerald-500/50 bg-emerald-500/15 text-emerald-300",
    accent: "border-l-emerald-500",
    paperBadge: "border-emerald-600 bg-emerald-50 text-emerald-800",
  },
  partial: {
    label: "Partial payment",
    colorName: "Yellow",
    dot: "bg-yellow-400",
    badge: "border-yellow-400/50 bg-yellow-400/15 text-yellow-200",
    accent: "border-l-yellow-400",
    paperBadge: "border-yellow-500 bg-yellow-50 text-yellow-800",
  },
  unpaid: {
    label: "Unpaid",
    colorName: "Red",
    dot: "bg-red-500",
    badge: "border-red-500/50 bg-red-500/15 text-red-300",
    accent: "border-l-red-500",
    paperBadge: "border-red-600 bg-red-50 text-red-800",
  },
  completed_paid: {
    label: "Completed · paid",
    colorName: "Gold",
    dot: "bg-gold",
    badge: "border-gold/60 bg-gold/15 text-gold-light",
    accent: "border-l-gold",
    paperBadge: "border-[#a8862a] bg-[#fbf3dc] text-[#6b5414]",
  },
  completed_unpaid: {
    label: "Completed · balance due",
    colorName: "Pink",
    dot: "bg-pink-400",
    badge: "border-pink-400/50 bg-pink-400/15 text-pink-200",
    accent: "border-l-pink-400",
    paperBadge: "border-pink-500 bg-pink-50 text-pink-800",
  },
  cancelled: {
    label: "Cancelled",
    colorName: "Grey",
    dot: "bg-zinc-500",
    badge: "border-zinc-500/50 bg-zinc-500/15 text-zinc-300",
    accent: "border-l-zinc-500",
    paperBadge: "border-zinc-400 bg-zinc-100 text-zinc-600",
  },
};

/* Order used in legends and filters. */
export const DISPLAY_STATUSES: readonly DisplayStatus[] = [
  "paid",
  "partial",
  "unpaid",
  "completed_paid",
  "completed_unpaid",
  "cancelled",
];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Fully paid",
  partial: "Partial payment",
  unpaid: "Unpaid",
};

export const TOUR_STATUS_LABELS: Record<TourStatus, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

/*
  Same rule as the database view, used for previews before a booking is saved. It must stay
  identical to booking_overview.display_status, and status.test.ts covers every combination.
*/
export function combineStatus(tourStatus: TourStatus, paymentStatus: PaymentStatus): DisplayStatus {
  if (tourStatus === "cancelled") return "cancelled";
  if (tourStatus === "completed")
    return paymentStatus === "paid" ? "completed_paid" : "completed_unpaid";
  return paymentStatus;
}

/* Payment status from a total and the amount paid, matching the database view. */
export function paymentStatusFor(total: number, paid: number, needsQuote: boolean): PaymentStatus {
  if (!needsQuote && total > 0 && paid >= total) return "paid";
  return paid > 0 ? "partial" : "unpaid";
}

export function isActive(booking: Booking): boolean {
  return booking.tourStatus !== "cancelled";
}
