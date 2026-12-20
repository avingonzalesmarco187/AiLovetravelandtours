/*
  Shared styles for the AiLove System. Small buttons and notices are reused from the Web Admin
  dashboard.
*/
export {
  DANGER_BUTTON,
  ICON_BUTTON,
  NOTICE_ERROR,
  NOTICE_SUCCESS,
  SMALL_BUTTON,
} from "@admin/components/adminStyles";

export const PANEL =
  "rounded-2xl border border-gold/15 bg-ink-2/90 p-4 shadow-[0_12px_40px_rgb(0_0_0/0.35)] sm:p-5";

export const PANEL_TITLE = "font-serif text-lg text-cream";

/* White sheet used for reports and vouchers, so they look the same on screen and on paper. */
export const PAPER =
  "mx-auto w-full max-w-[210mm] rounded-lg bg-white p-6 text-[13px] leading-relaxed text-zinc-900 shadow-[0_20px_60px_rgb(0_0_0/0.5)] sm:p-10 print:max-w-none print:rounded-none print:p-0 print:shadow-none";

export const PAPER_TABLE =
  "w-full border-collapse text-left text-[12px] [&_td]:border-b [&_td]:border-zinc-200 [&_td]:px-2 [&_td]:py-1.5 [&_td]:align-top [&_th]:border-b-2 [&_th]:border-zinc-800 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-wide [&_th]:uppercase";

export const TABLE =
  "w-full border-collapse text-left text-sm [&_td]:border-b [&_td]:border-white/6 [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top [&_th]:border-b [&_th]:border-gold/20 [&_th]:px-3 [&_th]:py-2 [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-gold-light [&_th]:uppercase";

export const INPUT =
  "h-10 w-full rounded-lg border border-gold/25 bg-ink/70 px-3 text-sm text-cream [color-scheme:dark] placeholder:text-muted/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20";

export const SELECT = `${INPUT} field-select !h-10`;

export const LABEL = "mb-1 block text-xs font-semibold tracking-wide text-gold-light uppercase";

export const PRIMARY_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-ink transition-[background-color,scale] duration-150 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

export const SEGMENT =
  "inline-flex rounded-full border border-gold/25 p-0.5 text-xs font-semibold [&>button]:rounded-full [&>button]:px-3 [&>button]:py-1.5 [&>button]:text-parchment [&>button]:transition-colors [&>button:hover]:text-gold [&>button[aria-pressed=true]]:bg-gold [&>button[aria-pressed=true]]:text-ink";
