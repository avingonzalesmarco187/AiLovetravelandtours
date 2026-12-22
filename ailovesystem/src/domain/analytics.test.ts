import { describe, expect, it } from "vitest";
import {
  dashboardStats,
  forecastByDay,
  groupForecast,
  monthlyCollections,
  salesReport,
  tourReport,
} from "./analytics";
import { booking, payment } from "./fixtures";

const TODAY = "2026-12-11";

describe("tourReport", () => {
  const bookings = [
    booking(),
    booking({
      id: "b2",
      reference: "AL2612-00002",
      customer_name: "Ben",
      display_status: "paid",
      payment_status: "paid",
      balance: 0,
    }),
    booking({
      id: "b3",
      reference: "AL2612-00003",
      tour_status: "cancelled",
      display_status: "cancelled",
      cancelled_at: "2026-12-11T01:00:00Z",
    }),
    booking({
      id: "b4",
      reference: "AL2612-00004",
      tours: [
        {
          id: "t4",
          tour_name: "Reef",
          tour_date: "2026-12-12",
          booking_type: "Private",
          pax: 5,
          pricing: "per_group",
          unit_price: 3300,
          line_total: 3300,
        },
      ],
    }),
  ];

  it("uses the tour date and leaves cancelled bookings out of the totals", () => {
    const report = tourReport(bookings, TODAY);
    expect(report.totalBookings).toBe(2);
    expect(report.totalPassengers).toBe(4);
    expect(report.balanceDue).toBe(2400);
    expect(report.cancelled.map((entry) => entry.booking.id)).toEqual(["b3"]);
    expect(report.byStatus).toEqual(
      expect.arrayContaining([
        { status: "unpaid", bookings: 1 },
        { status: "paid", bookings: 1 },
      ]),
    );
  });

  it("finds tomorrow's tours", () => {
    const report = tourReport(bookings, "2026-12-12");
    expect(report.totalBookings).toBe(1);
    expect(report.totalPassengers).toBe(5);
  });
});

describe("salesReport", () => {
  const bookings = [booking({ discounts: 100, total_amount: 2300 })];
  const payments = [
    payment({ id: "p1", amount: 1000, kind: "deposit", method: "GCash", paid_on: TODAY }),
    payment({ id: "p2", amount: 500.5, kind: "additional", method: "Cash", paid_on: TODAY }),
    payment({ id: "p3", amount: 200, kind: "refund", method: "Cash", paid_on: TODAY }),
    payment({
      id: "p4",
      amount: 999,
      kind: "additional",
      method: "Card",
      paid_on: TODAY,
      voided_at: "2026-12-11T05:00:00Z",
    }),
    payment({ id: "p5", amount: 300, kind: "additional", method: "Cash", paid_on: "2026-12-10" }),
  ];

  it("counts money on the day it was received, less refunds, ignoring voided payments", () => {
    const report = salesReport(bookings, payments, TODAY, TODAY);
    expect(report.deposits).toBe(1000);
    expect(report.additionalPayments).toBe(500.5);
    expect(report.refunds).toBe(200);
    expect(report.netCollected).toBe(1300.5);
    expect(report.payments).toHaveLength(4);
    const cash = report.byMethod.find((row) => row.method === "Cash");
    expect(cash).toEqual({ method: "Cash", count: 2, received: 500.5, refunded: 200, net: 300.5 });
    expect(report.byMethod.find((row) => row.method === "Card")?.count).toBe(0);
  });

  it("adds up a whole week by day", () => {
    const report = salesReport(bookings, payments, "2026-12-07", "2026-12-13");
    expect(report.netCollected).toBe(1600.5);
    expect(report.byDay.find((day) => day.date === "2026-12-10")?.net).toBe(300);
    expect(report.bookingsRecorded).toBe(1);
    expect(report.discountsGiven).toBe(100);
  });
});

describe("dashboardStats", () => {
  it("summarizes today, tomorrow and payment statuses", () => {
    const stats = dashboardStats(
      [
        booking(),
        booking({
          id: "b2",
          payment_status: "partial",
          display_status: "partial",
          balance: 500,
          tours: [
            {
              id: "x",
              tour_name: "B",
              tour_date: "2026-12-12",
              booking_type: "Joiners",
              pax: 3,
              pricing: "per_pax",
              unit_price: 1,
              line_total: 3,
            },
          ],
        }),
        booking({ id: "b3", tour_status: "cancelled", display_status: "cancelled", balance: 9999 }),
        booking({
          id: "b4",
          tour_status: "completed",
          payment_status: "paid",
          display_status: "completed_paid",
          balance: 0,
        }),
      ],
      [
        payment({ paid_on: TODAY, amount: 700 }),
        payment({ id: "r", kind: "refund", amount: 100, paid_on: TODAY }),
      ],
      TODAY,
    );
    expect(stats.todaysBookings).toBe(2);
    expect(stats.todaysPassengers).toBe(4);
    expect(stats.tomorrowsTours).toBe(1);
    expect(stats.tomorrowsPassengers).toBe(3);
    expect(stats.upcomingBookings).toBe(1);
    expect([stats.fullyPaid, stats.partial, stats.unpaid]).toEqual([1, 1, 1]);
    expect(stats.todaysCollections).toBe(600);
    expect(stats.outstanding).toBe(2900);
    expect(stats.completedTours).toBe(1);
  });
});

describe("forecast", () => {
  it("puts tour prices on tour dates and adjustments on the first tour date", () => {
    const multi = booking({
      charges: 500,
      discounts: 100,
      balance: 1000,
      tours: [
        {
          id: "a",
          tour_name: "A",
          tour_date: "2026-12-11",
          booking_type: "Joiners",
          pax: 2,
          pricing: "per_pax",
          unit_price: 1200,
          line_total: 2400,
        },
        {
          id: "b",
          tour_name: "B",
          tour_date: "2026-12-13",
          booking_type: "Joiners",
          pax: 2,
          pricing: "per_pax",
          unit_price: 1400,
          line_total: 2800,
        },
      ],
    });
    const days = forecastByDay([multi], "2026-12-11", "2026-12-14");
    expect(days.map((day) => day.expectedRevenue)).toEqual([2800, 0, 2800, 0]);
    expect(days.map((day) => day.passengers)).toEqual([2, 0, 2, 0]);
    expect(days[0]?.balanceDue).toBe(1000);
    const weeks = groupForecast(days, "week");
    expect(weeks).toHaveLength(2);
    expect(weeks[0]).toMatchObject({ start: "2026-12-07", passengers: 4, expectedRevenue: 5600 });
  });

  it("totals collections per month", () => {
    const months = monthlyCollections(
      [
        payment({ paid_on: "2026-11-30", amount: 50 }),
        payment({ paid_on: "2026-12-01", amount: 70 }),
      ],
      TODAY,
      2,
    );
    expect(months).toEqual([
      { month: "2026-11-01", amount: 50 },
      { month: "2026-12-01", amount: 70 },
    ]);
  });
});
