/* Shared styles for the AiLove Command Center. */

export const CC_CARD = "rounded-2xl border border-gold/20 bg-[#110f0c]";

/* Small uppercase gold label above a group of fields, for example BASICS. */
export const CC_SECTION_LABEL =
  "text-[0.68rem] font-semibold tracking-[0.18em] text-gold-muted uppercase";

/* Small uppercase grey label above a number, for example PACKAGES. */
export const CC_STAT_LABEL = "text-[0.68rem] font-semibold tracking-[0.16em] text-muted uppercase";

export const CC_FIELD_LABEL = "mb-1.5 block text-xs text-muted";

export const CC_INPUT =
  "min-h-11 w-full rounded-xl border border-[#33301f] bg-[#0b0a08] px-3.5 py-2 text-sm text-cream [color-scheme:dark] placeholder:text-muted/60 transition-[border-color,box-shadow] focus:border-gold focus:shadow-[0_0_0_3px_rgb(212_175_55/0.18)] focus:outline-none";

export const CC_INPUT_INVALID = "border-danger";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50";

export const CC_PRIMARY = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-linear-135 from-gold-soft via-gold to-gold-dark px-6 text-sm font-semibold text-ink shadow-[0_8px_28px_rgb(212_175_55/0.28)] transition-[translate,box-shadow] hover:-translate-y-0.5 ${FOCUS}`;

export const CC_OUTLINE = `inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gold/50 px-5 text-sm font-semibold text-gold-light transition-colors hover:border-gold hover:bg-gold/10 ${FOCUS}`;

/* Dark pill for neutral actions such as Cancel. */
export const CC_GHOST = `inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#14120e] px-5 text-sm font-semibold text-cream transition-colors hover:border-gold/50 ${FOCUS}`;

export const CC_DANGER = `inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#b3261e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#c92d24] ${FOCUS}`;

/* Square button with a single icon or arrow. */
export const CC_ICON_BUTTON = `grid size-9 flex-none place-items-center rounded-lg border border-[#33301f] text-gold transition-colors hover:border-gold/60 hover:bg-gold/8 ${FOCUS}`;

/* Text-only action in a table row, such as Edit. */
export const CC_TEXT_ACTION = `rounded-md px-1.5 py-1 text-sm font-semibold text-gold transition-colors hover:text-gold-light ${FOCUS}`;

export const CC_CHIP = `inline-flex h-8 flex-none items-center rounded-full px-4 text-xs font-medium whitespace-nowrap transition-colors ${FOCUS}`;
export const CC_CHIP_ACTIVE = "bg-gold text-ink font-semibold";
export const CC_CHIP_IDLE = "bg-[#1d1a14] text-parchment hover:bg-[#262218]";

/* Red pill on packages with a badge, for example BEST SELLER. */
export const CC_BADGE =
  "inline-flex items-center rounded-full bg-linear-135 from-[#c0161f] to-[#8a0d14] px-2.5 py-0.5 text-[0.6rem] font-bold tracking-[0.08em] text-white uppercase";
