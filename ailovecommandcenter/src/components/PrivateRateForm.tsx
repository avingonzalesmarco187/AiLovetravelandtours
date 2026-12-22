import { type FormEvent, useId, useState } from "react";
import { GROUP_SIZES, type PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import {
  fromRateDraft,
  groupLabel,
  type PrivateRateDraft,
  toRateDraft,
} from "@admin/lib/privateRateForm";
import { AdminNotice, type Notice } from "./AdminNotice";
import { CcField } from "./command-center/CcField";
import { CC_GHOST, CC_PRIMARY } from "./command-center/ccStyles";
import { EditorPanel } from "./command-center/EditorPanel";

export interface PrivateRateFormProps {
  /* Pass an existing tour to edit it, or leave empty to create a new one. */
  initial?: PrivateTourRate;
  sortOrder: number;
  onSaved: (tour: string) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

/*
  Side panel for adding or editing a private tour: name, price per group size and the best value
  switch.
*/
export function PrivateRateForm({
  initial,
  sortOrder,
  onSaved,
  onCancel,
  onDelete,
}: PrivateRateFormProps) {
  const { privateTourRates } = useAdminServices();
  const formId = useId();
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

  const lastSize = GROUP_SIZES[GROUP_SIZES.length - 1];

  return (
    <EditorPanel
      eyebrow=""
      phoneEyebrow={initial ? "Editing private tour" : "New private tour"}
      title={initial ? "Edit tour" : "New tour"}
      phoneTitle={draft.tour.trim() || initial?.tour || "New private tour"}
      highlight="tour"
      onClose={onCancel}
      onDelete={onDelete}
      banner={
        <img
          src={assetUrl("images/destinations/kayangan-lake.jpg")}
          alt=""
          className="h-24 w-full object-cover"
        />
      }
      footer={
        <>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={isSaving}
              className="hidden min-h-10 items-center rounded-full border border-danger/60 px-6 text-sm font-semibold text-[#f08a8a] hover:bg-danger/10 lg:inline-flex"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className={`${CC_GHOST} flex-1 lg:ml-auto lg:flex-none`}
          >
            Cancel
          </button>
          <button
            type="submit"
            form={formId}
            disabled={isSaving}
            className={`${CC_PRIMARY} flex-[1.4] lg:flex-none`}
          >
            {isSaving ? "Saving…" : initial ? "Save changes" : "Add private tour"}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-3">
        <CcField label="Tour name">
          {({ id, inputClass }) => (
            <input
              id={id}
              value={draft.tour}
              onChange={(event) => setDraft({ ...draft, tour: event.target.value })}
              placeholder="Coron Island Tour A"
              className={inputClass}
            />
          )}
        </CcField>

        <fieldset>
          <legend className="sr-only">Price for the whole group, by group size</legend>
          <div className="grid grid-cols-2 gap-3">
            {GROUP_SIZES.map((size) => (
              <CcField key={size} label={groupLabel(size)}>
                {({ id, inputClass }) => (
                  <div className="relative">
                    <span
                      aria-hidden
                      className={cx(
                        "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm",
                        size === lastSize ? "font-semibold text-gold" : "text-cream",
                      )}
                    >
                      ₱
                    </span>
                    <input
                      id={id}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={50}
                      value={draft.prices[size]}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          prices: { ...draft.prices, [size]: event.target.value },
                        })
                      }
                      className={cx(
                        inputClass,
                        "pl-7",
                        size === lastSize && "font-semibold text-gold",
                      )}
                    />
                  </div>
                )}
              </CcField>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 border-t border-gold/10 pt-4">
          <span id={`${formId}-best`} className="text-sm font-semibold text-cream">
            Mark as Best value
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={draft.isBestValue}
            aria-labelledby={`${formId}-best`}
            onClick={() => setDraft({ ...draft, isBestValue: !draft.isBestValue })}
            className={cx(
              "relative h-7 w-12 flex-none rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
              draft.isBestValue ? "bg-gold" : "bg-[#33301f]",
            )}
          >
            <span
              className={cx(
                "absolute top-1 size-5 rounded-full bg-ink transition-[left]",
                draft.isBestValue ? "left-6" : "left-1",
              )}
            />
          </button>
        </div>

        <AdminNotice notice={notice} />
      </form>
    </EditorPanel>
  );
}
