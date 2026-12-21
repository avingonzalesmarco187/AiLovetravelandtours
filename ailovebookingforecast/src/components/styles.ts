/*
  Shared styles for the AiLove System. Small buttons and notices are reused from the AiLove Command Center
  dashboard.
*/
export {
  DANGER_BUTTON,
  ICON_BUTTON,
  NOTICE_ERROR,
  NOTICE_SUCCESS,
  SMALL_BUTTON,
} from "@admin/components/adminStyles";

export const PANEL = "rounded-2xl border border-gold/40 bg-[#14120e] p-4 sm:p-5";

export const PANEL_TITLE = "font-sans text-lg font-semibold text-cream";

export const TABLE =
  "w-full border-collapse text-left text-sm [&_td]:border-b [&_td]:border-white/6 [&_td]:px-3 [&_td]:py-3 [&_td]:align-middle [&_th]:border-b [&_th]:border-white/8 [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-[0.68rem] [&_th]:font-semibold [&_th]:tracking-wide [&_th]:text-muted [&_th]:uppercase";

export const INPUT =
  "h-10 w-full rounded-lg border border-transparent bg-[#0d0c09] px-3 text-sm text-cream [color-scheme:dark] placeholder:text-muted/60 focus:border-gold/60 focus:outline-none focus:ring-2 focus:ring-gold/20";

export const SELECT = `${INPUT} field-select !h-10`;

export const LABEL = "mb-1 block text-xs text-muted";

export const PRIMARY_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-linear-135 from-gold-soft to-gold px-6 text-sm font-semibold text-ink transition-[filter,scale] hover:brightness-110 duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

export const SEGMENT =
  "inline-flex rounded-full border border-gold/30 bg-[#0f0e0b] p-1 text-sm font-medium [&>button]:rounded-full [&>button]:px-5 [&>button]:py-1.5 [&>button]:text-parchment [&>button]:transition-colors [&>button:hover]:text-gold [&>button[aria-pressed=true]]:bg-linear-135 [&>button[aria-pressed=true]]:from-gold-soft [&>button[aria-pressed=true]]:to-gold [&>button[aria-pressed=true]]:font-semibold [&>button[aria-pressed=true]]:text-ink";

/* Dark pill button, as in Edit, Voucher and Back. */
export const DARK_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#1d1a14] px-6 text-sm font-semibold text-cream transition-colors hover:bg-[#28241b] hover:text-gold disabled:pointer-events-none disabled:opacity-50";

/* Outlined gold pill button, as in Print schedule and Export list. */
export const OUTLINE_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-gold/40 px-6 text-sm font-semibold text-cream transition-colors hover:border-gold hover:text-gold disabled:pointer-events-none disabled:opacity-50";

/* Small uppercase label above a figure. */
export const STAT_LABEL = "text-[0.68rem] font-semibold tracking-wide text-muted uppercase";
