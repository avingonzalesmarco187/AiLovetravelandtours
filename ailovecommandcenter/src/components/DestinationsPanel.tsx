import { useState } from "react";
import { DESTINATIONS } from "@shared/data/content/destinations";
import type { Destination } from "@shared/domain/entities/Destination";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { moveItem } from "@admin/lib/packageCategory";
import { AdminNotice, type Notice } from "./AdminNotice";
import { CcIcon } from "./command-center/CcIcon";
import { CC_PRIMARY } from "./command-center/ccStyles";
import {
  matchesQuery,
  useCommandCenter,
  useReportCount,
} from "./command-center/CommandCenterContext";
import { MobileActionBar } from "./command-center/MobileActionBar";
import { MobileSearch } from "./command-center/MobileSearch";
import { PageHeader } from "./command-center/PageHeader";
import { DestinationForm } from "./DestinationForm";

type Editing = { mode: "new" } | { mode: "edit"; destination: Destination; index: number } | null;

const ROUND_BUTTON =
  "grid size-9 flex-none place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold/10 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-gold";
const PILL_BUTTON =
  "min-h-9 flex-1 rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-40";

/* Destinations page: add, edit, delete and reorder destinations. */
export function DestinationsPanel() {
  const { destinations, images } = useAdminServices();
  const { query } = useCommandCenter();
  const { state, reload } = useEditableList(destinations);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const places = state.status === "success" ? state.data : [];
  useReportCount("destinations", state.status === "success" ? places.length : null);
  const visible = places
    .map((destination, index) => ({ destination, index }))
    .filter(({ destination }) =>
      matchesQuery(query, destination.name, destination.description, ...destination.highlights),
    );
  const canMove = !query.trim() && busy === null;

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
      /* Also deletes the uploaded photo. Photos from the images/ folder are kept. */
      await images.remove([destination.image]).catch(() => undefined);
      return `Deleted "${destination.name}".`;
    });
  };

  const move = (index: number, step: -1 | 1) => {
    const moved = places[index];
    if (!moved) return;
    const ids = moveItem(
      places.map((destination) => destination.id),
      index,
      index + step,
    );
    void run(moved.id, async () => {
      await destinations.reorder(ids);
      return "New order saved.";
    });
  };

  const openNew = () => setEditing({ mode: "new" });

  const renderActions = (destination: Destination, index: number) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={`Move ${destination.name} up`}
        disabled={index === 0 || !canMove}
        onClick={() => move(index, -1)}
        className={ROUND_BUTTON}
      >
        <CcIcon name="up" />
      </button>
      <button
        type="button"
        aria-label={`Move ${destination.name} down`}
        disabled={index === places.length - 1 || !canMove}
        onClick={() => move(index, 1)}
        className={ROUND_BUTTON}
      >
        <CcIcon name="down" />
      </button>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => setEditing({ mode: "edit", destination, index })}
        className={cx(PILL_BUTTON, "border-gold/40 text-gold hover:bg-gold/10")}
      >
        Edit
      </button>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => remove(destination)}
        className={cx(
          PILL_BUTTON,
          "border-white/20 text-muted hover:border-danger hover:text-danger",
        )}
      >
        {busy === destination.id ? "…" : "Delete"}
      </button>
    </div>
  );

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
                <button
                  type="button"
                  onClick={importBuiltIn}
                  disabled={busy === "import"}
                  className={CC_PRIMARY}
                >
                  {busy === "import"
                    ? "Copying…"
                    : `Copy the website's ${DESTINATIONS.length} destinations here`}
                </button>
              }
            />
          );
        }
        return (
          <>
            <MobileSearch placeholder="Search destinations…" />
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] sm:gap-4">
              {visible.map(({ destination, index }) => (
                <li
                  key={destination.id}
                  aria-busy={busy === destination.id}
                  className="overflow-hidden rounded-2xl border border-gold/70 bg-[#110f0c] max-sm:flex max-sm:gap-3 max-sm:p-2"
                >
                  <div className="relative flex-none max-sm:w-24">
                    <img
                      src={assetUrl(destination.image)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover max-sm:min-h-20 max-sm:rounded-lg sm:h-32"
                    />
                    <span className="absolute top-2.5 left-2.5 hidden size-8 place-items-center rounded-full bg-gold text-[0.7rem] font-bold text-ink sm:grid">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col sm:p-3.5">
                    <h2 className="font-serif text-base leading-tight text-cream sm:min-h-12 sm:text-xl">
                      {destination.name}
                    </h2>
                    <p className="mt-1 text-[0.7rem] text-muted sm:mt-2 sm:min-h-16 sm:text-xs">
                      {destination.description}
                    </p>
                    {destination.highlights.length > 0 && (
                      <>
                        <ul className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
                          {destination.highlights.map((highlight) => (
                            <li
                              key={highlight}
                              className="rounded-full border border-gold/45 px-2.5 py-1 text-[0.65rem] font-semibold text-gold-light"
                            >
                              {highlight}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-1 text-[0.65rem] font-semibold text-gold sm:hidden">
                          {destination.highlights.join(", ")}
                        </p>
                      </>
                    )}
                    <div className="mt-2 sm:mt-4">{renderActions(destination, index)}</div>
                  </div>
                </li>
              ))}
            </ul>
            {visible.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">No destinations match.</p>
            )}
            <p className="mt-5 hidden text-sm text-muted sm:block">
              Order numbers set the sequence on the website. Changes publish the moment you save.
            </p>
          </>
        );
    }
  };

  const hasList = state.status === "success" && places.length > 0;

  return (
    <>
      <div className="sm:hidden">
        <h1 className="font-serif text-3xl text-gold-soft italic">Destinations</h1>
        <p className="mt-1 mb-4 text-xs text-muted">
          {places.length} {places.length === 1 ? "destination" : "destinations"} live
        </p>
      </div>
      <div className="hidden sm:block">
        <PageHeader
          title=""
          highlight="Destinations"
          description={`${places.length || "The"} places on the Destinations page, in website order.`}
          action={
            hasList ? (
              <button type="button" onClick={openNew} className={CC_PRIMARY}>
                + Add destination
              </button>
            ) : undefined
          }
        />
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

      {hasList && <MobileActionBar addLabel="+ Add destination" onAdd={openNew} />}
    </>
  );
}
