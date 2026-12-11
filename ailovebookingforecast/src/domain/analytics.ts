import {
  addDays,
  addMonths,
  dateRange,
  isWithin,
  manilaDate,
  startOfMonth,
  startOfWeek,
} from "@forecast/lib/dates";
import { roundCentavos, sumAmounts } from "@forecast/lib/money";
import { isActive } from "./status";
import type { Booking, DisplayStatus, Payment, PaymentMethod, ScheduledTour } from "./types";
import { PAYMENT_METHODS } from "./types";

/*
  Dashboard, calendar, forecast and report figures. Every function only adds up the totals the
  database calculated per booking and per payment, so the numbers agree on every screen.

  Rules:
    * Tour schedules, passenger counts and forecasts use the TOUR date and leave out cancelled
      bookings.
    * Sales use the PAYMENT date: money is counted on the day it was received. Voided payments
      are ignored and refunds are subtracted.
*/

/* Every tour line of active bookings on one date, sorted by tour and then customer. */
export function toursOn(bookings: readonly Booking[], date: string): ScheduledTour[] {
  return toursBetween(bookings, date, date);
}

export function toursBetween(
  bookings: readonly Booking[],
  from: string,
  to: string,
): ScheduledTour[] {
  return bookings
    .filter(isActive)
    .flatMap((booking) =>
      booking.tours
        .filter((tour) => isWithin(tour.tourDate, from, to))
        .map((tour) => ({ booking, tour })),
    )
    .sort(
      (a, b) =>
        a.tour.tourDate.localeCompare(b.tour.tourDate) ||
        a.tour.tourName.localeCompare(b.tour.tourName) ||
        a.booking.customerName.localeCompare(b.booking.customerName),
    );
}

/* All tour lines on a date, cancelled bookings included (shown struck through on the calendar). */
export function allToursBetween(
  bookings: readonly Booking[],
  from: string,
  to: string,
): ScheduledTour[] {
  return bookings
    .flatMap((booking) =>
      booking.tours
        .filter((tour) => isWithin(tour.tourDate, from, to))
        .map((tour) => ({ booking, tour })),
    )
    .sort(
      (a, b) =>
        a.tour.tourDate.localeCompare(b.tour.tourDate) ||
        a.tour.tourName.localeCompare(b.tour.tourName),
    );
}

function _distinctBookings(entries: readonly ScheduledTour[]): number {
  return new Set(entries.map((entry) => entry.booking.id)).size;
}

function _pax(entries: readonly ScheduledTour[]): number {
  return entries.reduce((total, entry) => total + entry.tour.pax, 0);
}

/* Money actually received: payments minus refunds, ignoring voided payments. */
export function netAmount(payment: Payment): number {
  if (payment.voidedAt) return 0;
  return payment.kind === "refund" ? -payment.amount : payment.amount;
}

export interface DashboardStats {
  todaysBookings: number;
  todaysPassengers: number;
  tomorrowsTours: number;
  tomorrowsPassengers: number;
  upcomingBookings: number;
  fullyPaid: number;
  partial: number;
  unpaid: number;
  todaysCollections: number;
  outstanding: number;
  completedTours: number;
  expectedRevenue: number;
  collected: number;
}

export function dashboardStats(
  bookings: readonly Booking[],
  payments: readonly Payment[],
  today: string,
): DashboardStats {
  const active = bookings.filter(isActive);
  const todays = toursOn(bookings, today);
  const tomorrows = toursOn(bookings, addDays(today, 1));
  const count = (status: Booking["paymentStatus"]) =>
    active.filter((booking) => booking.paymentStatus === status).length;
  return {
    todaysBookings: _distinctBookings(todays),
    todaysPassengers: _pax(todays),
    tomorrowsTours: _distinctBookings(tomorrows),
    tomorrowsPassengers: _pax(tomorrows),
    upcomingBookings: active.filter(
      (booking) =>
        booking.tourStatus === "scheduled" && booking.tours.some((tour) => tour.tourDate > today),
    ).length,
    fullyPaid: count("paid"),
    partial: count("partial"),
    unpaid: count("unpaid"),
    todaysCollections: sumAmounts(
      payments.filter((payment) => payment.paidOn === today).map(netAmount),
    ),
    outstanding: sumAmounts(active.map((booking) => Math.max(0, booking.balance))),
    completedTours: bookings.filter((booking) => booking.tourStatus === "completed").length,
    expectedRevenue: sumAmounts(active.map((booking) => booking.totalAmount)),
    collected: sumAmounts(bookings.map((booking) => booking.amountPaid)),
  };
}

export interface ForecastDay {
  date: string;
  bookings: number;
  passengers: number;
  /* Tour prices on their tour dates; charges and discounts count on the first tour date. */
  expectedRevenue: number;
  /* Balances still to collect for bookings whose first tour is on this date. */
  balanceDue: number;
}

