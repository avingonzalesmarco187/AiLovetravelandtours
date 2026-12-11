/*
  Peso amounts. The database stores amounts with 2 decimals and does the booking calculations. These
  helpers only add up rows for summaries and format numbers for display, rounding to whole centavos
  so floating point never shows ₱0.30000000000000004.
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

/* ₱1,234.50, or −₱100.00 for negative amounts. */
export function formatMoney(amount: number): string {
  const rounded = roundCentavos(amount);
  const text = `₱${PESO.format(Math.abs(rounded))}`;
  return rounded < 0 ? `−${text}` : text;
}

/* ₱12,346 for chart axes and compact cards. */
export function formatMoneyShort(amount: number): string {
  const rounded = Math.round(amount);
  const text = `₱${PESO_WHOLE.format(Math.abs(rounded))}`;
  return rounded < 0 ? `−${text}` : text;
}

/*
  Parses an amount typed into a form: digits with up to 2 decimals, commas and a leading ₱
  allowed. Returns null when it is not a valid amount.
*/
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[₱,\s]/g, "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Number(cleaned);
}
