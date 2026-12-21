import { describe, expect, it } from "vitest";
import { emptyFormAnswers, formAnswersFrom, formAnswersToDetails } from "./formAnswers";

describe("form answers", () => {
  it("reads saved answers and ignores wrong types", () => {
    const answers = formAnswersFrom(
      { foodAllergy: "Peanuts", rentalAddOns: ["GoPro", 3], maskAndSnorkel: 1 },
      false,
    );
    expect(answers.foodAllergy).toBe("Peanuts");
    expect(answers.rentalAddOns).toEqual(["GoPro"]);
    expect(answers.maskAndSnorkel).toBe("");
    expect(answers.hasAgreedToTerms).toBe(false);
  });

  it("treats website bookings as having agreed to the terms", () => {
    expect(formAnswersFrom({}, true).hasAgreedToTerms).toBe(true);
  });

  it("keeps keys the form does not show when saving", () => {
    const details = formAnswersToDetails(
      { ...emptyFormAnswers(), emergencyContact: "  Maria 0917  " },
      { legacy: "keep me", emergencyContact: "old" },
    );
    expect(details.legacy).toBe("keep me");
    expect(details.emergencyContact).toBe("Maria 0917");
  });
});
