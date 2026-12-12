import * as React from "react";
import { cx } from "@shared/lib/classnames";
import {
  BUTTON_BASE,
  BUTTON_SHINE,
  BUTTON_SIZE,
  BUTTON_VARIANT,
  type ButtonSize,
  type ButtonVariant,
} from "./buttonStyles";

export type AppButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
};

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      leading,
      trailing,
      type = "button",
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={cx(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], className)}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          /* Wrapped in a span so the gap still applies when leading is plain text, such as "+". */
          leading && <span className="inline-flex">{leading}</span>
        )}
        {children}
        {trailing && <span className="inline-flex">{trailing}</span>}
        {variant === "primary" && <span aria-hidden className={BUTTON_SHINE} />}
      </button>
    );
  },
);
AppButton.displayName = "AppButton";
