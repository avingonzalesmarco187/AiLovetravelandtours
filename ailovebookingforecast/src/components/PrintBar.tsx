import type { ReactNode } from "react";
import { PRIMARY_BUTTON } from "./styles";

/* Controls above a printable page. Never printed. */
export function PrintBar({ children }: { children?: ReactNode }) {
  return (
    <div className="mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-end gap-3 print:hidden">
      {children}
      <button type="button" className={`${PRIMARY_BUTTON} ml-auto`} onClick={() => window.print()}>
        Print
      </button>
    </div>
  );
}
