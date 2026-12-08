import type { FormEvent } from "react";
import {
  type BookingErrors,
  type BookingField,
  type BookingFormValues,
  CONTACT_METHODS,
} from "@/domain/entities/Booking";
import { cx } from "@/lib/classnames";
import { todayIsoDate } from "@/lib/todayIsoDate";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { FIELD_INPUT, FormField } from "@/presentation/components/ui/FormField";

export interface BookingFormProps {
  values: BookingFormValues;
  errors: BookingErrors;
  isSubmitting: boolean;
  onChange: (field: BookingField, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

type TextField = Exclude<BookingField, "contactMethod" | "additionalNotes">;

interface TextFieldConfig {
  field: TextField;
  label: string;
  type: "text" | "tel" | "email" | "date";
  autoComplete?: string;
  isFullWidth?: boolean;
}

const TEXT_FIELDS_BEFORE_METHOD: TextFieldConfig[] = [
  { field: "fullName", label: "Full Name", type: "text", autoComplete: "name" },
  { field: "contactNumber", label: "Contact Number", type: "tel", autoComplete: "tel" },
];

const TEXT_FIELDS_AFTER_METHOD: TextFieldConfig[] = [
  { field: "email", label: "Email Address", type: "email", autoComplete: "email" },
  { field: "tourDate", label: "Date of Tour", type: "date" },
  { field: "pickupLocation", label: "Pickup Location / Hotel", type: "text" },
  { field: "foodAllergy", label: "Food Allergy", type: "text" },
  { field: "specialRequests", label: "Special Requests", type: "text", isFullWidth: true },
];

/** The guest-details part of the booking modal. Holds no state: the parent owns values and errors. */
export function BookingForm({
  values,
  errors,
  isSubmitting,
  onChange,
  onSubmit,
  onCancel,
}: BookingFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const _renderTextField = ({ field, label, type, autoComplete, isFullWidth }: TextFieldConfig) => (
    <FormField key={field} label={label} error={errors[field]} isRequired isFullWidth={isFullWidth}>
      {({ id, errorId, invalidClass }) => (
        <input
          id={id}
          name={field}
          type={type}
          autoComplete={autoComplete}
          min={type === "date" ? todayIsoDate() : undefined}
          value={values[field]}
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? errorId : undefined}
          onChange={(event) => onChange(field, event.target.value)}
          className={cx(FIELD_INPUT, invalidClass)}
        />
      )}
    </FormField>
  );

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXT_FIELDS_BEFORE_METHOD.map(_renderTextField)}

        <fieldset className="flex flex-col gap-2 sm:col-span-2">
          <legend className="mb-2 text-xs font-semibold tracking-[0.08em] text-gold-light uppercase">
            Preferred Contact Method <span className="text-danger">*</span>
          </legend>
          <div className="flex flex-wrap gap-4">
            {CONTACT_METHODS.map((method) => (
              <label key={method} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="contactMethod"
                  value={method}
                  checked={values.contactMethod === method}
                  onChange={() => onChange("contactMethod", method)}
                  className="peer absolute inset-0 cursor-pointer opacity-0"
                />
                <span className="inline-block rounded-full border border-gold/35 px-6 py-2 text-sm text-text transition-all duration-300 peer-checked:border-gold peer-checked:bg-linear-135 peer-checked:from-gold-light peer-checked:to-gold peer-checked:font-semibold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold">
                  {method}
                </span>
              </label>
            ))}
          </div>
          {errors.contactMethod && (
            <span role="alert" className="text-xs text-danger">
              {errors.contactMethod}
            </span>
          )}
        </fieldset>

        {TEXT_FIELDS_AFTER_METHOD.map(_renderTextField)}

        <FormField label="Additional Notes" isFullWidth>
          {({ id }) => (
            <textarea
              id={id}
              name="additionalNotes"
              rows={3}
              value={values.additionalNotes}
              onChange={(event) => onChange("additionalNotes", event.target.value)}
              className={cx(FIELD_INPUT, "min-h-24 resize-y border-gold/28")}
            />
          )}
        </FormField>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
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
    </form>
  );
}
