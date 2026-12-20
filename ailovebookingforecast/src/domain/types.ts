/*
  Booking records as returned by the booking_overview view. Every total, balance and status here is
  calculated by the database (ailovebookingforecast/backend/schema.sql), so all screens and reports
  agree.
*/

export type BookingSource = "website" | "walk_in";
export type BookingType = "Joiners" | "Private";
export const BOOKING_TYPES: readonly BookingType[] = ["Joiners", "Private"];

/* Tour status only. Payment status is tracked separately. */
export type TourStatus = "scheduled" | "completed" | "cancelled";
export type PaymentStatus = "paid" | "partial" | "unpaid";
/* The combined status that decides the colour shown everywhere. */
export type DisplayStatus = PaymentStatus | "completed_paid" | "completed_unpaid" | "cancelled";

/* Payments are recorded manually for now. Online payments can be added later. */
export const PAYMENT_METHODS = ["Cash", "GCash", "Bank transfer", "Card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type PaymentKind = "deposit" | "additional" | "refund";
export type Pricing = "per_pax" | "per_group";
export type PriceSource = "list" | "manual";

export interface TourLine {
  id: string;
  tourId: string;
  tourName: string;
  tourDate: string;
  bookingType: BookingType;
  pax: number;
  pricing: Pricing;
  priceSource: PriceSource;
  /* Null while the price still needs to be quoted. */
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface Guest {
  name: string;
  age: number | null;
  gender: string;
  nationality: string;
}

export interface Adjustment {
  id: string;
  kind: "charge" | "discount";
  label: string;
  amount: number;
}

export interface Booking {
  id: string;
  reference: string;
  source: BookingSource;
  customerName: string;
  email: string;
  phone: string;
  contactMethod: string;
  pickupLocation: string;
  specialRequests: string;
  remarks: string;
  /* Other answers from the website form, such as food allergies and an emergency contact. */
  details: Record<string, unknown>;
  tourStatus: TourStatus;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string;
  createdByEmail: string;
  createdAt: string;
  updatedAt: string;
  tours: TourLine[];
  guests: Guest[];
  adjustments: Adjustment[];
  firstTourDate: string | null;
  lastTourDate: string | null;
  /* Largest passenger count across its tours. */
  pax: number;
  needsQuote: boolean;
  toursTotal: number;
  charges: number;
  discounts: number;
  totalAmount: number;
  deposits: number;
  additionalPayments: number;
  refunds: number;
  amountPaid: number;
  balance: number;
  paymentStatus: PaymentStatus;
  displayStatus: DisplayStatus;
  lastPaidOn: string | null;
}

export interface Payment {
  id: string;
  bookingId: string;
  paidOn: string;
  amount: number;
  kind: PaymentKind;
  method: PaymentMethod;
  referenceNo: string;
  notes: string;
  voidedAt: string | null;
  voidReason: string;
  recordedByEmail: string;
  createdAt: string;
}

export interface BookingEvent {
  id: number;
  at: string;
  actor: string;
  action: string;
  details: Record<string, unknown>;
}

/* One tour of a booking, used in schedules, the calendar and the daily tour report. */
export interface ScheduledTour {
  booking: Booking;
  tour: TourLine;
}
