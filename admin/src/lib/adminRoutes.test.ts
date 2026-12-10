import { describe, expect, it } from "vitest";
import { adminBasePath, pathForTab, tabFromPath } from "./adminRoutes";

const BASE = "/admin/";

describe("adminBasePath", () => {
  it("adds admin/ to the site's base path", () => {
    expect(adminBasePath("/")).toBe("/admin/");
    expect(adminBasePath("/AiLovetravelandtours/")).toBe("/AiLovetravelandtours/admin/");
  });
});

describe("tabFromPath", () => {
  it("reads the tab from the address", () => {
    expect(tabFromPath("/admin/destinations", BASE)).toBe("destinations");
    expect(tabFromPath("/admin/private-tours/", BASE)).toBe("private-tours");
    expect(tabFromPath("/repo/admin/offers", "/repo/admin/")).toBe("offers");
  });

  it("forgives capitals, missing dashes and singular names", () => {
    expect(tabFromPath("/admin/Tourpackage", BASE)).toBe("tour-packages");
    expect(tabFromPath("/admin/PrivateTour", BASE)).toBe("private-tours");
    expect(tabFromPath("/Admin/review_screenshots", BASE)).toBe("review-screenshots");
  });

  it("has no tab for the dashboard's home or an unknown name", () => {
    expect(tabFromPath("/admin/", BASE)).toBeNull();
    expect(tabFromPath("/admin", BASE)).toBeNull();
    expect(tabFromPath("/admin/nothing-here", BASE)).toBeNull();
    expect(tabFromPath("/offers", BASE)).toBeNull();
  });
});

describe("pathForTab", () => {
  it("builds the address of a tab", () => {
    expect(pathForTab("destinations", BASE)).toBe("/admin/destinations");
  });
});
