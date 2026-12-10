import { describe, expect, it } from "vitest";
import { buildMailtoUrl } from "./mailtoUrl";

describe("buildMailtoUrl", () => {
  it("encodes the subject and one line per field", () => {
    expect(
      buildMailtoUrl("hi@example.com", "⭐ Review & more", [
        ["Name", "Ana"],
        ["Review", "Great tour!"],
      ]),
    ).toBe(
      "mailto:hi@example.com?subject=%E2%AD%90%20Review%20%26%20more&body=Name%3A%20Ana%0AReview%3A%20Great%20tour!",
    );
  });
});
