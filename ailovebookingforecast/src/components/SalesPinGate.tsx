import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { LockIcon } from "@forecast/components/LockAnimations";
import { INPUT, PANEL, PANEL_TITLE, PRIMARY_BUTTON } from "@forecast/components/styles";
import { setSalesUnlocked } from "@forecast/lib/salesLock";
import { SALES_PIN_LENGTH, checkSalesPin } from "@forecast/lib/salesPin";

/* Too many wrong PINs in a row pause the form for this long. */
const MAX_TRIES = 5;
const LOCKOUT_MS = 30_000;
/* Time to let the unlock animation play before the report appears. */
const OPEN_DELAY_MS = 600;

/*
  Restricts the sales report to management: asks for the 6-digit manager PIN first. The unlock is
  never remembered, so leaving the page (or reloading it) locks the report again.
*/
export function SalesPinGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [opening, setOpening] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [wrongTries, setWrongTries] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  /* Leaving the report locks it again, and the sidebar padlock closes. */
  useEffect(() => () => setSalesUnlocked(false), []);

  if (unlocked) return <>{children}</>;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (Date.now() < lockedUntil) {
      setError("Too many incorrect attempts. Please wait 30 seconds before trying again.");
      return;
    }
    if (pin.length !== SALES_PIN_LENGTH) {
      setError(`Enter all ${SALES_PIN_LENGTH} digits.`);
      return;
    }
    setChecking(true);
    const ok = await checkSalesPin(pin);
    setChecking(false);
    if (ok) {
      setOpening(true);
      setError("");
      setSalesUnlocked(true);
      window.setTimeout(() => setUnlocked(true), OPEN_DELAY_MS);
      return;
    }
    const tries = wrongTries + 1;
    setPin("");
    if (tries >= MAX_TRIES) {
      setWrongTries(0);
      setLockedUntil(Date.now() + LOCKOUT_MS);
      setError("Too many incorrect attempts. Please wait 30 seconds before trying again.");
    } else {
      setWrongTries(tries);
      setError("Incorrect PIN. Access is limited to authorised managers.");
    }
  };

  return (
    <div className="flex justify-center py-10">
      <form onSubmit={onSubmit} className={`${PANEL} w-full max-w-sm text-center`} noValidate>
        <LockIcon
          locked={!opening}
          className={`mx-auto mb-3 h-12 w-12 transition-colors duration-300 ${opening ? "text-emerald-300" : "text-gold"}`}
        />
        <p className="mb-2 inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-gold-light uppercase">
          Restricted · Management only
        </p>
        <h1 className={PANEL_TITLE}>Daily Sales Report</h1>
        <p className="mt-1 mb-4 text-sm text-muted">
          This report contains confidential financial information. Enter the 6-digit manager PIN to
          continue.
        </p>
        <label htmlFor="sales-pin" className="sr-only">
          Manager PIN
        </label>
        {/*
          A plain text box, not a password box, so the browser never offers to save the PIN. The
          typed digits are invisible; the dots below show how many have been entered.
        */}
        <div className="relative">
          <input
            id="sales-pin"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            data-bwignore="true"
            data-form-type="other"
            autoFocus
            maxLength={SALES_PIN_LENGTH}
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, "").slice(0, SALES_PIN_LENGTH));
              setError("");
            }}
            aria-invalid={error !== ""}
            aria-describedby={error ? "sales-pin-error" : undefined}
            className={`${INPUT} !h-14 text-transparent caret-transparent selection:bg-transparent`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3"
          >
            {Array.from({ length: SALES_PIN_LENGTH }, (_, index) => (
              <span
                key={index}
                className={`h-3.5 w-3.5 rounded-full border transition-colors duration-150 ${
                  index < pin.length ? "border-gold bg-gold" : "border-gold/40 bg-transparent"
                }`}
              />
            ))}
          </div>
        </div>
        <p id="sales-pin-error" role="alert" className="mt-2 min-h-5 text-sm text-red-300">
          {error}
        </p>
        <button
          type="submit"
          className={`${PRIMARY_BUTTON} mt-2 w-full`}
          disabled={checking || opening || pin.length !== SALES_PIN_LENGTH}
        >
          {opening ? "Unlocked" : checking ? "Verifying…" : "Unlock report"}
        </button>
      </form>
    </div>
  );
}
