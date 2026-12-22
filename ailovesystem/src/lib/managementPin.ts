/*
  The manager PIN for the Management only area is checked in the database
  (backend/managementpin.sql), never in the app. PIN owners change it on the Accounts page.

  This is a screen lock for people who are already signed in. It keeps the dashboard and sales
  figures away from staff without the PIN, but it doesn't replace the sign-in itself.
*/
export const MANAGEMENT_PIN_LENGTH = 6;

/* Keeps only digits, up to the PIN length. */
export function cleanPin(value: string): string {
  return value.replace(/\D/g, "").slice(0, MANAGEMENT_PIN_LENGTH);
}
