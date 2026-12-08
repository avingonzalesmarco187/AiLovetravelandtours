import { useState } from "react";
import { TOUR_PACKAGES } from "@/data/content/tourPackages";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { assetUrl } from "@/lib/assetUrl";
import { formatPeso } from "@/lib/formatPeso";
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
import { TourPackageForm } from "./TourPackageForm";

type Editing = { mode: "new" } | { mode: "edit"; tourPackage: TourPackage; index: number } | null;

/** List of joiner tour packages: add, edit, delete and reorder. */
export function TourPackagesPanel() {
  const { tourPackages, images } = useAdminServices();
  const { state, reload } = useEditableList(tourPackages);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const packages = state.status === "success" ? state.data : [];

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
      for (const [index, tourPackage] of TOUR_PACKAGES.entries()) {
        await tourPackages.save(tourPackage, index);
      }
      return `Copied the website's ${TOUR_PACKAGES.length} packages. You can edit them now.`;
    });

  const remove = (tourPackage: TourPackage) => {
    const isSure = window.confirm(
      `Delete "${tourPackage.name}"? It disappears from the website right away.`,
    );
    if (!isSure) return;
    void run(tourPackage.id, async () => {
      await tourPackages.remove(tourPackage.id);
      // Uploaded photos go too; the website's own photos (images/…) are never touched.
      await images.remove(tourPackage.photos.map((photo) => photo.src)).catch(() => undefined);
      return `Deleted "${tourPackage.name}".`;
    });
  };

  const move = (index: number, step: -1 | 1) => {
    const ids = packages.map((tourPackage) => tourPackage.id);
    const [moved] = ids.splice(index, 1);
    if (!moved) return;
    ids.splice(index + step, 0, moved);
    void run(moved, async () => {
      await tourPackages.reorder(ids);
      return "New order saved.";
    });
  };

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading tour packages…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the tour packages"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (packages.length === 0) {
          return (
            <EmptyState
              title="No packages in the database yet"
              message={`Until you add some, the website keeps showing its built-in ${TOUR_PACKAGES.length} packages. Copy them here to start editing.`}
              action={
                <AppButton onClick={importBuiltIn} loading={busy === "import"}>
                  Copy the website&apos;s {TOUR_PACKAGES.length} packages here
                </AppButton>
              }
            />
          );
        }
        return (
          <ul className="space-y-3">
            {packages.map((tourPackage, index) => {
              const cover = tourPackage.photos[0];
              const isBusy = busy === tourPackage.id;
              return (
                <li
                  key={tourPackage.id}
                  aria-busy={isBusy}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/3 p-3 sm:flex-nowrap"
                >
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-white/5">
                    {cover && (
                      <img
                        src={assetUrl(cover.src)}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {tourPackage.name}
                      {tourPackage.badge && (
                        <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-[0.65rem] font-semibold text-gold uppercase">
                          {tourPackage.badge}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-gold-light">
                      {formatPeso(tourPackage.pricePerPax)}{" "}
                      <span className="text-muted">per person</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {tourPackage.stops.length} stops · {tourPackage.photos.length} photos ·{" "}
                      {tourPackage.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Move ${tourPackage.name} up`}
                      disabled={index === 0 || busy !== null}
                      onClick={() => move(index, -1)}
                      className={ICON_BUTTON}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${tourPackage.name} down`}
                      disabled={index === packages.length - 1 || busy !== null}
                      onClick={() => move(index, 1)}
                      className={ICON_BUTTON}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => setEditing({ mode: "edit", tourPackage, index })}
                      className={SMALL_BUTTON}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => remove(tourPackage)}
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
          <h2 className="font-serif text-2xl text-white">Tour packages</h2>
          <p className="mt-1 text-sm text-muted">
            The joiner tours on the Tour Packages page, in this order. Changes show on the website
            straight away.
          </p>
        </div>
        {state.status === "success" && packages.length > 0 && (
          <AppButton size="sm" onClick={() => setEditing({ mode: "new" })}>
            + Add package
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
        title={editing?.mode === "edit" ? `Edit ${editing.tourPackage.name}` : "Add a tour package"}
      >
        {editing && (
          <TourPackageForm
            key={editing.mode === "edit" ? editing.tourPackage.id : "new"}
            initial={editing.mode === "edit" ? editing.tourPackage : undefined}
            sortOrder={editing.mode === "edit" ? editing.index : packages.length}
            takenIds={packages.map((tourPackage) => tourPackage.id)}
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
