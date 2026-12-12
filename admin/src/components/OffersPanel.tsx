import { useState } from "react";
import { OFFERS } from "@shared/data/content/offers";
import {
  type Offer,
  OFFER_KINDS,
  type OfferKind,
  offersOfKind,
} from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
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
import { OfferForm } from "./OfferForm";

const SECTIONS: Record<OfferKind, { title: string; hint: string; addLabel: string }> = {
  van: {
    title: "Van transportation",
    hint: "Airport ↔ Coron Town transfers",
    addLabel: "+ Add van",
  },
  ferry: { title: "Ferry tickets", hint: "Ferry routes", addLabel: "+ Add ferry ticket" },
  extra: {
    title: "Extra services",
    hint: "Hotel booking, massage, rentals…",
    addLabel: "+ Add service",
  },
};

type Editing = { kind: OfferKind; offer?: Offer; sortOrder: number } | null;

function _priceText(offer: Offer): string {
  if (offer.price === undefined) return "No price shown";
  return `${formatPeso(offer.price)}${offer.priceUnit ? ` ${offer.priceUnit}` : ""}`;
}

/* Offers tab: van transfers, ferry tickets and extra services. */
export function OffersPanel() {
  const { offers, images } = useAdminServices();
  const { state, reload } = useEditableList(offers);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const all = state.status === "success" ? state.data : [];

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
      for (const kind of OFFER_KINDS) {
        for (const [index, offer] of offersOfKind(OFFERS, kind).entries()) {
          await offers.save({ ...offer, id: crypto.randomUUID() }, index);
        }
      }
      return `Copied the website's ${OFFERS.length} offers. You can edit them now.`;
    });

  const remove = (offer: Offer) => {
    if (!window.confirm(`Delete "${offer.title}"? It disappears from the website right away.`)) {
      return;
    }
    void run(offer.id, async () => {
      await offers.remove(offer.id);
      await images.remove([offer.image]).catch(() => undefined);
      return `Deleted "${offer.title}".`;
    });
  };

  const move = (list: readonly Offer[], index: number, step: -1 | 1) => {
    const ids = list.map((offer) => offer.id);
    const [moved] = ids.splice(index, 1);
    if (!moved) return;
    ids.splice(index + step, 0, moved);
    void run(moved, async () => {
      await offers.reorder(ids);
      return "New order saved.";
    });
  };

  const renderSection = (kind: OfferKind) => {
    const list = offersOfKind(all, kind);
    const section = SECTIONS[kind];
    return (
      <section key={kind} aria-labelledby={`offers-${kind}`} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id={`offers-${kind}`} className="font-semibold text-gold-light">
              {section.title} <span className="text-muted">({list.length})</span>
            </h3>
            <p className="text-xs text-muted">{section.hint}</p>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => setEditing({ kind, sortOrder: list.length })}
            className={SMALL_BUTTON}
          >
            {section.addLabel}
          </button>
        </div>
        {list.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 px-4 py-5 text-sm text-muted">
            None. This section is hidden on the website.
          </p>
        ) : (
          <ul className="space-y-3">
            {list.map((offer, index) => (
              <li
                key={offer.id}
                aria-busy={busy === offer.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/3 p-3 sm:flex-nowrap"
              >
                <img
                  src={assetUrl(offer.image)}
                  alt=""
                  loading="lazy"
                  className="h-16 w-24 shrink-0 rounded-xl bg-white/5 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{offer.title}</p>
                  <p className="mt-0.5 text-sm text-gold-light">{_priceText(offer)}</p>
                  {offer.kind === "ferry" && (offer.from || offer.to) && (
                    <p className="mt-0.5 text-xs text-muted">
                      {offer.from} ↔ {offer.to}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Move ${offer.title} up`}
                    disabled={index === 0 || busy !== null}
                    onClick={() => move(list, index, -1)}
                    className={ICON_BUTTON}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${offer.title} down`}
                    disabled={index === list.length - 1 || busy !== null}
                    onClick={() => move(list, index, 1)}
                    className={ICON_BUTTON}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => setEditing({ kind, offer, sortOrder: index })}
                    className={SMALL_BUTTON}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => remove(offer)}
                    className={DANGER_BUTTON}
                  >
                    {busy === offer.id ? "…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  };

  const renderBody = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading offers…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the offers"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (all.length === 0) {
          return (
            <EmptyState
              title="No offers in the database yet"
              message={`Until you add some, the Offers page keeps showing its built-in ${OFFERS.length} offers. Copy them here to start editing.`}
              action={
                <AppButton onClick={importBuiltIn} loading={busy === "import"}>
                  Copy the website&apos;s {OFFERS.length} offers here
                </AppButton>
              }
            />
          );
        }
        return <div className="space-y-8">{OFFER_KINDS.map(renderSection)}</div>;
    }
  };

  const editingTitle = editing?.offer
    ? `Edit ${editing.offer.title}`
    : editing
      ? `Add to ${SECTIONS[editing.kind].title}`
      : "";

  return (
    <div className={ADMIN_PANEL}>
      <div className="mb-5">
        <h2 className="font-serif text-2xl text-white">Offers</h2>
        <p className="mt-1 text-sm text-muted">
          Van transfers, ferry tickets and extra services on the Offers page. Changes show on the
          website straight away.
        </p>
      </div>

      <div className="mb-4">
        <AdminNotice notice={notice} />
      </div>

      {renderBody()}

      <Modal isOpen={editing !== null} onClose={() => setEditing(null)} title={editingTitle}>
        {editing && (
          <OfferForm
            key={editing.offer?.id ?? `new-${editing.kind}`}
            kind={editing.kind}
            initial={editing.offer}
            sortOrder={editing.sortOrder}
            onCancel={() => setEditing(null)}
            onSaved={(title) => {
              setEditing(null);
              setNotice({ kind: "success", text: `Saved "${title}". It's live on the website.` });
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
