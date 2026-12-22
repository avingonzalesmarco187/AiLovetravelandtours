import { describe, expect, it } from "vitest";
import {
  splitStops,
  toFormValues,
  uniquePackageId,
  validateTourPackageForm,
} from "./tourPackageForm";

const VALID = { ...toFormValues(), name: "Coron Tour D", price: "1500", stops: "Lake\nBeach" };

describe("validateTourPackageForm", () => {
  it("accepts a complete package", () => {
    expect(validateTourPackageForm(VALID)).toEqual({});
  });

  it("asks for a name, a whole peso price and a stop", () => {
    const errors = validateTourPackageForm({ ...VALID, name: " ", price: "12.5", stops: "\n" });
    expect(Object.keys(errors).sort()).toEqual(["name", "price", "stops"]);
    expect(validateTourPackageForm({ ...VALID, price: "" }).price).toMatch(/price/);
    expect(validateTourPackageForm({ ...VALID, price: "-1" }).price).toBeDefined();
  });
});

describe("splitStops", () => {
  it("keeps one stop per non-empty line", () => {
    expect(splitStops(" Kayangan Lake \n\n CYC Beach")).toEqual(["Kayangan Lake", "CYC Beach"]);
  });
});

describe("uniquePackageId", () => {
  it("makes an id from the name that isn't taken", () => {
    expect(uniquePackageId("Coron Tour D", [])).toBe("coron-tour-d");
    expect(uniquePackageId("Coron Tour D", ["coron-tour-d", "coron-tour-d-2"])).toBe(
      "coron-tour-d-3",
    );
    expect(uniquePackageId("!!!", [])).toBe("tour");
  });
});
