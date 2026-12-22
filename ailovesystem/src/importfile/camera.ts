/* Whether the browser can open a camera directly from the page. */
export function canUseLiveCamera(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

/*
  Phones and tablets open their camera app from a file input, which gives better photos than a live
  view.
*/
export function prefersNativeCamera(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}
