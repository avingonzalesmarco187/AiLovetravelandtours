import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function _subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/* True when the visitor has enabled reduced motion on their device. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    _subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
