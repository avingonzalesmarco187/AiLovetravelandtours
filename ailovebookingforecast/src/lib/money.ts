/*
  Peso amounts. The database stores amounts with 2 decimals and handles the booking calculations.
  These helpers only total rows for summaries and format numbers for display, rounding to whole
  centavos to avoid floating-point noise.
*/

export function roundCentavos(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function sumAmounts(amounts: readonly number[]): number {
  return roundCentavos(amounts.reduce((total, amount) => total + amount, 0));
}

const PESO = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const PESO_WHOLE = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 });

/* Formats as ₱1,234.50, or −₱100.00 for negative amounts. */
export function formatMoney(amount: number): string {
  const rounded = roundCentavos(amount);
  const text = `₱${PESO.format(Math.abs(rounded))}`;
  return rounded < 0 ? `−${text}` : text;
}

/* Formats as ₱12,346, for chart axes and compact cards. */
export function formatMoneyShort(amount: number): string {
  const rounded = Math.round(amount);
  const text = `₱${PESO_WHOLE.format(Math.abs(rounded))}`;
  return rounded < 0 ? `−${text}` : text;
}

/*
  Parses an amount typed into a form. Accepts digits with up to 2 decimals, commas and a leading ₱.
  Returns null for anything else.
*/
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[₱,\s]/g, "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Number(cleaned);
}
