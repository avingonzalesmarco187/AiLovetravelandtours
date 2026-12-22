import { NOTICE_ERROR, NOTICE_SUCCESS } from "./adminStyles";

export type Notice = { kind: "success" | "error"; text: string } | null;

/* Shows "Saved ✓" or an error message. Screen readers announce it as well. */
export function AdminNotice({ notice }: { notice: Notice }) {
  return (
    <div aria-live="polite" role="status">
      {notice && (
        <p className={notice.kind === "success" ? NOTICE_SUCCESS : NOTICE_ERROR}>{notice.text}</p>
      )}
    </div>
  );
}
