import { describe, expect, it } from "vitest";
import { cleanPin, MANAGEMENT_PIN_LENGTH } from "./managementPin";

describe("cleanPin", () => {
  it("keeps digits only, up to the PIN length", () => {
    expect(cleanPin("12a3 4-5678")).toBe("123456");
    expect(cleanPin("")).toBe("");
    expect(MANAGEMENT_PIN_LENGTH).toBe(6);
  });
});
