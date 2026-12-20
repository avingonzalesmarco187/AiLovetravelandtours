import { describe, expect, it } from "vitest";
import { formatTime, fromClock, presetLabel, toClock } from "./time";

describe("pickup time", () => {
  it("converts between 24-hour text and the 12-hour clock", () => {
    expect(toClock("00:15")).toEqual({ hour: 12, minute: 15, period: "am" });
    expect(toClock("12:00")).toEqual({ hour: 12, minute: 0, period: "pm" });
    expect(toClock("13:05")).toEqual({ hour: 1, minute: 5, period: "pm" });
    expect(fromClock({ hour: 12, minute: 15, period: "am" })).toBe("00:15");
    expect(fromClock({ hour: 12, minute: 0, period: "pm" })).toBe("12:00");
    expect(fromClock({ hour: 6, minute: 30, period: "pm" })).toBe("18:30");
  });

  it("falls back to 9 am for an empty value", () => {
    expect(toClock("")).toEqual({ hour: 9, minute: 0, period: "am" });
  });

  it("formats times for staff", () => {
    expect(formatTime("09:30")).toBe("9:30 am");
    expect(formatTime("16:00")).toBe("4:00 pm");
    expect(formatTime("")).toBe("");
    expect(presetLabel("12:00")).toBe("12 pm");
  });
});
