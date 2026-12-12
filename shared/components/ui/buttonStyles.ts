/* Shared styles for AppButton and AppLinkButton. */

export type ButtonVariant = "primary" | "outline" | "light";
export type ButtonSize = "sm" | "md" | "lg";

export const BUTTON_BASE =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border font-semibold tracking-wide transition-[translate,scale,box-shadow,background-color,border-color,color] duration-200 ease-out select-none hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] active:duration-75 disabled:pointer-events-none disabled:opacity-60";

export const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-linear-135 from-gold-soft via-gold to-gold-dark text-ink shadow-[0_8px_32px_rgb(212_175_55/0.28)] hover:shadow-[0_16px_40px_rgb(212_175_55/0.45)]",
  outline: "border-gold/55 bg-transparent text-gold hover:border-gold hover:bg-gold/12",
  light: "border-white/40 bg-white/5 text-white hover:border-gold hover:text-gold",
};

export const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: "h-10 px-6 text-sm",
  md: "h-12 px-8 text-sm",
  lg: "h-14 px-10 text-base",
};

/* Light sweep across gold buttons on hover. */
export const BUTTON_SHINE =
  "pointer-events-none absolute inset-0 -left-full bg-linear-105 from-transparent from-30% via-white/35 to-transparent to-70% transition-[left] duration-700 ease-luxe group-hover/btn:left-full";
