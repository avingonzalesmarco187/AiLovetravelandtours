import { describe, expect, it } from "vitest";
import { checkManagementPin, MANAGEMENT_PIN_HASH } from "./managementPin";

describe("checkManagementPin", () => {
  /* The file must contain the hash written by npm run pin:set, never the PIN itself. */
  it("stores a scrambled code, not a PIN", () => {
    expect(MANAGEMENT_PIN_HASH).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects a wrong or empty PIN", async () => {
    expect(await checkManagementPin("")).toBe(false);
    expect(await checkManagementPin(MANAGEMENT_PIN_HASH)).toBe(false);
  });
});
