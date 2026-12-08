import { cx } from "@/lib/classnames";
import { useScrolledPast } from "@/presentation/hooks/useScrolledPast";

export function BackToTopButton() {
  const isVisible = useScrolledPast(600);

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={isVisible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cx(
        "fixed right-6 bottom-6 z-30 grid size-12 place-items-center rounded-full border border-gold bg-ink/85 text-lg text-gold backdrop-blur-md transition-all duration-400 ease-luxe hover:bg-gold hover:text-ink hover:shadow-[0_8px_24px_rgb(212_175_55/0.4)]",
        isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      ↑
    </button>
  );
}
