import { useState } from "react";
import { PRIVATE_TOUR_RATES } from "@/data/content/privateTourRates";
import { GROUP_SIZES, type PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import { cx } from "@/lib/classnames";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { FIELD_INPUT, FIELD_LABEL } from "@/presentation/components/ui/FormField";
import { toError } from "@/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import {
  fromRateDraft,
  isSameDraft,
  type PrivateRateDraft,
  toRateDraft,
} from "@admin/lib/privateRateForm";
import { AdminNotice, type Notice } from "./AdminNotice";
import { ADMIN_PANEL, DANGER_BUTTON, SMALL_BUTTON } from "./adminStyles";

interface RateCardProps {
  /** Missing for a tour that hasn't been saved yet. */
  rate?: PrivateTourRate;
  id: string;
  sortOrder: number;
  onDone: (notice: Notice, options?: { discardNew?: boolean }) => void;
}

/** One private tour: name, a price per group size, "best value", Save and Delete. */
function RateCard({ rate, id, sortOrder, onDone }: RateCardProps) {
  const { privateTourRates } = useAdminServices();
  const [saved, setSaved] = useState<PrivateRateDraft>(() => toRateDraft(rate));
  const [draft, setDraft] = useState<PrivateRateDraft>(saved);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isNew = rate === undefined;
  const hasChanges = isNew || !isSameDraft(draft, saved);

  const save = async () => {
    const result = fromRateDraft(id, draft);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setBusy("save");
    setError(null);
    try {
      const savedRate = await privateTourRates.save(result.rate, sortOrder);
      setSaved(toRateDraft(savedRate));
      onDone(
        { kind: "success", text: `Saved "${savedRate.tour}". It's live on the website.` },
        { discardNew: isNew },
      );
    } catch (caught) {
      setError(toError(caught).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (isNew) {
      onDone(null, { discardNew: true });
      return;
    }
    if (!window.confirm(`Delete the private "${saved.tour}" tour from the website?`)) return;
    setBusy("delete");
    try {
      await privateTourRates.remove(id);
      onDone({ kind: "success", text: `Deleted "${saved.tour}".` });
    } catch (caught) {
      setError(toError(caught).message);
      setBusy(null);
    }
  };

  return (
    <li
      className={cx(
        "rounded-2xl border p-4 transition-colors sm:p-5",
        hasChanges ? "border-gold/50 bg-gold/5" : "border-white/10 bg-white/3",
      )}
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-48 flex-1 flex-col gap-1.5">
          <span className={FIELD_LABEL}>Tour name</span>
          <input
            value={draft.tour}
            onChange={(event) => setDraft({ ...draft, tour: event.target.value })}
            placeholder="Coron Island Tour A"
            className={`${FIELD_INPUT} border-gold/28`}
          />
        </label>
        <label className="flex h-12 items-center gap-2 text-sm text-parchment">
          <input
            type="checkbox"
            checked={draft.isBestValue}
            onChange={(event) => setDraft({ ...draft, isBestValue: event.target.checked })}
            className="size-4 accent-gold"
          />
          Best value badge
        </label>
      </div>

      <fieldset className="mt-4">
        <legend className={FIELD_LABEL}>Price per person (₱) by group size</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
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
                className={`${FIELD_INPUT} border-gold/28`}
              />
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        {hasChanges && !isNew && (
          <>
            <span className="mr-auto text-xs text-gold-light">Unsaved changes</span>
            <button type="button" onClick={() => setDraft(saved)} className={SMALL_BUTTON}>
              Undo
            </button>
          </>
        )}
        <button type="button" onClick={remove} disabled={busy !== null} className={DANGER_BUTTON}>
          {busy === "delete" ? "Deleting…" : isNew ? "Discard" : "Delete"}
        </button>
        <AppButton size="sm" onClick={save} loading={busy === "save"} disabled={!hasChanges}>
          {isNew ? "Add tour" : "Save"}
        </AppButton>
      </div>
    </li>
  );
}

/** Private tour prices: every tour's per-person rate for each group size. */
export function PrivateRatesPanel() {
  const { privateTourRates } = useAdminServices();
  const { state, reload } = useEditableList(privateTourRates);
  const [newIds, setNewIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [isImporting, setIsImporting] = useState(false);

  const rates = state.status === "success" ? state.data : [];

  const importBuiltIn = async () => {
    setIsImporting(true);
    setNotice(null);
    try {
      for (const [index, rate] of PRIVATE_TOUR_RATES.entries()) {
        await privateTourRates.save({ ...rate, id: crypto.randomUUID() }, index);
      }
      setNotice({
        kind: "success",
        text: `Copied the website's ${PRIVATE_TOUR_RATES.length} private tours. You can edit them now.`,
      });
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setIsImporting(false);
      reload();
    }
  };

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading private tour prices…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the private tour prices"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (rates.length === 0 && newIds.length === 0) {
          return (
            <EmptyState
              title="No private tours in the database yet"
              message={`Until you add some, the website keeps showing its built-in ${PRIVATE_TOUR_RATES.length} private tours. Copy them here to start editing.`}
              action={
                <AppButton onClick={importBuiltIn} loading={isImporting}>
                  Copy the website&apos;s {PRIVATE_TOUR_RATES.length} private tours here
                </AppButton>
              }
            />
          );
        }
        return (
          <ul className="space-y-4">
            {rates.map((rate, index) => (
              // Re-mounts after a reload so the card shows what was saved.
              <RateCard
                key={`${rate.id}-${JSON.stringify(rate)}`}
                id={rate.id}
                rate={rate}
                sortOrder={index}
                onDone={(next) => {
                  setNotice(next);
                  reload();
                }}
              />
            ))}
            {newIds.map((id, index) => (
              <RateCard
                key={id}
                id={id}
                sortOrder={rates.length + index}
                onDone={(next, options) => {
                  setNotice(next);
                  if (options?.discardNew) {
                    setNewIds((current) => current.filter((newId) => newId !== id));
                  }
                  if (next) reload();
                }}
              />
            ))}
          </ul>
        );
    }
  };

  return (
    <div className={ADMIN_PANEL}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-white">Private tour prices</h2>
          <p className="mt-1 text-sm text-muted">
            Per-person rates on the Tour Packages page. Change a price, then press Save on that
            tour.
          </p>
        </div>
        {state.status === "success" && (rates.length > 0 || newIds.length > 0) && (
          <AppButton
            size="sm"
            onClick={() => setNewIds((current) => [...current, crypto.randomUUID()])}
          >
            + Add private tour
          </AppButton>
        )}
      </div>

      <div className="mb-4">
        <AdminNotice notice={notice} />
      </div>

      {renderBody()}
    </div>
  );
}
