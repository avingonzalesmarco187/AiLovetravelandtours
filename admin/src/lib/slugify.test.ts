import { describe, expect, it } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("makes a web-safe id", () => {
    expect(slugify("Coron Island Tour A!")).toBe("coron-island-tour-a");
    expect(slugify("  Reef & Wrecks  ")).toBe("reef-and-wrecks");
    expect(slugify("Calauit Safári")).toBe("calauit-safari");
  });

  it("stays within 60 characters without a trailing dash", () => {
    const id = slugify("a ".repeat(80));
    expect(id.length).toBeLessThanOrEqual(60);
    expect(id.endsWith("-")).toBe(false);
  });

  it("is empty when nothing usable is left", () => {
    expect(slugify("!!!")).toBe("");
  });
});
