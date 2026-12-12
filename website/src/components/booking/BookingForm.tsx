import { type FormEvent, useRef } from "react";
import {
  AGREEMENT_OPTIONS,
  type BookingErrors,
  type BookingFormValues,
  CONTACT_METHODS,
  ISSUED_EQUIPMENT,
  RENTAL_ADD_ONS,
  YES_NO,
} from "@website/domain/entities/Booking";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { cx } from "@shared/lib/classnames";
import { AppButton } from "@shared/components/ui/AppButton";
import { CHECKBOX_INPUT, CHECKBOX_TILE, CheckboxGroup } from "@shared/components/ui/CheckboxGroup";
import { ChoiceGroup } from "@shared/components/ui/ChoiceGroup";
import { FIELD_INPUT, FIELD_TEXTAREA, FormField } from "@shared/components/ui/FormField";
import type { BookingFormActions } from "@website/hooks/useBookingForm";
import { BookingFormSection } from "./BookingFormSection";
import { BookingFormTerms } from "./BookingFormTerms";
import { GuestRows } from "./GuestRows";
import { TourBookingRows } from "./TourBookingRows";

export interface BookingFormProps {
  values: BookingFormValues;
  errors: BookingErrors;
  catalogue: readonly TourPackage[];
  /* Private tours only, used when the form is opened from a private tour card. */
  isPrivateOnly?: boolean;
  /* Text for each tour in the dropdown. See TourBookingRows. */
  tourOptionLabel?: (tour: TourPackage) => string;
  actions: BookingFormActions;
  isSubmitting: boolean;
  /* Validates and submits the form. Returns false if errors remain. */
  onSubmit: () => boolean;
  onCancel: () => void;
}

type TextInputField = "email" | "contactNumber" | "otherEquipmentDetails";

type TextAreaField =
  | "pickupLocation"
  | "foodAllergy"
  | "specialRequests"
  | "emergencyContact"
  | "additionalNotes"
  | "equipmentRemarks";

interface TextInputConfig {
  field: TextInputField;
  label: string;
  type: "text" | "tel" | "email";
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
}

interface TextAreaConfig {
  field: TextAreaField;
  label: string;
  isRequired?: boolean;
}

const CONFIRMATION_LEGEND = "text-sm leading-6 font-semibold text-cream";

/* Scrolls to the first field with an error and focuses it. */
function _focusFirstError(form: HTMLFormElement | null) {
  const target = form?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]');
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  const focusable = target.matches("input, select, textarea")
    ? target
    : target.querySelector<HTMLElement>("input");
  focusable?.focus({ preventScroll: true });
}

