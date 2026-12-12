import { describe, expect, it } from "vitest";
import { type BookingFormValues, createEmptyBookingForm } from "@website/domain/entities/Booking";
import { hasErrors, validateBookingForm } from "./validateBookingForm";

const TODAY = "2026-12-08";

const VALID_FORM: BookingFormValues = {
  ...createEmptyBookingForm({ guest: "g1", tour: "t1" }, "coron-a"),
  email: "juan@example.com",
  guests: [
    { id: "g1", name: "Juan Dela Cruz", age: "32", gender: "Male", nationality: "Filipino" },
  ],
  contactNumber: "0917 123 4567",
  contactMethod: "Viber",
  tours: [{ id: "t1", tourDate: "2026-12-20", tourId: "coron-a", bookingType: "Joiners" }],
  pickupLocation: "GMG Hotel, Room 204",
  maskAndSnorkel: "Yes",
  equipmentAcknowledgement: "Agree",
  hasAgreedToTerms: true,
  isInformationConfirmed: "Yes",
};

describe("validateBookingForm", () => {
  it("accepts a complete form", () => {
    expect(validateBookingForm(VALID_FORM, TODAY)).toEqual({});
    expect(hasErrors(validateBookingForm(VALID_FORM, TODAY))).toBe(false);
  });

  it("allows booking for today", () => {
    const tours = [{ ...VALID_FORM.tours[0]!, tourDate: TODAY }];
    expect(validateBookingForm({ ...VALID_FORM, tours }, TODAY)).toEqual({});
  });

  it("flags every required field when the form is blank", () => {
    const blank = createEmptyBookingForm({ guest: "g1", tour: "t1" }, "");
    expect(Object.keys(validateBookingForm(blank, TODAY)).sort()).toEqual(
      [
        "email",
        "guests.0.name",
        "contactNumber",
        "contactMethod",
        "tours.0.tourDate",
        "tours.0.tourId",
        "tours.0.bookingType",
        "pickupLocation",
        "maskAndSnorkel",
        "equipmentAcknowledgement",
        "hasAgreedToTerms",
        "isInformationConfirmed",
      ].sort(),
    );
  });

  it("checks every guest and tour row", () => {
    const errors = validateBookingForm(
      {
        ...VALID_FORM,
        guests: [
          ...VALID_FORM.guests,
          { id: "g2", name: "", age: "abc", gender: "", nationality: "" },
        ],
        tours: [
          ...VALID_FORM.tours,
          { id: "t2", tourDate: "2026-12-01", tourId: "coron-b", bookingType: "Private" },
        ],
      },
      TODAY,
    );
    expect(errors["guests.1.name"]).toBeDefined();
    expect(errors["guests.1.age"]).toBe("Please enter a valid age.");
    expect(errors["tours.1.tourDate"]).toBe("Please choose today or a future date.");
    expect(errors["guests.0.name"]).toBeUndefined();
  });

  it("requires at least one guest", () => {
    expect(validateBookingForm({ ...VALID_FORM, guests: [] }, TODAY).guests).toBeDefined();
  });

  it("blocks the booking when the guest disagrees or says the details are not accurate", () => {
    const errors = validateBookingForm(
      { ...VALID_FORM, equipmentAcknowledgement: "Disagree", isInformationConfirmed: "No" },
      TODAY,
    );
    expect(errors.equipmentAcknowledgement).toBeDefined();
    expect(errors.isInformationConfirmed).toBeDefined();
  });

  it("rejects malformed contact numbers and emails, accepts international formats", () => {
    const bad = validateBookingForm(
      { ...VALID_FORM, contactNumber: "call me", email: "juan@" },
      TODAY,
    );
    expect(bad.contactNumber).toBeDefined();
    expect(bad.email).toBeDefined();
    expect(
      validateBookingForm({ ...VALID_FORM, contactNumber: "+63 (917) 123-4567" }, TODAY)
        .contactNumber,
    ).toBeUndefined();
  });
});
