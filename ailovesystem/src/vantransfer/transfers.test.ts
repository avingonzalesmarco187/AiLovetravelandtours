import { describe, expect, it } from "vitest";
import {
  AIRPORT,
  defaultPlaces,
  directionLabel,
  emptyTransferForm,
  formFromTransfer,
  newGuestRow,
  parseTransfers,
  scheduleByDay,
  transferFormForBooking,
  transferPayload,
  validateTransfer,
  vanDaySummary,
} from "./transfers";

const row = (overrides: Record<string, unknown> = {}) => ({
  id: "t1",
  booking_id: null,
  direction: "arrival",
  service: "joiner",
  transfer_date: "2027-01-10",
  pickup_time: "09:30",
  guest_name: "Ana Cruz",
  phone: "0917 123 4567",
  email: "",
  pax: 2,
  pickup_location: AIRPORT,
  dropoff_location: "Hotel",
  notes: "",
  status: "scheduled",
  cancel_reason: "",
  created_by_email: "staff@example.com",
  created_at: "2026-12-20T00:00:00Z",
  ...overrides,
});

describe("van transfers", () => {
  it("names the route of each direction", () => {
    expect(directionLabel("arrival")).toBe("Arrival (Airport to Town)");
    expect(directionLabel("departure")).toBe("Departure (Town to Airport)");
  });

  it("puts the airport on the right side for each direction", () => {
    expect(defaultPlaces("arrival", "Hotel")).toEqual({
      pickupLocation: AIRPORT,
      dropoffLocation: "Hotel",
    });
    expect(defaultPlaces("departure", "Hotel")).toEqual({
      pickupLocation: "Hotel",
      dropoffLocation: AIRPORT,
    });
  });

  it("checks the form", () => {
    const form = { ...emptyTransferForm("2027-01-10"), guests: [newGuestRow({ name: "Ana" })] };
    expect(validateTransfer(form)).toBeNull();
    expect(validateTransfer({ ...form, guests: [newGuestRow({ name: " " })] })).toMatch(
      /lead guest/,
    );
    expect(
      validateTransfer({ ...form, guests: [newGuestRow({ name: "Ana" }), newGuestRow()] }),
    ).toMatch(/every guest/);
    expect(
      validateTransfer({
        ...form,
        guests: [newGuestRow({ name: "Ana" }), newGuestRow({ name: "Ben" })],
      }),
    ).toMatch(/more guests listed than passengers/);
    expect(
      validateTransfer({ ...form, guests: [newGuestRow({ name: "Ana", age: "200" })] }),
    ).toMatch(/up to 130/);
    expect(validateTransfer({ ...form, pax: "0" })).toMatch(/between 1 and 60/);
    expect(validateTransfer({ ...form, pickupTime: "25:00" })).toMatch(/pickup time/);
    expect(validateTransfer({ ...form, transferDate: "" })).toMatch(/date/);
    expect(validateTransfer({ ...form, link: "booking" })).toMatch(/booking to link/);
  });

  it("sends a client key for new transfers and the id for edits", () => {
    const form = { ...emptyTransferForm("2027-01-10"), guests: [newGuestRow({ name: " Ana " })] };
    expect(transferPayload(form, "k1")).toMatchObject({
      client_key: "k1",
      guests: [{ name: "Ana", age: "", gender: "", nationality: "" }],
    });
    const edit = transferPayload({ ...form, id: "t1" }, "k1");
    expect(edit.id).toBe("t1");
    expect(edit.client_key).toBeUndefined();
  });

  it("only sends a booking id when linking to a chosen booking", () => {
    const form = {
      ...emptyTransferForm("2027-01-10"),
      guests: [newGuestRow({ name: "Ana" })],
      bookingId: "b1",
    };
    expect(transferPayload(form, "k").booking_id).toBe("");
    expect(transferPayload({ ...form, link: "booking" }, "k").booking_id).toBe("b1");
  });

  it("sends the van fare in pesos, or empty to clear it", () => {
    const form = {
      ...emptyTransferForm("2027-01-10"),
      guests: [newGuestRow({ name: "Ana" })],
      link: "booking" as const,
      bookingId: "b1",
      fare: "₱1,200",
    };
    expect(validateTransfer(form)).toBeNull();
    expect(transferPayload(form, "k").fare).toBe("1200");
    expect(transferPayload({ ...form, link: "none" }, "k").fare).toBe("1200");
    expect(transferPayload({ ...form, fare: " " }, "k").fare).toBe("");
    expect(validateTransfer({ ...form, fare: "abc" })).toMatch(/van fare/);
  });

  it("fills the passenger list from the booking", () => {
    const booking = {
      id: "b1",
      customerName: "Ana Cruz",
      phone: "",
      email: "",
      pickupLocation: "Hotel",
      pax: 1,
      firstTourDate: "2027-01-11",
      lastTourDate: "2027-01-12",
      guests: [
        { name: "Ana Cruz", age: 30, gender: "Female", nationality: "PH" },
        { name: "Ben Cruz", age: null, gender: "", nationality: "" },
      ],
    };
    const form = transferFormForBooking(booking, "departure", "2027-01-01");
    expect(form.guests.map((guest) => [guest.name, guest.age])).toEqual([
      ["Ana Cruz", "30"],
      ["Ben Cruz", ""],
    ]);
    expect(form.pax).toBe("2");
    expect(form.transferDate).toBe("2027-01-12");
    const noGuests = transferFormForBooking({ ...booking, guests: [] }, "arrival", "2027-01-01");
    expect(noGuests.guests.map((guest) => guest.name)).toEqual(["Ana Cruz"]);
  });

  it("reads rows with the linked booking", () => {
    const transfer = parseTransfers([
      row({
        booking_id: "b1",
        booking: { reference: "AL2701-00001", customer_name: "Ana" },
        fare: "1500.00",
        guests: [{ name: "Ana Cruz", age: "30", gender: "", nationality: "" }],
      }),
    ])[0]!;
    expect(transfer.fare).toBe(1500);
    expect(formFromTransfer(transfer).fare).toBe("1500");
    expect(parseTransfers([row({ fare: null })])[0]!.fare).toBeNull();
    expect(transfer.guests).toEqual([{ name: "Ana Cruz", age: "30", gender: "", nationality: "" }]);
    expect(transfer).toMatchObject({ bookingId: "b1", bookingReference: "AL2701-00001", pax: 2 });
    expect(formFromTransfer(transfer)).toMatchObject({ link: "booking", bookingId: "b1" });
    expect(parseTransfers(null)).toEqual([]);
  });

  it("sums one direction on one day for the dashboard", () => {
    const list = parseTransfers([
      row({ id: "a", pax: 2 }),
      row({ id: "b", pax: 3 }),
      row({ id: "c", direction: "departure", pax: 4 }),
      row({ id: "d", status: "cancelled", pax: 9 }),
      row({ id: "e", transfer_date: "2027-01-11", pax: 5 }),
    ]);
    expect(vanDaySummary(list, "2027-01-10", "arrival")).toEqual({ transfers: 2, pax: 5 });
    expect(vanDaySummary(list, "2027-01-10", "departure")).toEqual({ transfers: 1, pax: 4 });
    expect(vanDaySummary(list, "2027-01-12", "arrival")).toEqual({ transfers: 0, pax: 0 });
  });

  it("groups scheduled transfers by day, untimed ones last, cancelled ones left out", () => {
    const days = scheduleByDay(
      parseTransfers([
        row({ id: "a", pickup_time: "" }),
        row({ id: "b", pickup_time: "07:00", pax: 3 }),
        row({ id: "c", transfer_date: "2027-01-09" }),
        row({ id: "d", status: "cancelled" }),
      ]),
    );
    expect(days.map((day) => day.date)).toEqual(["2027-01-09", "2027-01-10"]);
    expect(days[1]!.transfers.map((transfer) => transfer.id)).toEqual(["b", "a"]);
    expect(days[1]!.pax).toBe(5);
  });
});
