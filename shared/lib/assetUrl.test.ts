import { describe, expect, it } from "vitest";
import { assetUrl } from "./assetUrl";

describe("assetUrl", () => {
  it("puts the site's base path in front of files in /public", () => {
    expect(assetUrl("images/a.jpg")).toBe("/images/a.jpg");
    expect(assetUrl("/images/a.jpg")).toBe("/images/a.jpg");
  });

  it("leaves uploaded photos and previews alone", () => {
    const uploaded =
      "https://x.supabase.co/storage/v1/object/public/site-images/tour-photos/a.webp";
    expect(assetUrl(uploaded)).toBe(uploaded);
    expect(assetUrl("blob:http://localhost/123")).toBe("blob:http://localhost/123");
  });
});
