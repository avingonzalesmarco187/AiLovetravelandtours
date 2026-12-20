import { type FormEvent, useState } from "react";
import {
  INPUT,
  SELECT,
  LABEL,
  NOTICE_ERROR,
  PRIMARY_BUTTON,
  SEGMENT,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import type { Booking } from "@forecast/domain/types";
import { useServices } from "@forecast/services";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { TimePicker } from "./TimePicker";
import type { SavedTransfer } from "./TransferStore";
import {
  AIRPORT,
  defaultPlaces,
  DIRECTIONS,
  type GuestRow,
  newGuestRow,
  SERVICES,
  type TransferDirection,
  type TransferForm,
  transferPayload,
  validateTransfer,
} from "./transfers";

export interface TransferDialogProps {
  initial: TransferForm;
  /* Set when the dialog is opened from a booking: the transfer is always linked to it. */
  booking?: Booking;
  onSaved: (saved: SavedTransfer) => void;
  onClose: () => void;
}

/* Adds or edits a van transfer. */
export function TransferDialog({ initial, booking, onSaved, onClose }: TransferDialogProps) {
  const { transfers } = useServices();
  const [form, setForm] = useState<TransferForm>(initial);
  const [clientKey] = useState(() => crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const set = <K extends keyof TransferForm>(key: K, value: TransferForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const updateGuest = (index: number, patch: Partial<GuestRow>) =>
    setForm((current) => ({
      ...current,
      guests: current.guests.map((guest, i) => (i === index ? { ...guest, ...patch } : guest)),
    }));

  /* Adds an empty guest row, raising the passenger count when the list outgrows it. */
  const addGuest = () =>
    setForm((current) => {
      const guests = [...current.guests, newGuestRow()];
      const pax = Number(current.pax);
      return {
        ...current,
        guests,
        pax: Number.isInteger(pax) && pax >= guests.length ? current.pax : String(guests.length),
      };
    });

  /* Swaps the airport to the other side when the direction changes. */
  const setDirection = (direction: TransferDirection) =>
    setForm((current) => {
      if (current.direction === direction) return current;
      const hotel =
        current.direction === "arrival" ? current.dropoffLocation : current.pickupLocation;
      const places = defaultPlaces(direction, hotel === AIRPORT ? "" : hotel);
      return { ...current, direction, ...places };
    });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateTransfer(form);
    if (problem) {
      setError(problem);
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      onSaved(await transfers.save(transferPayload(form, clientKey)));
      onClose();
    } catch (caught) {
      setError(toError(caught).message);
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={form.id ? "Edit van transfer" : "Add van transfer"}
      subtitle={booking ? `${booking.reference} · ${booking.customerName}` : undefined}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <span className={LABEL}>Transfer</span>
            <div className={SEGMENT}>
              {DIRECTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={form.direction === item.value}
                  onClick={() => setDirection(item.value)}
                >
                  {item.label} · {item.route}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className={LABEL}>Service</span>
            <div className={SEGMENT}>
              {SERVICES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={form.service === item.value}
                  onClick={() => set("service", item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className={LABEL}>Date</span>
            <input
              type="date"
              required
              value={form.transferDate}
              onChange={(event) => set("transferDate", event.target.value)}
              className={INPUT}
            />
          </label>
          <div>
            <span className={LABEL}>Pickup time</span>
            <TimePicker value={form.pickupTime} onChange={(time) => set("pickupTime", time)} />
          </div>
          <label className="block">
            <span className={LABEL}>Passengers</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={60}
              required
              value={form.pax}
              onChange={(event) => set("pax", event.target.value)}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className={LABEL}>Fare (₱)</span>
            <input
              inputMode="decimal"
              value={form.fare}
              placeholder="0.00"
              onChange={(event) => set("fare", event.target.value)}
              className={INPUT}
            />
          </label>
        </div>
        <p className="-mt-2 text-xs text-muted">
          When the transfer is on a guest folio, the fare is added to that booking as a charge.
          Leave the fare empty if it is already included in the booking.
        </p>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className={LABEL}>Guests ({form.guests.length})</span>
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={form.guests.length >= 60}
              onClick={addGuest}
            >
              + Add guest
            </button>
          </div>
          <div className="space-y-2">
            {form.guests.map((guest, index) => (
              <div
                key={guest.key}
                className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2 sm:grid-cols-[minmax(0,1fr)_4.5rem_7rem_8rem_4rem]"
              >
                <input
                  aria-label={`Guest ${index + 1} name`}
                  placeholder={index === 0 ? "Lead guest full name" : "Full name"}
                  value={guest.name}
                  maxLength={120}
                  required={index === 0}
                  onChange={(event) => updateGuest(index, { name: event.target.value })}
                  className={INPUT}
                />
                <input
                  aria-label={`Guest ${index + 1} age`}
                  placeholder="Age"
                  inputMode="numeric"
                  maxLength={3}
                  value={guest.age}
                  onChange={(event) =>
                    updateGuest(index, { age: event.target.value.replace(/\D/g, "") })
                  }
                  className={INPUT}
                />
                <select
                  aria-label={`Guest ${index + 1} gender`}
                  value={guest.gender}
                  onChange={(event) => updateGuest(index, { gender: event.target.value })}
                  className={`${SELECT} ${guest.gender ? "" : "!text-muted/60"}`}
                >
                  <option value="">Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  {guest.gender && guest.gender !== "Male" && guest.gender !== "Female" && (
                    <option value={guest.gender}>{guest.gender}</option>
                  )}
                </select>
                <input
                  aria-label={`Guest ${index + 1} nationality`}
                  placeholder="Nationality"
                  value={guest.nationality}
                  maxLength={60}
                  onChange={(event) => updateGuest(index, { nationality: event.target.value })}
                  className={INPUT}
                />
                {form.guests.length > 1 ? (
                  <button
                    type="button"
                    className="h-10 text-xs text-red-300 hover:underline"
                    onClick={() =>
                      set(
                        "guests",
                        form.guests.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                ) : (
                  <span className="hidden sm:block" />
                )}
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">
            The first guest is the lead guest. Passengers can be more than the names listed.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Phone</span>
            <input
              type="tel"
              maxLength={40}
              value={form.phone}
              onChange={(event) => set("phone", event.target.value)}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className={LABEL}>Email</span>
            <input
              type="email"
              maxLength={200}
              value={form.email}
              onChange={(event) => set("email", event.target.value)}
              className={INPUT}
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Pickup</span>
            <input
              maxLength={300}
              value={form.pickupLocation}
              placeholder="Hotel or address"
              onChange={(event) => set("pickupLocation", event.target.value)}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className={LABEL}>Drop-off</span>
            <input
              maxLength={300}
              value={form.dropoffLocation}
              placeholder="Hotel or address"
              onChange={(event) => set("dropoffLocation", event.target.value)}
              className={INPUT}
            />
          </label>
        </div>

        <label className="block">
          <span className={LABEL}>Notes</span>
          <input
            maxLength={500}
            value={form.notes}
            placeholder="Flight number, luggage, special requests"
            onChange={(event) => set("notes", event.target.value)}
            className={INPUT}
          />
        </label>

        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className={SMALL_BUTTON} onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save transfer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