/* All booking form fields. This component holds no state; the parent owns the values and errors. */
export function BookingForm({
  values,
  errors,
  catalogue,
  isPrivateOnly = false,
  tourOptionLabel,
  actions,
  isSubmitting,
  onSubmit,
  onCancel,
}: BookingFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    /* Waits one frame so the error messages are rendered before scrolling to them. */
    if (!onSubmit()) requestAnimationFrame(() => _focusFirstError(formRef.current));
  };

  const _renderTextInput = ({
    field,
    label,
    type,
    autoComplete,
    placeholder,
    hint,
    isRequired = false,
    isFullWidth = false,
  }: TextInputConfig) => (
    <FormField
      label={label}
      error={errors[field]}
      hint={hint}
      isRequired={isRequired}
      isFullWidth={isFullWidth}
    >
      {({ id, errorId, invalidClass }) => (
        <input
          id={id}
          name={field}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={values[field]}
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? errorId : undefined}
          onChange={(event) => actions.setField(field, event.target.value)}
          className={cx(FIELD_INPUT, invalidClass)}
        />
      )}
    </FormField>
  );

  const _renderTextArea = ({ field, label, isRequired = false }: TextAreaConfig) => (
    <FormField label={label} error={errors[field]} isRequired={isRequired} isFullWidth>
      {({ id, errorId, invalidClass }) => (
        <textarea
          id={id}
          name={field}
          rows={3}
          value={values[field]}
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? errorId : undefined}
          onChange={(event) => actions.setField(field, event.target.value)}
          className={cx(FIELD_INPUT, FIELD_TEXTAREA, invalidClass)}
        />
      )}
    </FormField>
  );

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <BookingFormSection title="Guest Information">
        <div className="flex flex-col gap-6">
          {_renderTextInput({
            field: "email",
            label: "Guest Email Address (for Booking Confirmation)",
            type: "email",
            autoComplete: "email",
            hint: "Please provide a valid email address where we can send your booking confirmation and reference number.",
            isRequired: true,
          })}
          <GuestRows
            guests={values.guests}
            errors={errors}
            onChange={actions.setGuest}
            onAdd={actions.addGuest}
            onRemove={actions.removeGuest}
          />
        </div>
      </BookingFormSection>

      <BookingFormSection title="Contact & Tour Details">
        <div className="grid gap-6 sm:grid-cols-2">
          {_renderTextInput({
            field: "contactNumber",
            label: "Mobile / Phone Number",
            type: "tel",
            autoComplete: "tel",
            placeholder: "Enter mobile number",
            isRequired: true,
          })}
          <ChoiceGroup
            legend="Preferred Contact Method"
            name="contactMethod"
            options={CONTACT_METHODS}
            value={values.contactMethod}
            onChange={(method) => actions.setField("contactMethod", method)}
            error={errors.contactMethod}
            isRequired
          />
          <div className="sm:col-span-2">
            <TourBookingRows
              lines={values.tours}
              catalogue={catalogue}
              isPrivateOnly={isPrivateOnly}
              tourOptionLabel={tourOptionLabel}
              errors={errors}
              onChange={actions.setTourLine}
              onAdd={actions.addTourLine}
              onRemove={actions.removeTourLine}
            />
          </div>
          {_renderTextArea({
            field: "pickupLocation",
            label: "Pickup Location / Hotel and Room Number",
            isRequired: true,
          })}
        </div>
      </BookingFormSection>

      <BookingFormSection title="Special Requirements">
        <div className="grid gap-6 sm:grid-cols-2">
          {_renderTextArea({ field: "foodAllergy", label: "Food Allergy / Dietary Requirements" })}
          {_renderTextArea({ field: "specialRequests", label: "Special Request" })}
        </div>
      </BookingFormSection>

      <BookingFormSection title="Complimentary Equipment & Rental Add-ons">
        <div className="flex flex-col gap-6">
          <ChoiceGroup
            legend="Mask and Snorkel (Complimentary)"
            name="maskAndSnorkel"
            options={YES_NO}
            value={values.maskAndSnorkel}
            onChange={(answer) => actions.setField("maskAndSnorkel", answer)}
            error={errors.maskAndSnorkel}
            isRequired
          />
          <hr className="border-gold/15" />
          <CheckboxGroup
            legend="Equipment & Rental Add-ons"
            name="rentalAddOns"
            options={RENTAL_ADD_ONS}
            values={values.rentalAddOns}
            onChange={(addOns) => actions.setField("rentalAddOns", addOns)}
          />
        </div>
      </BookingFormSection>

      <BookingFormSection title="Additional Information">
        <div className="grid gap-6 sm:grid-cols-2">
          {_renderTextArea({
            field: "emergencyContact",
            label: "Emergency Contact Name and Contact Number",
          })}
          {_renderTextArea({ field: "additionalNotes", label: "Additional Notes" })}
        </div>
      </BookingFormSection>

      <BookingFormSection title="Terms and Conditions">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <BookingFormTerms />
          </div>
          <CheckboxGroup
            legend="Equipment Issued"
            name="equipmentIssued"
            options={ISSUED_EQUIPMENT}
            values={values.equipmentIssued}
            onChange={(items) => actions.setField("equipmentIssued", items)}
            className="sm:col-span-2"
          />
          {_renderTextInput({
            field: "otherEquipmentDetails",
            label: "Other Equipment Details",
            type: "text",
            isFullWidth: true,
          })}
          {_renderTextArea({ field: "equipmentRemarks", label: "Remarks / Equipment Condition" })}
          <ChoiceGroup
            legend="Equipment Acknowledgement"
            name="equipmentAcknowledgement"
            options={AGREEMENT_OPTIONS}
            value={values.equipmentAcknowledgement}
            onChange={(answer) => actions.setField("equipmentAcknowledgement", answer)}
            error={errors.equipmentAcknowledgement}
            isRequired
            className="sm:col-span-2"
          />
          <div
            data-invalid={errors.hasAgreedToTerms ? true : undefined}
            className="flex flex-col gap-2 sm:col-span-2"
          >
            <label className={cx(CHECKBOX_TILE, errors.hasAgreedToTerms && "border-danger/70")}>
              <input
                type="checkbox"
                name="hasAgreedToTerms"
                checked={values.hasAgreedToTerms}
                aria-invalid={Boolean(errors.hasAgreedToTerms)}
                onChange={(event) => actions.setField("hasAgreedToTerms", event.target.checked)}
                className={CHECKBOX_INPUT}
              />
              <span>
                I have read and agree to the Terms and Conditions of AiLove Travel &amp; Tours.{" "}
                <span className="text-danger">*</span>
              </span>
            </label>
            {errors.hasAgreedToTerms && (
              <span role="alert" className="text-xs text-danger">
                {errors.hasAgreedToTerms}
              </span>
            )}
          </div>
        </div>
      </BookingFormSection>

      <BookingFormSection title="Confirmation">
        <ChoiceGroup
          legend="I confirm that the information provided above is accurate and may be used to arrange my tour services."
          legendClassName={CONFIRMATION_LEGEND}
          name="isInformationConfirmed"
          options={YES_NO}
          value={values.isInformationConfirmed}
          onChange={(answer) => actions.setField("isInformationConfirmed", answer)}
          error={errors.isInformationConfirmed}
          isRequired
        />
      </BookingFormSection>

      <div>
        <div className="flex flex-wrap gap-4">
          <AppButton type="submit" loading={isSubmitting} className="min-w-48 flex-1">
            {isSubmitting ? "Sending…" : "Confirm Booking"}
          </AppButton>
          <AppButton variant="outline" onClick={onCancel} className="min-w-48 flex-1">
            Cancel
          </AppButton>
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          🔒 Your details are sent securely to our booking team. We&apos;ll contact you shortly via
          your preferred method to confirm.
        </p>
      </div>
    </form>
  );
}
