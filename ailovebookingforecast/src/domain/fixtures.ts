import { parseBooking, parsePayment } from "@forecast/data/rows";
import type { Booking, Payment } from "./types";

/* Sample data in the shape the database returns. Used only by the tests. */
export function booking(overrides: Record<string, unknown> = {}): Booking {
  return parseBooking({
    id: "b1",
    reference: "AL2612-00001",
    source: "website",
    customer_name: "Ana Cruz",
    tour_status: "scheduled",
    created_at: "2026-12-10T02:00:00Z",
    tours: [
      {
        id: "t1",
        tour_name: "Coron Island Tour A",
        tour_date: "2026-12-11",
        booking_type: "Joiners",
        pax: 2,
        pricing: "per_pax",
        unit_price: 1200,
        line_total: 2400,
      },
    ],
    first_tour_date: "2026-12-11",
    total_amount: 2400,
    amount_paid: 0,
    balance: 2400,
    payment_status: "unpaid",
    display_status: "unpaid",
    ...overrides,
  });
}

export function payment(overrides: Record<string, unknown> = {}): Payment {
  return parsePayment({
    id: "p1",
    booking_id: "b1",
    paid_on: "2026-12-11",
    amount: 1000,
    kind: "deposit",
    method: "GCash",
    created_at: "2026-12-11T03:00:00Z",
    ...overrides,
  });
}
