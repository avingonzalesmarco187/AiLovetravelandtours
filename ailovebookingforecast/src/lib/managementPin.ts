/*
  Manager PIN for the Management only area. Only a SHA-256 hash of ailove-sales: plus the PIN is
  stored here, so the PIN never appears in the code.

  To change it, run npm run pin:set. The script asks for the new PIN and updates
  MANAGEMENT_PIN_HASH.

  This is a screen lock for people who are already signed in. It keeps the dashboard and sales
  figures away from staff without the PIN, but it doesn't replace the sign-in itself.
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
