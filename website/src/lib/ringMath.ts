/*
  Calculations for a ring of cards rotating around a vertical axis (the 3D review carousel). Angles
  are in degrees, and a larger ring angle moves the cards from left to right.
*/

/* Normalized to the range -180 to 180, so each card's angle is measured from the front. */
export function normalizeAngle(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

/* Index of the card closest to the front at the given ring angle. */
export function frontIndex(ringAngle: number, count: number): number {
  if (count <= 0) return 0;
  const step = 360 / count;
  return ((Math.round(-ringAngle / step) % count) + count) % count;
}

/* Ring angle that brings the given card to the front with the shortest rotation. */
export function angleForIndex(index: number, currentAngle: number, count: number): number {
  const base = -index * (360 / count);
  return base + 360 * Math.round((currentAngle - base) / 360);
}

/*
  Distance from the center to each card, chosen so neighbouring cards barely overlap. Small rings
  use a minimum radius so three cards still fan out properly.
*/
export function ringRadius(cardWidth: number, count: number, gap: number): number {
  if (count < 2) return 0;
  const fitted = (cardWidth / 2 + gap / 2) / Math.tan(Math.PI / count);
  return Math.max(fitted, cardWidth * 0.75);
}
