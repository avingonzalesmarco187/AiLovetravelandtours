import { describe, expect, it } from "vitest";
import { checkSalesPin } from "./salesPin";

describe("checkSalesPin", () => {
  it("accepts the current PIN", async () => {
    expect(await checkSalesPin("000000")).toBe(true);
  });

  it("rejects any other PIN", async () => {
    expect(await checkSalesPin("000001")).toBe(false);
    expect(await checkSalesPin("")).toBe(false);
  });
});
