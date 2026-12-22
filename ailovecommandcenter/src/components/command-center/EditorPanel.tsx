import { type ReactNode, useEffect } from "react";
import { cx } from "@shared/lib/classnames";
import { CcIcon } from "./CcIcon";

export interface EditorPanelProps {
  /* Small label above the title, for example EDITING or EDITING PACKAGE 04. */
  eyebrow: string;
  /* Longer label for the phone header, for example EDITING PACKAGE 04. */
  phoneEyebrow?: string;
  title: string;
  /* Title for the phone header, if it should differ. */
  phoneTitle?: string;
  /* Part of the title shown in italic gold, if it ends the title. */
  highlight?: string;
  onClose: () => void;
  /* Shown as a red icon in the phone header. Desktop shows Delete in the footer instead. */
  onDelete?: () => void;
  /* Decorative photo at the top of the panel. */
  banner?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

/*
  The edit form. On desktop it sits in a column beside the list. On phones and tablets it covers the
  whole screen, with the Cancel and Save bar fixed at the bottom.
*/
export function EditorPanel({
  eyebrow,
  phoneEyebrow,
  title,
  phoneTitle,
  highlight,
  onClose,
  onDelete,
  banner,
  footer,
  children,
}: EditorPanelProps) {
  /* Escape closes the panel, like a dialog. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const plainTitle =
    highlight && title.endsWith(highlight) ? title.slice(0, -highlight.length) : title;
  const hasHighlight = plainTitle !== title;

  return (
    <aside
      aria-label={`${eyebrow}: ${title}`}
      className={cx(
        "fixed inset-0 z-50 flex flex-col bg-ink",
        "lg:sticky lg:top-24 lg:z-auto lg:max-h-[calc(100svh-7rem)] lg:rounded-2xl lg:border lg:border-gold/25 lg:bg-[#110f0c]",
      )}
    >
      {/* Phone header */}
      <div className="flex items-center gap-3 border-b border-gold/15 px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 place-items-center rounded-xl bg-[#1d1a14] text-cream"
        >
          <CcIcon name="close" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-gold-muted uppercase">
            {phoneEyebrow ?? eyebrow}
          </p>
          <p className="truncate font-serif text-lg text-cream">{phoneTitle ?? title}</p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${title}`}
            className="grid size-11 place-items-center rounded-xl bg-[#b3261e] text-white"
          >
            <CcIcon name="trash" className="size-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28 lg:px-5 lg:pb-4">
        {banner && <div className="mb-4 hidden overflow-hidden rounded-xl lg:block">{banner}</div>}
        <div className="mb-4 hidden lg:block">
          {eyebrow && (
            <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-gold-muted uppercase">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-1 font-serif text-3xl text-cream">
            {plainTitle}
            {hasHighlight && <em className="text-gold-soft">{highlight}</em>}
          </h2>
        </div>
        {children}
      </div>

      <div className="fixed inset-x-0 bottom-0 flex items-center gap-3 border-t border-gold/15 bg-ink px-4 py-3 lg:static lg:bg-transparent lg:px-5 lg:py-4">
        {footer}
      </div>
    </aside>
  );
}
