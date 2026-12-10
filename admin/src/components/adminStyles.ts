/* Common styles for the dashboard panels and small buttons. */

export const ADMIN_PANEL =
  "rounded-3xl border border-gold/20 bg-ink-2/80 p-5 shadow-[0_20px_60px_rgb(0_0_0/0.4)] sm:p-6";

export const SMALL_BUTTON =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-gold/40 px-4 text-xs font-semibold text-gold transition-colors hover:border-gold hover:bg-gold/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50";

export const DANGER_BUTTON =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-danger/50 px-4 text-xs font-semibold text-danger transition-colors hover:border-danger hover:bg-danger/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:pointer-events-none disabled:opacity-50";

export const ICON_BUTTON =
  "grid size-9 place-items-center rounded-full border border-white/15 text-sm text-parchment transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-30";

export const NOTICE_SUCCESS =
  "rounded-2xl border border-success/40 bg-success/10 px-4 py-3 text-sm text-cream";

export const NOTICE_ERROR =
  "rounded-2xl border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-cream";
