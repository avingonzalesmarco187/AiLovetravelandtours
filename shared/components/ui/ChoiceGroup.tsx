import { useId } from "react";
import { cx } from "@shared/lib/classnames";
import { FIELD_LABEL } from "./FormField";

export interface ChoiceGroupProps<T extends string> {
  legend: string;
  name: string;
  options: readonly T[];
  value: T | "";
  onChange: (value: T) => void;
  error?: string;
  isRequired?: boolean;
  className?: string;
  /* Overrides the label style, for example for a question written as a full sentence. */
  legendClassName?: string;
}

/* Row of pill-shaped radio buttons, such as Viber / WhatsApp or Yes / No. */
export function ChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  isRequired = false,
  className,
  legendClassName = FIELD_LABEL,
}: ChoiceGroupProps<T>) {
  const errorId = useId();

  return (
    <fieldset
      data-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      className={cx("flex min-w-0 flex-col gap-2", className)}
    >
      <legend className={cx(legendClassName, "mb-2")}>
        {legend} {isRequired && <span className="text-danger">*</span>}
      </legend>
      <div className="flex flex-wrap gap-4">
        {options.map((option) => (
          <label key={option} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span
              className={cx(
                "inline-block rounded-full border px-6 py-2 text-sm text-text transition-all duration-150 peer-checked:border-gold peer-checked:bg-linear-135 peer-checked:from-gold-light peer-checked:to-gold peer-checked:font-semibold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold",
                error ? "border-danger/70" : "border-gold/35",
              )}
            >
              {option}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <span id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </fieldset>
  );
}
