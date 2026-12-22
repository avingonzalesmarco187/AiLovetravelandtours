import { type FormEvent, useEffect, useState } from "react";
import { Outlet } from "react-router";
import { LockIcon } from "@forecast/components/LockAnimations";
import { PRIMARY_BUTTON } from "@forecast/components/styles";
import { setManagementUnlocked, useManagementUnlocked } from "@forecast/lib/managementLock";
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

  const areaUnlocked = useManagementUnlocked();

  /* The Lock button in the top bar locks the area again while it is open. */
  if (unlocked && !areaUnlocked) {
    setUnlocked(false);
    setOpening(false);
    setPin("");
  }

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

  const typeDigit = (digit: string) => {
    setPin((current) => cleanPin(current + digit));
    setError("");
  };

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

  const keyClass =
    "h-14 rounded-xl bg-[#1d1a14] text-xl font-semibold text-cream tabular-nums transition-colors hover:bg-[#26231a] disabled:opacity-50";
  const busy = checking || opening;

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] items-center justify-center py-10">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-3xl border border-gold/40 bg-[#14120e] px-7 py-8 text-center"
        noValidate
      >
        <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border border-gold/40 bg-[#1d1a14]">
          <LockIcon
            locked={!opening}
            className={`h-8 w-8 transition-colors duration-300 ${opening ? "text-emerald-300" : "text-gold"}`}
          />
        </span>
        <h1 className="font-serif text-3xl text-cream">
          Management <em className="text-gold">area</em>
        </h1>
        <p className="mt-1 mb-5 text-sm text-muted">Enter the 6-digit manager PIN</p>
        <label htmlFor="management-pin" className="sr-only">
          Manager PIN
        </label>
        {/* A plain text field rather than a password field, so the browser never offers to save the PIN. It sits behind the digit boxes, which show a dot for each digit typed. */}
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
            className="absolute inset-0 h-full w-full cursor-pointer bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
          />
          <div aria-hidden="true" className="pointer-events-none grid grid-cols-6 gap-2">
            {Array.from({ length: MANAGEMENT_PIN_LENGTH }, (_, index) => (
              <span
                key={index}
                className={`flex h-14 items-center justify-center rounded-xl border bg-[#0d0c09] transition-colors duration-150 ${
                  index === pin.length
                    ? "border-gold"
                    : index < pin.length
                      ? "border-gold/60"
                      : "border-white/10"
                }`}
              >
                {index < pin.length && <span className="size-3 rounded-full bg-gold" />}
              </span>
            ))}
          </div>
        </div>
        <p id="management-pin-error" role="alert" className="mt-2 min-h-5 text-sm text-red-300">
          {error}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              className={keyClass}
              disabled={busy}
              onClick={() => typeDigit(digit)}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            className={`${keyClass} !text-sm !font-normal !text-muted`}
            disabled={busy}
            onClick={() => {
              setPin("");
              setError("");
            }}
          >
            Clear
          </button>
          <button type="button" className={keyClass} disabled={busy} onClick={() => typeDigit("0")}>
            0
          </button>
          <button
            type="button"
            className={`${keyClass} !text-sm !font-normal !text-muted`}
            disabled={busy}
            onClick={() => {
              setPin((current) => current.slice(0, -1));
              setError("");
            }}
          >
            Back
          </button>
        </div>
        <button
          type="submit"
          className={`${PRIMARY_BUTTON} mt-5 h-12 w-full`}
          disabled={busy || pin.length !== MANAGEMENT_PIN_LENGTH}
        >
          {opening ? "Unlocked" : checking ? "Verifying…" : "Unlock"}
        </button>
        <p className="mt-3 text-xs text-muted">Locks again when you leave this area</p>
      </form>
    </div>
  );
}
