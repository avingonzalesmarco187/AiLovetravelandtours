import { type ReactNode, useId } from "react";
import { cx } from "@shared/lib/classnames";
import { CC_FIELD_LABEL, CC_INPUT, CC_INPUT_INVALID } from "./ccStyles";

export interface CcFieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (field: { id: string; inputClass: string; describedBy?: string }) => ReactNode;
}

/* A label above its input, with an optional error or hint below. */
export function CcField({ label, error, hint, className, children }: CcFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={id} className={CC_FIELD_LABEL}>
        {label}
      </label>
      {children({
        id,
        inputClass: cx(CC_INPUT, error && CC_INPUT_INVALID),
        describedBy: error || hint ? messageId : undefined,
      })}
      {error ? (
        <p id={messageId} role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="mt-1 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/* A titled group of fields inside an editor, for example BASICS. */
export function CcSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-gold/10 py-4 first:pt-0 last:border-b-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-[0.68rem] font-semibold tracking-[0.18em] text-gold-muted uppercase">
          {title}
        </h3>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
