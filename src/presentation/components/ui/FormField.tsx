import { type ReactNode, useId } from "react";
import { cx } from "@/lib/classnames";

export const FIELD_INPUT =
  "w-full rounded-xl border bg-ink/65 px-4 py-2 text-sm leading-8 text-cream transition-[border-color,box-shadow] duration-300 [color-scheme:dark] placeholder:text-muted/60 focus:border-gold focus:shadow-[0_0_0_3px_rgb(212_175_55/0.18)] focus:outline-none";

export interface FormFieldProps {
  label: string;
  error?: string;
  isRequired?: boolean;
  isFullWidth?: boolean;
  /** Renders the input. Receives the ids to wire up label and error message. */
  children: (field: { id: string; errorId: string; invalidClass: string }) => ReactNode;
}

/** Label + input + error message, with accessible ids wired together. */
export function FormField({
  label,
  error,
  isRequired = false,
  isFullWidth = false,
  children,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const invalidClass = error
    ? "border-danger shadow-[0_0_0_3px_rgb(227_93_93/0.15)]"
    : "border-gold/28";

  return (
    <div className={cx("flex flex-col gap-2", isFullWidth && "sm:col-span-2")}>
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-[0.08em] text-gold-light uppercase"
      >
        {label}{" "}
        {isRequired ? (
          <span className="text-danger">*</span>
        ) : (
          <span className="font-normal text-muted normal-case">(optional)</span>
        )}
      </label>
      {children({ id, errorId, invalidClass })}
      {error && (
        <span id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
