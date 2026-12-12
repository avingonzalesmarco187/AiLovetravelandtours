import { type FormEvent, useState } from "react";
import {
  INPUT,
  LABEL,
  NOTICE_ERROR,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { cx } from "@shared/lib/classnames";
import { ACCOUNT_TYPES, type AccountAccess, validateNewAccount } from "./accounts";
import type { CreateResult } from "./AccountsStore";
import { useAccounts } from "./useAccounts";

/*
  Creates a staff account with a starting password the manager chooses and gives to the person.
  The password goes straight to Supabase; it is never stored or shown anywhere else.
*/
export function CreateAccountDialog({
  initialAccess,
  onClose,
  onCreated,
}: {
  initialAccess: AccountAccess;
  onClose: () => void;
  onCreated: (email: string, result: CreateResult) => void;
}) {
  const { store } = useAccounts();
  const [access, setAccess] = useState<AccountAccess>(initialAccess);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateNewAccount({ email, password, confirmPassword });
    if (problem) {
      setError(problem);
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const result = await store.create({ fullName, email, password, access });
      onCreated(email.trim(), result);
    } catch (caught) {
      setError(toError(caught).message);
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Create staff account" subtitle="Management only">
      <form onSubmit={submit} className="space-y-4" autoComplete="off">
        <fieldset>
          <legend className={LABEL}>Account type</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {ACCOUNT_TYPES.map((type) => (
              <label
                key={type.value}
                className={cx(
                  "cursor-pointer rounded-xl border p-3 text-sm transition-colors",
                  access === type.value
                    ? "border-gold bg-gold/10"
                    : "border-gold/20 hover:border-gold/50",
                )}
              >
                <input
                  type="radio"
                  name="account-type"
                  value={type.value}
                  checked={access === type.value}
                  onChange={() => setAccess(type.value)}
                  className="sr-only"
                />
                <span className="block font-semibold text-cream">{type.label}</span>
                <span className="mt-0.5 block text-xs text-muted">{type.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Full name</span>
            <input
              value={fullName}
              maxLength={120}
              onChange={(event) => setFullName(event.target.value)}
              className={INPUT}
              autoFocus
            />
          </label>
          <label className="block">
            <span className={LABEL}>Email *</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={INPUT}
              autoComplete="off"
            />
          </label>
          <label className="block">
            <span className={LABEL}>Starting password *</span>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={INPUT}
              autoComplete="new-password"
            />
          </label>
          <label className="block">
            <span className={LABEL}>Confirm password *</span>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={INPUT}
              autoComplete="new-password"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs text-parchment">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(event) => setShowPassword(event.target.checked)}
            className="accent-gold"
          />
          Show passwords
        </label>
        <p className="text-xs text-muted">
          At least 8 characters with letters and numbers. Give the password to the person privately;
          if the email already has an account, it keeps its own password and just gets access.
        </p>

        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" className={SMALL_BUTTON} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving}>
            {isSaving ? "Creating…" : "Create account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
