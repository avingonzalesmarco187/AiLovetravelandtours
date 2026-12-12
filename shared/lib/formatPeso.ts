/* Formats an amount in pesos as the business writes prices: 1700 becomes ₱1,700. */
export function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString("en-PH")}`;
}