/*
  Expected bookings, passengers and revenue for each day, from saved bookings. Adding up the
  expectedRevenue of every day gives exactly the bookings' totals.
*/
export function forecastByDay(
  bookings: readonly Booking[],
  from: string,
  to: string,
): ForecastDay[] {
  const days = new Map(
    dateRange(from, to).map((date) => [
      date,
      { date, bookingIds: new Set<string>(), passengers: 0, expectedRevenue: 0, balanceDue: 0 },
    ]),
  );
  for (const booking of bookings.filter(isActive)) {
    for (const tour of booking.tours) {
      const day = days.get(tour.tourDate);
      if (!day) continue;
      day.bookingIds.add(booking.id);
      day.passengers += tour.pax;
      day.expectedRevenue += tour.lineTotal ?? 0;
    }
    const first = booking.firstTourDate ? days.get(booking.firstTourDate) : undefined;
    if (first) {
      first.expectedRevenue += booking.charges - booking.discounts;
      first.balanceDue += Math.max(0, booking.balance);
    }
  }
  return [...days.values()].map((day) => ({
    date: day.date,
    bookings: day.bookingIds.size,
    passengers: day.passengers,
    expectedRevenue: roundCentavos(day.expectedRevenue),
    balanceDue: roundCentavos(day.balanceDue),
  }));
}

export type Period = "day" | "week" | "month";

export interface ForecastPeriod extends Omit<ForecastDay, "date"> {
  /* First day of the period. */
  start: string;
}

/* Adds up daily figures per week (Monday start) or per month. */
export function groupForecast(days: readonly ForecastDay[], period: Period): ForecastPeriod[] {
  const keyOf = (date: string) =>
    period === "day" ? date : period === "week" ? startOfWeek(date) : startOfMonth(date);
  const groups = new Map<string, ForecastPeriod>();
  for (const day of days) {
    const start = keyOf(day.date);
    const group = groups.get(start) ?? {
      start,
      bookings: 0,
      passengers: 0,
      expectedRevenue: 0,
      balanceDue: 0,
    };
    group.bookings += day.bookings;
    group.passengers += day.passengers;
    group.expectedRevenue = roundCentavos(group.expectedRevenue + day.expectedRevenue);
    group.balanceDue = roundCentavos(group.balanceDue + day.balanceDue);
    groups.set(start, group);
  }
  return [...groups.values()];
}

export interface MonthTotal {
  month: string;
  amount: number;
}

/* Money collected per month (by payment date) for the last `months` months, oldest first. */
export function monthlyCollections(
  payments: readonly Payment[],
  today: string,
  months = 12,
): MonthTotal[] {
  const first = addMonths(today, -(months - 1));
  const totals = Array.from({ length: months }, (_, index) => ({
    month: addMonths(first, index),
    amount: 0,
  }));
  for (const payment of payments) {
    const month = totals.find((total) => total.month === startOfMonth(payment.paidOn));
    if (month) month.amount += netAmount(payment);
  }
  return totals.map((total) => ({ ...total, amount: roundCentavos(total.amount) }));
}

export interface DayCount {
  date: string;
  count: number;
}

