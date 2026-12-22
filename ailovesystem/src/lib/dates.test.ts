import { describe, expect, it } from "vitest";
import { addDays, addMonths, endOfMonth, manilaDate, startOfWeek } from "./dates";
import { formatMoney, parseAmount, sumAmounts } from "./money";

describe("dates", () => {
  it("uses the date in the Philippines", () => {
    expect(manilaDate(new Date("2026-12-10T16:30:00Z"))).toBe("2026-12-11");
    expect(manilaDate(new Date("2026-12-10T15:59:00Z"))).toBe("2026-12-10");
  });

  it("does date arithmetic", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-01");
    expect(endOfMonth("2028-02-10")).toBe("2028-02-29");
    expect(startOfWeek("2026-12-13")).toBe("2026-12-07");
  });
});

describe("money", () => {
  it("formats pesos with centavos", () => {
    expect(formatMoney(1234.5)).toBe("₱1,234.50");
    expect(formatMoney(-100)).toBe("−₱100.00");
    expect(sumAmounts([0.1, 0.2])).toBe(0.3);
  });

  it("parses typed amounts", () => {
    expect(parseAmount("₱1,500.50")).toBe(1500.5);
    expect(parseAmount("1500.555")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
  });
});
