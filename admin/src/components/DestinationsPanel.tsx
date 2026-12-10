import { useState } from "react";
import { DESTINATIONS } from "@/data/content/destinations";
import type { Destination } from "@/domain/entities/Destination";
import { assetUrl } from "@/lib/assetUrl";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { Modal } from "@/presentation/components/ui/Modal";
import { toError } from "@/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { AdminNotice, type Notice } from "./AdminNotice";
import { ADMIN_PANEL, DANGER_BUTTON, ICON_BUTTON, SMALL_BUTTON } from "./adminStyles";
import { DestinationForm } from "./DestinationForm";

type Editing = { mode: "new" } | { mode: "edit"; destination: Destination; index: number } | null;

/** The places on the Destinations page: add, edit, delete and reorder. */
export function DestinationsPanel() {
  const { destinations, images } = useAdminServices();
  const { state, reload } = useEditableList(destinations);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const places = state.status === "success" ? state.data : [];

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
      for (const [index, destination] of DESTINATIONS.entries()) {
        await destinations.save(destination, index);
      }
      return `Copied the website's ${DESTINATIONS.length} destinations. You can edit them now.`;
    });

  const remove = (destination: Destination) => {
    const isSure = window.confirm(
      `Delete "${destination.name}"? It disappears from the website right away.`,
    );
    if (!isSure) return;
    void run(destination.id, async () => {
      await destinations.remove(destination.id);
      // An uploaded photo goes too; the website's own photos (images/…) are never touched.
      await images.remove([destination.image]).catch(() => undefined);
      return `Deleted "${destination.name}".`;
    });
  };

  const move = (index: number, step: -1 | 1) => {
    const ids = places.map((destination) => destination.id);
    const [moved] = ids.splice(index, 1);
    if (!moved) return;
    ids.splice(index + step, 0, moved);
    void run(moved, async () => {
      await destinations.reorder(ids);
      return "New order saved.";
    });
  };

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading destinations…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the destinations"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (places.length === 0) {
          return (
            <EmptyState
              title="No destinations in the database yet"
              message={`Until you add some, the website keeps showing its built-in ${DESTINATIONS.length} destinations. Copy them here to start editing.`}
              action={
                <AppButton onClick={importBuiltIn} loading={busy === "import"}>
                  Copy the website&apos;s {DESTINATIONS.length} destinations here
                </AppButton>
              }
            />
          );
        }
        return (
          <ul className="space-y-3">
            {places.map((destination, index) => {
              const isBusy = busy === destination.id;
              return (
                <li
                  key={destination.id}
                  aria-busy={isBusy}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/3 p-3 sm:flex-nowrap"
                >
                  <img
                    src={assetUrl(destination.image)}
                    alt=""
                    loading="lazy"
                    className="h-16 w-24 shrink-0 rounded-xl bg-white/5 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{destination.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-parchment">
                      {destination.description}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {destination.highlights.length > 0
                        ? destination.highlights.join(" · ")
                        : "No highlights"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Move ${destination.name} up`}
                      disabled={index === 0 || busy !== null}
                      onClick={() => move(index, -1)}
                      className={ICON_BUTTON}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${destination.name} down`}
                      disabled={index === places.length - 1 || busy !== null}
                      onClick={() => move(index, 1)}
                      className={ICON_BUTTON}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => setEditing({ mode: "edit", destination, index })}
                      className={SMALL_BUTTON}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => remove(destination)}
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
          <h2 className="font-serif text-2xl text-white">Destinations</h2>
          <p className="mt-1 text-sm text-muted">
            The places on the Destinations page, in this order. Changes show on the website straight
            away.
          </p>
        </div>
        {state.status === "success" && places.length > 0 && (
          <AppButton size="sm" onClick={() => setEditing({ mode: "new" })}>
            + Add destination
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
        title={editing?.mode === "edit" ? `Edit ${editing.destination.name}` : "Add a destination"}
      >
        {editing && (
          <DestinationForm
            key={editing.mode === "edit" ? editing.destination.id : "new"}
            initial={editing.mode === "edit" ? editing.destination : undefined}
            sortOrder={editing.mode === "edit" ? editing.index : places.length}
            takenIds={places.map((destination) => destination.id)}
            onCancel={() => setEditing(null)}
            onSaved={(name) => {
              setEditing(null);
              setNotice({ kind: "success", text: `Saved "${name}". It's live on the website.` });
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
