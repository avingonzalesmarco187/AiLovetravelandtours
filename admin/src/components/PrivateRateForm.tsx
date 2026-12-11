import { type FormEvent, useState } from "react";
import { GROUP_SIZES, type PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { AppButton } from "@shared/components/ui/AppButton";
import { FIELD_INPUT, FIELD_LABEL, FormField } from "@shared/components/ui/FormField";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { fromRateDraft, type PrivateRateDraft, toRateDraft } from "@admin/lib/privateRateForm";
import { AdminNotice, type Notice } from "./AdminNotice";

export interface PrivateRateFormProps {
  /* Pass an existing tour to edit it, or leave empty to create a new one. */
  initial?: PrivateTourRate;
  sortOrder: number;
  onSaved: (tour: string) => void;
  onCancel: () => void;
}

/*
  Form for adding or editing a private tour: name, price per group size and the best value badge.
*/
export function PrivateRateForm({ initial, sortOrder, onSaved, onCancel }: PrivateRateFormProps) {
  const { privateTourRates } = useAdminServices();
  const [draft, setDraft] = useState<PrivateRateDraft>(() => toRateDraft(initial));
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = fromRateDraft(initial?.id ?? crypto.randomUUID(), draft);
    if ("error" in result) {
      setNotice({ kind: "error", text: result.error });
      return;
    }
    setIsSaving(true);
    setNotice(null);
    try {
      const saved = await privateTourRates.save(result.rate, sortOrder);
      onSaved(saved.tour);
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Tour name" isRequired>
        {({ id, invalidClass }) => (
          <input
            id={id}
            value={draft.tour}
            onChange={(event) => setDraft({ ...draft, tour: event.target.value })}
            placeholder="Coron Island Tour A"
            className={`${FIELD_INPUT} ${invalidClass}`}
          />
        )}
      </FormField>

      <fieldset>
        <legend className={FIELD_LABEL}>
          Price for the whole group (₱) by group size <span className="text-danger">*</span>
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {GROUP_SIZES.map((size) => (
            <label key={size} className="flex flex-col gap-1 text-xs text-muted">
              {size}
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={50}
                value={draft.prices[size]}
                onChange={(event) =>
                  setDraft({ ...draft, prices: { ...draft.prices, [size]: event.target.value } })
                }
                placeholder="e.g. 2500"
                className={FIELD_INPUT}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm text-parchment">
        <input
          type="checkbox"
          checked={draft.isBestValue}
          onChange={(event) => setDraft({ ...draft, isBestValue: event.target.checked })}
          className="size-4 accent-gold"
        />
        Show the &quot;Best value&quot; badge on this tour
      </label>

      <AdminNotice notice={notice} />

      <div className="flex flex-wrap justify-end gap-3 border-t border-gold/15 pt-5">
        <AppButton variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </AppButton>
        <AppButton type="submit" loading={isSaving}>
          {initial ? "Save changes" : "Add private tour"}
        </AppButton>
      </div>
    </form>
  );
}
