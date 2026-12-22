/*
  Light and dark mode for the website. The choice is saved in the browser, so it is remembered on
  the next visit. Until a visitor chooses, the site follows the phone or computer setting.

  index.html applies the saved theme before the page is drawn, so the page never flashes the wrong
  colours. This file keeps it up to date after that.
*/
export type Theme = "light" | "dark";

/* Must match the key read by the small script in index.html. */
export const THEME_STORAGE_KEY = "ailove-theme";

const listeners = new Set<() => void>();
const systemQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: light)") : null;

function _savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    /* Private browsing can block storage. */
    return null;
  }
}

function _apply(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  /* Colours the phone's browser bar to match the page. */
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#faf6ee" : "#0b0a08");
}

export function currentTheme(): Theme {
  return _savedTheme() ?? (systemQuery?.matches ? "light" : "dark");
}

export function setTheme(theme: Theme): void {
  /* theme.css fades the colours while this class is on, then it is removed. */
  const root = document.documentElement;
  root.classList.add("theme-changing");
  window.setTimeout(() => root.classList.remove("theme-changing"), 400);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* Not saved, but still applied for this visit. */
  }
  _apply(theme);
  listeners.forEach((listener) => listener());
}

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* Follows the device setting while the visitor hasn't chosen a theme themselves. */
systemQuery?.addEventListener("change", () => {
  if (_savedTheme()) return;
  _apply(currentTheme());
  listeners.forEach((listener) => listener());
});
