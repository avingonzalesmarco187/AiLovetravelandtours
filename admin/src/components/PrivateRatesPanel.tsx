import { useState } from "react";
import { PRIVATE_TOUR_RATES } from "@shared/data/content/privateTourRates";
import { GROUP_SIZES, type PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { formatPeso } from "@shared/lib/formatPeso";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { AppButton } from "@shared/components/ui/AppButton";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { AdminNotice, type Notice } from "./AdminNotice";
import { ADMIN_PANEL, DANGER_BUTTON, ICON_BUTTON, SMALL_BUTTON } from "./adminStyles";
import { PrivateRateForm } from "./PrivateRateForm";

type Editing = { mode: "new" } | { mode: "edit"; rate: PrivateTourRate; index: number } | null;

/* Private tour prices tab: add, edit, delete and reorder tours. */
export function PrivateRatesPanel() {
  const { privateTourRates } = useAdminServices();
  const { state, reload } = useEditableList(privateTourRates);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const rates = state.status === "success" ? state.data : [];

  const run = async (key: string, action: () => Promise<string>) => {
    setBusy(key);
    setNotice(null);
    try {
      setNotice({ kind: "success", text: await action() });
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setBusy(null);
      reload();
    }
  };

  const importBuiltIn = () =>
    run("import", async () => {
      for (const [index, rate] of PRIVATE_TOUR_RATES.entries()) {
        await privateTourRates.save({ ...rate, id: crypto.randomUUID() }, index);
      }
      return `Copied the website's ${PRIVATE_TOUR_RATES.length} private tours. You can edit them now.`;
    });

  const remove = (rate: PrivateTourRate) => {
    if (!window.confirm(`Delete the private "${rate.tour}" tour from the website?`)) return;
    void run(rate.id, async () => {
      await privateTourRates.remove(rate.id);
      return `Deleted "${rate.tour}".`;
    });
  };

  const move = (index: number, step: -1 | 1) => {
    const ids = rates.map((rate) => rate.id);
    const [moved] = ids.splice(index, 1);
    if (!moved) return;
    ids.splice(index + step, 0, moved);
    void run(moved, async () => {
      await privateTourRates.reorder(ids);
      return "New order saved.";
    });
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
        if (rates.length === 0) {
          return (
            <EmptyState
              title="No private tours in the database yet"
              message={`Until you add some, the website keeps showing its built-in ${PRIVATE_TOUR_RATES.length} private tours. Copy them here to start editing.`}
              action={
                <AppButton onClick={importBuiltIn} loading={busy === "import"}>
                  Copy the website&apos;s {PRIVATE_TOUR_RATES.length} private tours here
                </AppButton>
              }
            />
          );
        }
        return (
          <ul className="space-y-3">
            {rates.map((rate, index) => {
              const isBusy = busy === rate.id;
              return (
                <li
                  key={rate.id}
                  aria-busy={isBusy}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/3 p-4 sm:flex-nowrap"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {rate.tour}
                      {rate.isBestValue && (
                        <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-[0.65rem] font-semibold text-gold uppercase">
                          Best value
                        </span>
                      )}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted">
                      {GROUP_SIZES.map((size) => (
                        <span key={size}>
                          {size}{" "}
                          <span className="text-gold-light">
                            {formatPeso(rate.ratesPerPax[size])}
                          </span>
                        </span>
                      ))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Move ${rate.tour} up`}
                      disabled={index === 0 || busy !== null}
                      onClick={() => move(index, -1)}
                      className={ICON_BUTTON}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${rate.tour} down`}
                      disabled={index === rates.length - 1 || busy !== null}
                      onClick={() => move(index, 1)}
                      className={ICON_BUTTON}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => setEditing({ mode: "edit", rate, index })}
                      className={SMALL_BUTTON}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => remove(rate)}
                      className={DANGER_BUTTON}
                    >
                      {isBusy ? "…" : "Delete"}
                    </button>
                  </div>
                </li>
              );
            })}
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
            Per-person rates on the Tour Packages page, in this order. Changes show on the website
            straight away.
          </p>
        </div>
        {state.status === "success" && rates.length > 0 && (
          <AppButton size="sm" onClick={() => setEditing({ mode: "new" })}>
            + Add private tour
          </AppButton>
        )}
      </div>

      <div className="mb-4">
        <AdminNotice notice={notice} />
      </div>

      {renderBody()}

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? `Edit ${editing.rate.tour}` : "Add a private tour"}
      >
        {editing && (
          <PrivateRateForm
            key={editing.mode === "edit" ? editing.rate.id : "new"}
            initial={editing.mode === "edit" ? editing.rate : undefined}
            sortOrder={editing.mode === "edit" ? editing.index : rates.length}
            onCancel={() => setEditing(null)}
            onSaved={(tour) => {
              setEditing(null);
              setNotice({ kind: "success", text: `Saved "${tour}". It's live on the website.` });
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
