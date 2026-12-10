import { describe, expect, it } from "vitest";
import {
  splitHighlights,
  toDestinationFormValues,
  uniqueDestinationId,
  validateDestinationForm,
} from "./destinationForm";

const VALID = {
  name: "Malcapuya Island",
  description: "Powdery white sand and clear water.",
  highlights: "White Sand\nSnorkeling",
};

describe("validateDestinationForm", () => {
  it("accepts a complete destination", () => {
    expect(validateDestinationForm(VALID, true)).toEqual({});
  });

  it("asks for a name, a description and a photo", () => {
    const errors = validateDestinationForm({ ...VALID, name: " ", description: "" }, false);
    expect(Object.keys(errors).sort()).toEqual(["description", "name", "photo"]);
  });

  it("allows no highlights but not too many or too long ones", () => {
    expect(validateDestinationForm({ ...VALID, highlights: "" }, true)).toEqual({});
    const many = Array.from({ length: 9 }, (_, index) => `H${index}`).join("\n");
    expect(validateDestinationForm({ ...VALID, highlights: many }, true).highlights).toBeDefined();
    const long = "x".repeat(41);
    expect(validateDestinationForm({ ...VALID, highlights: long }, true).highlights).toBeDefined();
  });
});

describe("destination form helpers", () => {
  it("fills the form from a destination and splits highlights by line", () => {
    const values = toDestinationFormValues({
      id: "twin-lagoon",
      name: "Twin Lagoon",
      description: "Hidden lagoon.",
      image: "images/destinations/twin-lagoon.webp",
      highlights: ["Turquoise Waters", "Hidden Lagoon"],
    });
    expect(values.highlights).toBe("Turquoise Waters\nHidden Lagoon");
    expect(splitHighlights(" A \n\n B ")).toEqual(["A", "B"]);
  });

  it("makes a new id that isn't taken", () => {
    expect(uniqueDestinationId("Twin Lagoon", ["twin-lagoon"])).toBe("twin-lagoon-2");
    expect(uniqueDestinationId("!!!", [])).toBe("destination");
  });
});
