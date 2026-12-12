import { describe, expect, it } from "vitest";
import { describeDetails, isOnline, parseActivity, parseAlerts, parsePresence } from "./activity";

describe("activity", () => {
  it("counts someone as online for 2 minutes after a heartbeat", () => {
    const now = Date.parse("2026-12-12T10:00:00Z");
    expect(isOnline("2026-12-12T09:59:00Z", now)).toBe(true);
    expect(isOnline("2026-12-12T09:57:30Z", now)).toBe(false);
    expect(isOnline(null, now)).toBe(false);
  });

  it("reads rows safely", () => {
    expect(parseActivity([{ at: "x", area: "nope", details: [] }])[0]).toMatchObject({
      area: "booking",
      details: {},
      reference: null,
    });
    expect(parsePresence([{ user_id: "u", access: "admin", online: true }])[0]).toMatchObject({
      access: "admin",
      online: true,
      bookingLastSeen: null,
    });
    expect(parseAlerts([{ id: "a" }])[0]).toMatchObject({ attempts: 3, reviewedAt: null });
    expect(parseActivity("bad")).toEqual([]);
  });

  it("summarises what changed", () => {
    expect(describeDetails({ changed: ["pickup_location", "tours"] })).toBe(
      "Changed: pickup location, tours",
    );
    expect(describeDetails({ amount: 1500, method: "GCash" })).toBe("₱1,500.00 by GCash");
    expect(describeDetails({ reason: "Weather" })).toBe("Reason: Weather");
  });
});
