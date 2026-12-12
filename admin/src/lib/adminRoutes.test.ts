import { describe, expect, it } from "vitest";
import { adminBasePath, pathForTab, tabFromPath } from "./adminRoutes";

const BASE = "/webadmin/";

describe("adminBasePath", () => {
  it("adds webadmin/ to the site's base path", () => {
    expect(adminBasePath("/")).toBe("/webadmin/");
    expect(adminBasePath("/AiLovetravelandtours/")).toBe("/AiLovetravelandtours/webadmin/");
  });
});

describe("tabFromPath", () => {
  it("reads the tab from the address", () => {
    expect(tabFromPath("/webadmin/destinations", BASE)).toBe("destinations");
    expect(tabFromPath("/webadmin/private-tours/", BASE)).toBe("private-tours");
    expect(tabFromPath("/repo/webadmin/offers", "/repo/webadmin/")).toBe("offers");
  });

  it("forgives capitals, missing dashes and singular names", () => {
    expect(tabFromPath("/webadmin/Tourpackage", BASE)).toBe("tour-packages");
    expect(tabFromPath("/webadmin/PrivateTour", BASE)).toBe("private-tours");
    expect(tabFromPath("/WebAdmin/review_screenshots", BASE)).toBe("review-screenshots");
  });

  it("has no tab for the dashboard's home or an unknown name", () => {
    expect(tabFromPath("/webadmin/", BASE)).toBeNull();
    expect(tabFromPath("/webadmin", BASE)).toBeNull();
    expect(tabFromPath("/webadmin/nothing-here", BASE)).toBeNull();
    expect(tabFromPath("/offers", BASE)).toBeNull();
  });
});

describe("pathForTab", () => {
  it("builds the address of a tab", () => {
    expect(pathForTab("destinations", BASE)).toBe("/webadmin/destinations");
  });
});
