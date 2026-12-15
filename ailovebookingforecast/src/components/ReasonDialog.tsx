import { type FormEvent, useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { DANGER_BUTTON, INPUT, LABEL, NOTICE_ERROR, SMALL_BUTTON } from "./styles";

export interface ReasonDialogProps {
  title: string;
  subtitle?: string;
  message: string;
  confirmLabel: string;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}

/* Asks for a reason before an action that needs one, such as cancelling a booking. */
export function ReasonDialog({
  title,
  subtitle,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch (caught) {
      setError(toError(caught).message);
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-parchment">{message}</p>
        <label className="block">
          <span className={LABEL}>Reason</span>
          <textarea
            required
            autoFocus
            maxLength={500}
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={`${INPUT} h-auto py-2`}
          />
        </label>
        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" className={SMALL_BUTTON} onClick={onClose}>
            Keep it
          </button>
          <button type="submit" className={DANGER_BUTTON} disabled={isSaving || !reason.trim()}>
            {isSaving ? "Saving…" : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
