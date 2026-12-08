/** Formats a whole-peso amount the way the business writes prices: 1700 → "₱1,700". */
export function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString("en-PH")}`;
}
