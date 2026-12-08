import { MAX_GUESTS, MIN_GUESTS } from "@/domain/entities/Booking";
import { clampGuests } from "@/domain/use-cases/calculateBookingTotal";

export interface GuestStepperProps {
  value: number;
  onChange: (guests: number) => void;
}

const STEP_BUTTON =
  "grid size-12 place-items-center bg-gold/12 text-xl text-gold transition-colors duration-300 hover:bg-gold hover:text-ink disabled:pointer-events-none disabled:opacity-40";

/** − [ 3 ] + control for the number of guests. */
export function GuestStepper({ value, onChange }: GuestStepperProps) {
  return (
    <div className="flex w-max items-center overflow-hidden rounded-full border border-gold/40">
      <button
        type="button"
        aria-label="Decrease guests"
        disabled={value <= MIN_GUESTS}
        onClick={() => onChange(clampGuests(value - 1))}
        className={STEP_BUTTON}
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={MIN_GUESTS}
        max={MAX_GUESTS}
        value={value}
        aria-label="Number of guests"
        onChange={(event) => onChange(clampGuests(event.target.valueAsNumber))}
        className="h-12 w-16 [appearance:textfield] bg-transparent text-center text-base font-semibold text-cream focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="Increase guests"
        disabled={value >= MAX_GUESTS}
        onClick={() => onChange(clampGuests(value + 1))}
        className={STEP_BUTTON}
      >
        +
      </button>
    </div>
  );
}
