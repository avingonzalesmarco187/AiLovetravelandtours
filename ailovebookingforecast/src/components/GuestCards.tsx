import { AppButton } from "@shared/components/ui/AppButton";
import { FIELD_INPUT, FIELD_SELECT, FormField } from "@shared/components/ui/FormField";
import { cx } from "@shared/lib/classnames";
import type { DraftErrors, GuestDraft } from "@forecast/domain/bookingDraft";
import {
  REMOVE_ROW_BUTTON,
  ROW_CARD,
  ROW_TITLE,
} from "@website/components/booking/bookingRowStyles";

const MAX_GUESTS = 100;
const GENDERS = ["Male", "Female"];

export interface GuestCardsProps {
  guests: readonly GuestDraft[];
  errors: DraftErrors;
  onChange: (index: number, patch: Partial<GuestDraft>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

/*
  One card per guest with name, age, gender and nationality, laid out exactly like the guest rows
  on the website booking form.
*/
export function GuestCards({ guests, errors, onChange, onAdd, onRemove }: GuestCardsProps) {
  const canRemove = guests.length > 1;

  return (
    <div className="flex flex-col gap-4">
      {guests.map((guest, index) => {
        const number = index + 1;
        const nameError = errors[`guests.${index}.name`];
        const ageError = errors[`guests.${index}.age`];

        return (
          <div key={guest.key} className={ROW_CARD}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className={ROW_TITLE}>Guest {number}</p>
              {canRemove && (
                <button
                  type="button"
                  aria-label={`Remove guest ${number}`}
                  onClick={() => onRemove(index)}
                  className={REMOVE_ROW_BUTTON}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Name" error={nameError} isRequired>
                {({ id, errorId, invalidClass }) => (
                  <input
                    id={id}
                    type="text"
                    autoComplete="off"
                    maxLength={120}
                    placeholder={`Guest ${number} name`}
                    value={guest.name}
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? errorId : undefined}
                    onChange={(event) => onChange(index, { name: event.target.value })}
                    className={cx(FIELD_INPUT, invalidClass)}
                  />
                )}
              </FormField>
              <FormField label="Age" error={ageError}>
                {({ id, errorId, invalidClass }) => (
                  <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="Age"
                    value={guest.age}
                    aria-invalid={Boolean(ageError)}
                    aria-describedby={ageError ? errorId : undefined}
                    onChange={(event) =>
                      onChange(index, { age: event.target.value.replace(/\D/g, "") })
                    }
                    className={cx(FIELD_INPUT, invalidClass)}
                  />
                )}
              </FormField>
              <FormField label="Gender">
                {({ id, invalidClass }) => (
                  <select
                    id={id}
                    value={guest.gender}
                    onChange={(event) => onChange(index, { gender: event.target.value })}
                    className={cx(FIELD_INPUT, FIELD_SELECT, invalidClass)}
                  >
                    <option value="">Select gender</option>
                    {GENDERS.map((gender) => (
                      <option key={gender} value={gender}>
                        {gender}
                      </option>
                    ))}
                    {/* Keeps an older answer, such as one from the website, selectable. */}
                    {guest.gender && !GENDERS.includes(guest.gender) && (
                      <option value={guest.gender}>{guest.gender}</option>
                    )}
                  </select>
                )}
              </FormField>
              <FormField label="Nationality">
                {({ id, invalidClass }) => (
                  <input
                    id={id}
                    type="text"
                    maxLength={60}
                    placeholder="Nationality"
                    value={guest.nationality}
                    onChange={(event) => onChange(index, { nationality: event.target.value })}
                    className={cx(FIELD_INPUT, invalidClass)}
                  />
                )}
              </FormField>
            </div>
          </div>
        );
      })}

      {errors.guests && (
        <span role="alert" className="text-xs text-danger">
          {errors.guests}
        </span>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <AppButton
          variant="outline"
          size="sm"
          leading="+"
          disabled={guests.length >= MAX_GUESTS}
          onClick={onAdd}
        >
          Add Another Guest
        </AppButton>
        <p className="text-xs text-muted">
          Enter the full name, age, gender, and nationality of each guest.
        </p>
      </div>
    </div>
  );
}
