/**
 * Geometry for a ring of cards turning around a vertical axis (the 3D review carousel).
 * Angles are in degrees; a bigger ring angle moves the cards from left to right.
 */

/** -180 … 180, so every card's angle is measured from the front of the ring. */
export function normalizeAngle(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

/** Index of the card nearest the front for a ring angle. */
export function frontIndex(ringAngle: number, count: number): number {
  if (count <= 0) return 0;
  const step = 360 / count;
  return ((Math.round(-ringAngle / step) % count) + count) % count;
}

/** The ring angle that brings card `index` to the front with the shortest turn. */
export function angleForIndex(index: number, currentAngle: number, count: number): number {
  const base = -index * (360 / count);
  return base + 360 * Math.round((currentAngle - base) / 360);
}

/**
 * Distance from the centre to each card so neighbours just don't overlap.
 * Small rings get a minimum so three cards still fan out nicely.
 */
export function ringRadius(cardWidth: number, count: number, gap: number): number {
  if (count < 2) return 0;
  const fitted = (cardWidth / 2 + gap / 2) / Math.tan(Math.PI / count);
  return Math.max(fitted, cardWidth * 0.75);
}
