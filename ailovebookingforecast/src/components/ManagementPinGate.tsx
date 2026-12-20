import { type FormEvent, useEffect, useState } from "react";
import { Outlet } from "react-router";
import { LockIcon } from "@forecast/components/LockAnimations";
import { INPUT, PANEL, PANEL_TITLE, PRIMARY_BUTTON } from "@forecast/components/styles";
import { setManagementUnlocked } from "@forecast/lib/managementLock";
import { cleanPin, MANAGEMENT_PIN_LENGTH } from "@forecast/lib/managementPin";
import { SecurityAlertsBanner } from "@forecast/management/activity/SecurityAlertsBanner";
import { useServices } from "@forecast/services";

/* After 3 wrong PINs in a row the form pauses for 30 seconds and managers receive an alert. */
const MAX_TRIES = 3;
const LOCKOUT_MS = 30_000;
/*
  Wrong attempts are counted per browser tab, so leaving or reloading the page doesn't reset them.
*/
const TRIES_KEY = "ailove-management-pin-tries";
const LOCKED_KEY = "ailove-management-pin-locked-until";

function _readNumber(key: string): number {
  try {
    return Number(sessionStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function _writeNumber(key: string, value: number): void {
  try {
    sessionStorage.setItem(key, String(value));
  } catch {
    /* Private browsing can block storage. In that case the count lasts until the page is left. */
  }
}

const LOCKED_MESSAGE = "Too many incorrect attempts. Please wait 30 seconds before trying again.";
/* Gives the unlock animation time to play before the page appears. */
const OPEN_DELAY_MS = 600;

/*
  Protects the Management only area (Dashboard, Daily sales report, Activity and Accounts) with the
  6-digit manager PIN. It wraps every management page, so moving between them keeps it unlocked.
  Leaving the area or reloading locks it again. The unlock is never stored.
*/
export function ManagementPinGate() {
  const { activity, pin: pinStore } = useServices();
  const [unlocked, setUnlocked] = useState(false);
  const [opening, setOpening] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [wrongTries, setWrongTries] = useState(() => _readNumber(TRIES_KEY));
  const [lockedUntil, setLockedUntil] = useState(() => _readNumber(LOCKED_KEY));

  /* Leaving the management area locks it and closes the sidebar padlock. */
  useEffect(() => () => setManagementUnlocked(false), []);

  if (unlocked) {
    return (
      <>
        <SecurityAlertsBanner />
        <Outlet />
      </>
    );
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (Date.now() < lockedUntil) {
      setError(LOCKED_MESSAGE);
      return;
    }
    if (pin.length !== MANAGEMENT_PIN_LENGTH) {
      setError(`Enter all ${MANAGEMENT_PIN_LENGTH} digits.`);
      return;
    }
    setChecking(true);
    let ok: boolean;
    try {
      ok = await pinStore.verify(pin);
    } catch (failure) {
      /* A database or network problem is not a wrong PIN, so it is not counted. */
      setChecking(false);
      setPin("");
      setError(failure instanceof Error ? failure.message : "The PIN could not be checked.");
      return;
    }
    setChecking(false);
    if (ok) {
      setWrongTries(0);
      _writeNumber(TRIES_KEY, 0);
      setOpening(true);
      setError("");
      setManagementUnlocked(true);
      window.setTimeout(() => setUnlocked(true), OPEN_DELAY_MS);
      return;
    }
    const tries = wrongTries + 1;
    setPin("");
    if (tries >= MAX_TRIES) {
      const until = Date.now() + LOCKOUT_MS;
      setWrongTries(0);
      _writeNumber(TRIES_KEY, 0);
      setLockedUntil(until);
      _writeNumber(LOCKED_KEY, until);
      setError(LOCKED_MESSAGE);
      void activity.reportPinFailure(tries);
    } else {
      setWrongTries(tries);
      _writeNumber(TRIES_KEY, tries);
      setError("Incorrect PIN.");
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] items-center justify-center py-10">
      <form onSubmit={onSubmit} className={`${PANEL} w-full max-w-sm text-center`} noValidate>
        <LockIcon
          locked={!opening}
          className={`mx-auto mb-3 h-12 w-12 transition-colors duration-300 ${opening ? "text-emerald-300" : "text-gold"}`}
        />
        <p className="mb-2 inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-gold-light uppercase">
          Restricted · Management only
        </p>
        <h1 className={`${PANEL_TITLE} mb-4`}>Management area</h1>
        <label htmlFor="management-pin" className="sr-only">
          Manager PIN
        </label>
        {/* A plain text field rather than a password field, so the browser never offers to save the PIN. The digits are hidden and the dots underneath show how many have been entered. */}
        <div className="relative">
          <input
            id="management-pin"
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
            maxLength={MANAGEMENT_PIN_LENGTH}
            value={pin}
            onChange={(event) => {
              setPin(cleanPin(event.target.value));
              setError("");
            }}
            aria-invalid={error !== ""}
            aria-describedby={error ? "management-pin-error" : undefined}
            className={`${INPUT} !h-14 text-transparent caret-transparent selection:bg-transparent`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3"
          >
            {Array.from({ length: MANAGEMENT_PIN_LENGTH }, (_, index) => (
              <span
                key={index}
                className={`h-3.5 w-3.5 rounded-full border transition-colors duration-150 ${
                  index < pin.length ? "border-gold bg-gold" : "border-gold/40 bg-transparent"
                }`}
              />
            ))}
          </div>
        </div>
        <p id="management-pin-error" role="alert" className="mt-2 min-h-5 text-sm text-red-300">
          {error}
        </p>
        <button
          type="submit"
          className={`${PRIMARY_BUTTON} mt-2 w-full`}
          disabled={checking || opening || pin.length !== MANAGEMENT_PIN_LENGTH}
        >
          {opening ? "Unlocked" : checking ? "Verifying…" : "Unlock"}
        </button>
      </form>
    </div>
  );
}
