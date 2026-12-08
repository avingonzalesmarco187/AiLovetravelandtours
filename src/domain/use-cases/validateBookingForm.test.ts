import { describe, expect, it } from "vitest";
import type { BookingFormValues } from "@/domain/entities/Booking";
import { hasErrors, validateBookingForm } from "./validateBookingForm";

const TODAY = "2026-12-08";

const VALID_FORM: BookingFormValues = {
  fullName: "Juan Dela Cruz",
  contactNumber: "0917 123 4567",
  contactMethod: "Viber",
  email: "juan@example.com",
  tourDate: "2026-12-20",
  pickupLocation: "GMG Hotel",
  foodAllergy: "None",
  specialRequests: "None",
  additionalNotes: "",
};

describe("validateBookingForm", () => {
  it("accepts a complete form", () => {
    expect(validateBookingForm(VALID_FORM, TODAY)).toEqual({});
    expect(hasErrors(validateBookingForm(VALID_FORM, TODAY))).toBe(false);
  });

  it("allows booking for today", () => {
    expect(validateBookingForm({ ...VALID_FORM, tourDate: TODAY }, TODAY)).toEqual({});
  });

  it("flags every required field when the form is empty", () => {
    const errors = validateBookingForm(
      {
        ...VALID_FORM,
        fullName: " ",
        contactNumber: "",
        contactMethod: "",
        email: "",
        tourDate: "",
        pickupLocation: "",
        foodAllergy: "",
        specialRequests: "",
      },
      TODAY,
    );

    expect(Object.keys(errors).sort()).toEqual(
      [
        "contactMethod",
        "contactNumber",
        "email",
        "foodAllergy",
        "fullName",
        "pickupLocation",
        "specialRequests",
        "tourDate",
      ].sort(),
    );
    expect(errors.additionalNotes).toBeUndefined();
  });

  it("rejects past dates", () => {
    const errors = validateBookingForm({ ...VALID_FORM, tourDate: "2026-12-01" }, TODAY);
    expect(errors.tourDate).toBe("Please choose today or a future date.");
  });

  it("rejects malformed contact numbers and emails", () => {
    const errors = validateBookingForm(
      { ...VALID_FORM, contactNumber: "call me", email: "juan@" },
      TODAY,
    );
    expect(errors.contactNumber).toBeDefined();
    expect(errors.email).toBeDefined();
  });

  it("accepts international number formats", () => {
    const errors = validateBookingForm(
      { ...VALID_FORM, contactNumber: "+63 (917) 123-4567" },
      TODAY,
    );
    expect(errors.contactNumber).toBeUndefined();
  });
});
