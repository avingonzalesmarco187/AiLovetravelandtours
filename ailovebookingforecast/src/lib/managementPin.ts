/*
  PIN for the Management only area (Dashboard and Daily sales report). Only a SHA-256 hash of "ailove-sales:" + PIN is kept here, so the
  PIN itself is not written in the code. The starting PIN is 000000.

  To change the PIN, run this in a terminal (replace 123456 with the new PIN) and paste the result
  into MANAGEMENT_PIN_HASH:
    node -e "console.log(require('crypto').createHash('sha256').update('ailove-sales:123456').digest('hex'))"

  This is a screen lock for people who can already sign in. It keeps the dashboard and sales
  figures off the screen for staff without the PIN; it is not a replacement for the admin login.
*/
export const MANAGEMENT_PIN_HASH =
  "97e36fc93d93d0a128e1ce2b4844b7765bc7317f5ae557fcd8b7562dd7cb3cbb";

export const MANAGEMENT_PIN_LENGTH = 6;

async function _hash(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(`ailove-sales:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function checkManagementPin(pin: string): Promise<boolean> {
  return (await _hash(pin)) === MANAGEMENT_PIN_HASH;
}
