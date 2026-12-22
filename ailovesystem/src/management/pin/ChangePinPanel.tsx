import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import {
  INPUT,
  LABEL,
  NOTICE_ERROR,
  NOTICE_SUCCESS,
  PANEL,
  PANEL_TITLE,
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import { formatDateTime } from "@forecast/lib/dates";
import { cleanPin, MANAGEMENT_PIN_LENGTH } from "@forecast/lib/managementPin";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";
import type { PinInfo } from "./PinStore";

/*
  Manager PIN panel on the Accounts page. It only appears for PIN owners, the accounts that were
  managers when backend/managementpin.sql first ran. Everyone else never sees it.
*/
export function ChangePinPanel() {
  const { pin } = useServices();
  const [allowed, setAllowed] = useState(false);
  const [info, setInfo] = useState<PinInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const canChange = await pin.canChange();
    setAllowed(canChange);
    if (canChange) setInfo(await pin.info().catch(() => null));
  }, [pin]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (!allowed) return null;

  return (
    <section className={`${PANEL} mb-5`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={PANEL_TITLE}>Manager PIN</h2>
          <p className="text-sm text-muted">
            Six digits that unlock this area. Only owners can change it.
          </p>
          {info?.updatedByEmail && (
            <p className="mt-0.5 text-xs text-muted">
              Last changed {formatDateTime(info.updatedAt)} by {info.updatedByEmail}
            </p>
          )}
        </div>
        <span aria-hidden className="flex gap-2">
          {Array.from({ length: MANAGEMENT_PIN_LENGTH }, (_, index) => (
            <span key={index} className="size-3 rounded-full bg-gold" />
          ))}
        </span>
        <button
          type="button"
          className={OUTLINE_BUTTON}
          onClick={() => {
            setNotice(null);
            setOpen(true);
          }}
        >
          Change PIN
        </button>
      </div>
      {notice && (
        <p role="status" className={`mt-3 ${NOTICE_SUCCESS}`}>
          {notice}
        </p>
      )}
      {open && (
        <ChangePinDialog
          onClose={() => setOpen(false)}
          onChanged={() => {
            setOpen(false);
            setNotice("PIN changed. Share the new PIN with your managers in person.");
            void load();
          }}
        />
      )}
    </section>
  );
}

function ChangePinDialog({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const { pin } = useServices();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if ([current, next, confirm].some((value) => value.length !== MANAGEMENT_PIN_LENGTH)) {
      setError(`Each PIN must be ${MANAGEMENT_PIN_LENGTH} digits.`);
      return;
    }
    if (next !== confirm) {
      setError("The new PIN and its confirmation don't match.");
      return;
    }
    if (next === current) {
      setError("The new PIN must be different from the current one.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await pin.change(current, next);
      onChanged();
    } catch (failure) {
      setError(toError(failure).message);
      setSaving(false);
    }
  };

  const field = (id: string, label: string, value: string, set: (value: string) => void) => (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {/* A text field with hidden characters, so the browser never offers to save the PIN. */}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        data-lpignore="true"
        data-1p-ignore="true"
        data-bwignore="true"
        data-form-type="other"
        maxLength={MANAGEMENT_PIN_LENGTH}
        value={value}
        onChange={(event) => {
          set(cleanPin(event.target.value));
          setError("");
        }}
        style={{ WebkitTextSecurity: "disc" } as React.CSSProperties}
        className={`${INPUT} tracking-[0.5em]`}
      />
    </div>
  );

  return (
    <Modal isOpen onClose={onClose} title="Change manager PIN" subtitle="PIN owners only">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {field("pin-current", "Current PIN", current, setCurrent)}
        {field("pin-new", "New PIN", next, setNext)}
        {field("pin-confirm", "Confirm new PIN", confirm, setConfirm)}
        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className={SMALL_BUTTON} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY_BUTTON} disabled={saving}>
            {saving ? "Saving…" : "Change PIN"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
