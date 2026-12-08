import { NOTICE_ERROR, NOTICE_SUCCESS } from "./adminStyles";

export type Notice = { kind: "success" | "error"; text: string } | null;

/** "Saved ✓" or a problem, announced to screen readers. */
export function AdminNotice({ notice }: { notice: Notice }) {
  return (
    <div aria-live="polite" role="status">
      {notice && (
        <p className={notice.kind === "success" ? NOTICE_SUCCESS : NOTICE_ERROR}>{notice.text}</p>
      )}
    </div>
  );
}
