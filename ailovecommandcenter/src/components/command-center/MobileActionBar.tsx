import { assetUrl } from "@shared/lib/assetUrl";
import { CC_GHOST, CC_PRIMARY } from "./ccStyles";

export interface MobileActionBarProps {
  addLabel: string;
  onAdd: () => void;
  disabled?: boolean;
}

/* Bar pinned to the bottom of the screen on phones and tablets: View website and the add button. */
export function MobileActionBar({ addLabel, onAdd, disabled }: MobileActionBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-gold/15 bg-ink/95 px-4 py-3 backdrop-blur lg:hidden">
      <a
        href={assetUrl("")}
        target="_blank"
        rel="noopener noreferrer"
        className={`${CC_GHOST} flex-1`}
      >
        View website
      </a>
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className={`${CC_PRIMARY} flex-[1.4]`}
      >
        {addLabel}
      </button>
    </div>
  );
}
