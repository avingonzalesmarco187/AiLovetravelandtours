/* Groups of tour packages for the filter chips, decided from the duration text. */
export type PackageCategory = "full-day" | "half-day" | "evening";

export function packageCategory(duration: string): PackageCategory {
  if (/half/i.test(duration)) return "half-day";
  if (/evening|sunrise|sunset|night|dawn/i.test(duration)) return "evening";
  return "full-day";
}

/* The start of a pick-up window, for example 8:00 AM from "8:00 AM – 8:30 AM". */
export function pickupStart(pickupWindow: string): string {
  return pickupWindow.split(/\s*[–—-]\s*/)[0]?.trim() ?? "";
}

/* A copy of the list with one item moved from one position to another. */
export function moveItem<TItem>(items: readonly TItem[], from: number, to: number): TItem[] {
  const next = [...items];
  if (from < 0 || from >= next.length || to < 0 || to >= next.length) return next;
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}
