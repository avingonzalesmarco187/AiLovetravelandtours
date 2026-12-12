import { describe, expect, it } from "vitest";
import { checkManagementPin } from "./managementPin";

describe("checkManagementPin", () => {
  it("accepts the current PIN", async () => {
    expect(await checkManagementPin("000000")).toBe(true);
  });

  it("rejects any other PIN", async () => {
    expect(await checkManagementPin("000001")).toBe(false);
    expect(await checkManagementPin("")).toBe(false);
  });
});
