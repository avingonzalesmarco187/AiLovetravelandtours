/*
  Card positions for the fanned carousel, including the in-between spots while you drag. Offset 0 is
  the front card, -1 is the one to its left, and so on.
*/

export interface FanPose {
  /* Sideways shift in % of the card width. */
  xPercent: number;
  scale: number;
  /* Rotation around the vertical axis, in degrees. */
  rotateYDeg: number;
  opacity: number;
  brightness: number;
  zIndex: number;
}

/* Poses for offsets 0 to 3 on the right. The left side just mirrors these. */
const NARROW_POSES: readonly FanPose[] = [
  { xPercent: 0, scale: 1, rotateYDeg: 0, opacity: 1, brightness: 1, zIndex: 30 },
  { xPercent: 64, scale: 0.84, rotateYDeg: -24, opacity: 1, brightness: 0.55, zIndex: 20 },
  { xPercent: 118, scale: 0.72, rotateYDeg: -34, opacity: 0, brightness: 0.35, zIndex: 10 },
  { xPercent: 170, scale: 0.6, rotateYDeg: -40, opacity: 0, brightness: 0.35, zIndex: 0 },
];

/* On tablet and up the side cards spread out a bit more and the outer two stay visible. */
const WIDE_POSES: readonly FanPose[] = [
  { xPercent: 0, scale: 1, rotateYDeg: 0, opacity: 1, brightness: 1, zIndex: 30 },
  { xPercent: 72, scale: 0.84, rotateYDeg: -24, opacity: 1, brightness: 0.55, zIndex: 20 },
  { xPercent: 118, scale: 0.72, rotateYDeg: -34, opacity: 1, brightness: 0.35, zIndex: 10 },
  { xPercent: 170, scale: 0.6, rotateYDeg: -40, opacity: 0, brightness: 0.35, zIndex: 0 },
];

const FRONT_POSE: FanPose = {
  xPercent: 0,
  scale: 1,
  rotateYDeg: 0,
  opacity: 1,
  brightness: 1,
  zIndex: 30,
};

function _mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/* Shortest distance from position to the card, wrapping around the ends. */
export function circularOffset(index: number, position: number, count: number): number {
  const offset = (((index - position) % count) + count) % count;
  return offset > count / 2 ? offset - count : offset;
}

/* Card pose for any offset, fractional ones too. */
export function fanPose(offset: number, isWide: boolean): FanPose {
  const poses = isWide ? WIDE_POSES : NARROW_POSES;
  const distance = Math.min(Math.abs(offset), poses.length - 1);
  const lower = Math.floor(distance);
  const upper = Math.min(lower + 1, poses.length - 1);
  const amount = distance - lower;
  const from = poses[lower] ?? FRONT_POSE;
  const to = poses[upper] ?? FRONT_POSE;
  const side = offset < 0 ? -1 : 1;

  return {
    xPercent: side * _mix(from.xPercent, to.xPercent, amount),
    scale: _mix(from.scale, to.scale, amount),
    rotateYDeg: side * _mix(from.rotateYDeg, to.rotateYDeg, amount),
    opacity: _mix(from.opacity, to.opacity, amount),
    brightness: _mix(from.brightness, to.brightness, amount),
    zIndex: Math.round(_mix(from.zIndex, to.zIndex, amount)),
  };
}

/* Index of the card that's in front at this position. */
export function frontCard(position: number, count: number): number {
  return (((Math.round(position) % count) + count) % count) | 0;
}