/* Bookings received per day (Philippine date of creation), cancelled ones included. */
export function bookingsReceivedByDay(
  bookings: readonly Booking[],
  from: string,
  to: string,
): DayCount[] {
  const counts = new Map(dateRange(from, to).map((date) => [date, 0]));
  for (const booking of bookings) {
    const date = manilaDate(booking.createdAt);
    if (counts.has(date)) counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return [...counts.entries()].map(([date, count]) => ({ date, count }));
}

export interface PackageDemand {
  tourName: string;
  bookings: number;
  passengers: number;
  revenue: number;
}

/* Tours ranked by passengers, for tours dated between from and to. Cancelled bookings excluded. */
export function packageDemand(
  bookings: readonly Booking[],
  from: string,
  to: string,
): PackageDemand[] {
  const demand = new Map<string, PackageDemand>();
  for (const { tour } of toursBetween(bookings, from, to)) {
    const row = demand.get(tour.tourName) ?? {
      tourName: tour.tourName,
      bookings: 0,
      passengers: 0,
      revenue: 0,
    };
    row.bookings += 1;
    row.passengers += tour.pax;
    row.revenue = roundCentavos(row.revenue + (tour.lineTotal ?? 0));
    demand.set(tour.tourName, row);
  }
  return [...demand.values()].sort((a, b) => b.passengers - a.passengers || b.revenue - a.revenue);
}

/* ---------------------------------------------------------------------------------------------- */
/* Daily tour report                                                                              */
/* ---------------------------------------------------------------------------------------------- */

export interface TourReport {
  date: string;
  entries: ScheduledTour[];
  totalBookings: number;
  totalPassengers: number;
  byStatus: { status: DisplayStatus; bookings: number }[];
  byTour: { tourName: string; bookings: number; passengers: number }[];
  balanceDue: number;
  /* Cancelled bookings on this date. Listed separately and never counted in the totals. */
  cancelled: ScheduledTour[];
}

export function tourReport(bookings: readonly Booking[], date: string): TourReport {
  const entries = toursOn(bookings, date);
  const statusCounts = new Map<DisplayStatus, Set<string>>();
  const tours = new Map<string, { tourName: string; bookings: number; passengers: number }>();
  for (const { booking, tour } of entries) {
    const ids = statusCounts.get(booking.displayStatus) ?? new Set<string>();
    ids.add(booking.id);
    statusCounts.set(booking.displayStatus, ids);
    const row = tours.get(tour.tourName) ?? { tourName: tour.tourName, bookings: 0, passengers: 0 };
    row.bookings += 1;
    row.passengers += tour.pax;
    tours.set(tour.tourName, row);
  }
  const bookingIds = new Set(entries.map((entry) => entry.booking.id));
  return {
    date,
    entries,
    totalBookings: bookingIds.size,
    totalPassengers: _pax(entries),
    byStatus: [...statusCounts.entries()].map(([status, ids]) => ({ status, bookings: ids.size })),
    byTour: [...tours.values()].sort((a, b) => a.tourName.localeCompare(b.tourName)),
    balanceDue: sumAmounts(
      bookings
        .filter((booking) => bookingIds.has(booking.id))
        .map((booking) => Math.max(0, booking.balance)),
    ),
    cancelled: allToursBetween(bookings, date, date).filter(
      (entry) => entry.booking.tourStatus === "cancelled",
    ),
  };
}

/* ---------------------------------------------------------------------------------------------- */
/* Daily sales report                                                                             */
/* ---------------------------------------------------------------------------------------------- */

export interface SalesByMethod {
  method: PaymentMethod;
  count: number;
  received: number;
  refunded: number;
  net: number;
}

export interface SalesReport {
  from: string;
  to: string;
  /* Payments received in the period, voided ones included (shown struck through). */
  payments: Payment[];
  deposits: number;
  additionalPayments: number;
  refunds: number;
  /* Deposits + additional payments. */
  grossCollected: number;
  /* Gross collected − refunds: the day's sales collection. */
  netCollected: number;
  byMethod: SalesByMethod[];
  byDay: { date: string; net: number; count: number }[];
  /* Bookings recorded in the period (by the date they were created). */
  bookingsRecorded: number;
  bookingValue: number;
  discountsGiven: number;
  /* Bookings cancelled in the period. */
  cancelledBookings: Booking[];
  /* Balances of all active bookings right now. */
  outstandingNow: number;
}

export function salesReport(
  bookings: readonly Booking[],
  payments: readonly Payment[],
  from: string,
  to: string,
): SalesReport {
  const inPeriod = payments
    .filter((payment) => isWithin(payment.paidOn, from, to))
    .sort((a, b) => a.paidOn.localeCompare(b.paidOn) || a.createdAt.localeCompare(b.createdAt));
  const valid = inPeriod.filter((payment) => !payment.voidedAt);
  const total = (kind: Payment["kind"]) =>
    sumAmounts(valid.filter((payment) => payment.kind === kind).map((payment) => payment.amount));
  const deposits = total("deposit");
  const additionalPayments = total("additional");
  const refunds = total("refund");
  const recorded = bookings.filter((booking) => isWithin(manilaDate(booking.createdAt), from, to));
  const recordedActive = recorded.filter(isActive);

  return {
    from,
    to,
    payments: inPeriod,
    deposits,
    additionalPayments,
    refunds,
    grossCollected: sumAmounts([deposits, additionalPayments]),
    netCollected: sumAmounts([deposits, additionalPayments, -refunds]),
    byMethod: PAYMENT_METHODS.map((method) => {
      const mine = valid.filter((payment) => payment.method === method);
      const received = sumAmounts(
        mine.filter((payment) => payment.kind !== "refund").map((payment) => payment.amount),
      );
      const refunded = sumAmounts(
        mine.filter((payment) => payment.kind === "refund").map((payment) => payment.amount),
      );
      return {
        method,
        count: mine.length,
        received,
        refunded,
        net: roundCentavos(received - refunded),
      };
    }),
    byDay: dateRange(from, to).map((date) => {
      const mine = valid.filter((payment) => payment.paidOn === date);
      return { date, net: sumAmounts(mine.map(netAmount)), count: mine.length };
    }),
    bookingsRecorded: recordedActive.length,
    bookingValue: sumAmounts(recordedActive.map((booking) => booking.totalAmount)),
    discountsGiven: sumAmounts(recordedActive.map((booking) => booking.discounts)),
    cancelledBookings: bookings.filter(
      (booking) =>
        booking.tourStatus === "cancelled" &&
        booking.cancelledAt !== null &&
        isWithin(manilaDate(booking.cancelledAt), from, to),
    ),
    outstandingNow: sumAmounts(
      bookings.filter(isActive).map((booking) => Math.max(0, booking.balance)),
    ),
  };
}
