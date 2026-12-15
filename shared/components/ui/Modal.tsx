import { type ReactNode, useEffect, useEffectEvent, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "@shared/lib/classnames";
import { useBodyScrollLock } from "@shared/hooks/useBodyScrollLock";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  /* Hides the gold header but keeps the title for screen readers (used on the success view). */
  hideHeader?: boolean;
  /* A much wider window, used for viewing photos and documents. */
  wide?: boolean;
}

/*
  Accessible dialog. Closes on Escape, a click on the backdrop or the ✕ button. Locks page scrolling
  and returns focus to the previously focused element. Animates in when it mounts or opens and out
  when it closes. Rendered directly into <body> so the sticky site header can never cover it.
*/
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  hideHeader = false,
  wide = false,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  /* Always calls the latest onClose without re-running the effect below. */
  const onEscape = useEffectEvent(onClose);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  return createPortal(
    <div
      inert={!isOpen}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cx(
        "fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 transition-opacity duration-400 ease-luxe sm:p-6",
        isOpen ? "opacity-100 starting:opacity-0" : "pointer-events-none opacity-0",
      )}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          "relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-3xl border border-gold/40 bg-linear-170 from-[#1c1810] to-[#0f0d09] to-60% shadow-[0_40px_100px_rgb(0_0_0/0.7)] transition-[translate,scale] duration-500 ease-luxe outline-none",
          wide ? "max-w-6xl" : "max-w-2xl",
          isOpen
            ? "translate-y-0 scale-100 starting:translate-y-10 starting:scale-95"
            : "translate-y-10 scale-95",
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 grid size-10 place-items-center rounded-full border border-gold/40 bg-ink/60 text-gold transition-all duration-200 hover:rotate-90 hover:bg-gold hover:text-ink active:scale-90"
        >
          ✕
        </button>

        <header
          className={cx(
            "shrink-0 border-b border-gold/20 bg-linear-135 from-gold/12 to-transparent to-60% px-6 pt-8 pr-16 pb-6 sm:px-8 sm:pr-16",
            hideHeader && "sr-only",
          )}
        >
          <h3 id={titleId} className="text-2xl text-cream">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-sm font-semibold tracking-widest text-gold uppercase">
              {subtitle}
            </p>
          )}
        </header>

        {/* Only the content scrolls, so the title and the ✕ button always stay visible */}
        <div className="min-h-0 flex-1 scrollbar-gold overflow-y-auto overscroll-contain px-6 pt-8 pb-10 sm:px-8">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
