import { describe, expect, it } from "vitest";
import { adminBasePath, pathForTab, tabFromPath } from "./adminRoutes";

const BASE = "/ailovecommandcenter/";

describe("adminBasePath", () => {
  it("adds ailovecommandcenter/ to the site's base path", () => {
    expect(adminBasePath("/")).toBe("/ailovecommandcenter/");
    expect(adminBasePath("/AiLovetravelandtours/")).toBe(
      "/AiLovetravelandtours/ailovecommandcenter/",
    );
  });
});

describe("tabFromPath", () => {
  it("reads the tab from the address", () => {
    expect(tabFromPath("/ailovecommandcenter/destinations", BASE)).toBe("destinations");
    expect(tabFromPath("/ailovecommandcenter/private-tours/", BASE)).toBe("private-tours");
    expect(tabFromPath("/repo/ailovecommandcenter/offers", "/repo/ailovecommandcenter/")).toBe(
      "offers",
    );
  });

  it("forgives capitals, missing dashes and singular names", () => {
    expect(tabFromPath("/ailovecommandcenter/Tourpackage", BASE)).toBe("tour-packages");
    expect(tabFromPath("/ailovecommandcenter/PrivateTour", BASE)).toBe("private-tours");
    expect(tabFromPath("/AiLoveCommandCenter/review_screenshots", BASE)).toBe("review-screenshots");
  });

  it("has no tab for the dashboard's home or an unknown name", () => {
    expect(tabFromPath("/ailovecommandcenter/", BASE)).toBeNull();
    expect(tabFromPath("/ailovecommandcenter", BASE)).toBeNull();
    expect(tabFromPath("/ailovecommandcenter/nothing-here", BASE)).toBeNull();
    expect(tabFromPath("/offers", BASE)).toBeNull();
  });
});

describe("pathForTab", () => {
  it("builds the address of a tab", () => {
    expect(pathForTab("destinations", BASE)).toBe("/ailovecommandcenter/destinations");
  });
});
