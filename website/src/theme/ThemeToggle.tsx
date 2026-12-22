import { cx } from "@shared/lib/classnames";
import { useTheme } from "./useTheme";

/* Sun and moon button in the header that switches between light and dark mode. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cx(
        "grid size-11 shrink-0 place-items-center rounded-full border border-gold/35 text-gold transition-colors duration-300 hover:bg-gold/10",
        className,
      )}
    >
      {isDark ? (
        /* Sun: shown in dark mode, switches to light. */
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-5 fill-none stroke-current [stroke-width:1.8]"
        >
          <circle cx="12" cy="12" r="4.2" />
          <path
            strokeLinecap="round"
            d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"
          />
        </svg>
      ) : (
        /* Moon: shown in light mode, switches to dark. */
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-5 fill-none stroke-current [stroke-width:1.8]"
        >
          <path strokeLinejoin="round" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  );
}
