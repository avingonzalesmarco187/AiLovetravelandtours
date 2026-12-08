import type { AnchorHTMLAttributes } from "react";
import { cx } from "@/lib/classnames";
import {
  BUTTON_BASE,
  BUTTON_SHINE,
  BUTTON_SIZE,
  BUTTON_VARIANT,
} from "@/presentation/components/ui/buttonStyles";

export const PACKAGES_SECTION_ID = "packages";

export type JumpToPackagesButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  size?: "md" | "lg";
};

/** Gold button that smoothly scrolls down to the package cards. */
export function JumpToPackagesButton({
  size = "md",
  className,
  children,
  ...props
}: JumpToPackagesButtonProps) {
  return (
    <a
      href={`#${PACKAGES_SECTION_ID}`}
      className={cx(BUTTON_BASE, BUTTON_VARIANT.primary, BUTTON_SIZE[size], className)}
      {...props}
    >
      {children}
      <span aria-hidden className={BUTTON_SHINE} />
    </a>
  );
}
