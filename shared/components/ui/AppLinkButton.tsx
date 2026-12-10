import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import { cx } from "@shared/lib/classnames";
import {
  BUTTON_BASE,
  BUTTON_SHINE,
  BUTTON_SIZE,
  BUTTON_VARIANT,
  type ButtonSize,
  type ButtonVariant,
} from "./buttonStyles";

export type AppLinkButtonProps = LinkProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  trailing?: ReactNode;
};

/* Link styled like AppButton. Use this for going somewhere, AppButton for doing something. */
export function AppLinkButton({
  className,
  variant = "primary",
  size = "md",
  trailing,
  children,
  ...props
}: AppLinkButtonProps) {
  return (
    <Link
      className={cx(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], className)}
      {...props}
    >
      {children}
      {trailing}
      {variant === "primary" && <span aria-hidden className={BUTTON_SHINE} />}
    </Link>
  );
}
