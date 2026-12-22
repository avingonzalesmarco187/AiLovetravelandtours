import { describe, expect, it } from "vitest";
import { combineStatus, paymentStatusFor } from "./status";

/* Must match booking_overview.payment_status and display_status in backend/schema.sql. */
describe("status rules", () => {
  it("combines tour and payment status into one colour", () => {
    expect(combineStatus("scheduled", "paid")).toBe("paid");
    expect(combineStatus("scheduled", "partial")).toBe("partial");
    expect(combineStatus("scheduled", "unpaid")).toBe("unpaid");
    expect(combineStatus("completed", "paid")).toBe("completed_paid");
    expect(combineStatus("completed", "partial")).toBe("completed_unpaid");
    expect(combineStatus("completed", "unpaid")).toBe("completed_unpaid");
    expect(combineStatus("cancelled", "paid")).toBe("cancelled");
  });

  it("only calls a booking fully paid when every tour is priced", () => {
    expect(paymentStatusFor(2400, 2400, false)).toBe("paid");
    expect(paymentStatusFor(2400, 2400, true)).toBe("partial");
    expect(paymentStatusFor(2400, 100, false)).toBe("partial");
    expect(paymentStatusFor(0, 0, true)).toBe("unpaid");
  });
});
