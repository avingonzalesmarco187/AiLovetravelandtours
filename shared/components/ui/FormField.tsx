import { type ReactNode, useId } from "react";
import { cx } from "@shared/lib/classnames";

export const FIELD_INPUT =
  "w-full rounded-xl border bg-ink/65 px-4 py-2 text-sm leading-8 text-cream transition-[border-color,box-shadow] duration-300 [color-scheme:dark] placeholder:text-muted/60 focus:border-gold focus:shadow-[0_0_0_3px_rgb(212_175_55/0.18)] focus:outline-none";

/* Add to FIELD_INPUT on a select so it's as tall as the text boxes. */
export const FIELD_SELECT = "field-select";

export const FIELD_TEXTAREA = "min-h-24 resize-y py-3 leading-6";

export const FIELD_LABEL = "text-xs font-semibold tracking-[0.08em] text-gold-light uppercase";

export const FIELD_INVALID = "border-danger shadow-[0_0_0_3px_rgb(227_93_93/0.15)]";

export interface FormFieldProps {
  label: string;
  error?: string;
  /* Little help text under the input. */
  hint?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
  className?: string;
  /* Renders the input. Gets the ids it needs to link up the label and error. */
  children: (field: { id: string; errorId: string; invalidClass: string }) => ReactNode;
}

/* Label, input and error message with the aria ids wired together. */
export function FormField({
  label,
  error,
  hint,
  isRequired = false,
  isFullWidth = false,
  className,
  children,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const invalidClass = error ? FIELD_INVALID : "border-gold/28";

  return (
    <div className={cx("flex min-w-0 flex-col gap-2", isFullWidth && "sm:col-span-2", className)}>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}{" "}
        {isRequired ? (
          <span className="text-danger">*</span>
        ) : (
          <span className="font-normal text-muted normal-case">(optional)</span>
        )}
      </label>
      {children({ id, errorId, invalidClass })}
      {hint && <span className="text-xs text-muted">{hint}</span>}
      {error && (
        <span id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
