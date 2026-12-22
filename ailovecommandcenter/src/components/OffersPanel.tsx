import { type DragEvent, useState } from "react";
import { OFFERS } from "@shared/data/content/offers";
import {
  type Offer,
  OFFER_KINDS,
  type OfferKind,
  offersOfKind,
} from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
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
import { CC_ICON_BUTTON, CC_OUTLINE, CC_PRIMARY } from "./command-center/ccStyles";
import {
  matchesQuery,
  useCommandCenter,
  useReportCount,
} from "./command-center/CommandCenterContext";
import { MobileActionBar } from "./command-center/MobileActionBar";
import { MobileSearch } from "./command-center/MobileSearch";
import { PageHeader } from "./command-center/PageHeader";
import { OfferForm } from "./OfferForm";

const SECTIONS: Record<OfferKind, string> = {
  van: "Van transportation",
  ferry: "Ferry tickets",
  extra: "Extra services",
};

const ADD_PILL =
  "inline-flex min-h-9 flex-none items-center rounded-full bg-gold px-4 text-xs font-bold text-ink transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50";

type Editing = { kind: OfferKind; offer?: Offer; sortOrder: number } | null;

function priceText(offer: Offer): string | null {
  if (offer.price === undefined) return null;
  return `${formatPeso(offer.price)}${offer.priceUnit ? ` ${offer.priceUnit}` : ""}`;
}

/* The short line under the offer title. */
function subtitleOf(offer: Offer): string {
  switch (offer.kind) {
    case "van":
      return offer.routes[0]?.label ?? offer.features[0]?.label ?? "";
    case "ferry":
      return [offer.from, offer.to].filter(Boolean).join(" → ");
    case "extra":
      return offer.description;
  }
}

/* Offers page: van transfers, ferry tickets and extra services, each in its own card. */
export function OffersPanel() {
  const { offers, images } = useAdminServices();
  const { query } = useCommandCenter();
  const { state, reload } = useEditableList(offers);
  const [editing, setEditing] = useState<Editing>(null);
  const [isChoosingKind, setIsChoosingKind] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ kind: OfferKind; from: number; over: number | null } | null>(
    null,
  );

  const all = state.status === "success" ? state.data : [];
  useReportCount("offers", state.status === "success" ? all.length : null);
  const isFiltering = query.trim() !== "";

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

  const reorder = (list: readonly Offer[], from: number, to: number) => {
    const moved = list[from];
    if (from === to || !moved) return;
    const ids = moveItem(
      list.map((offer) => offer.id),
      from,
      to,
    );
    void run(moved.id, async () => {
      await offers.reorder(ids);
      return "New order saved.";
    });
  };

  const addTo = (kind: OfferKind) => {
    setIsChoosingKind(false);
    setEditing({ kind, sortOrder: offersOfKind(all, kind).length });
  };

  const renderGroup = (kind: OfferKind) => {
    const list = offersOfKind(all, kind);
    const shown = list
      .map((offer, index) => ({ offer, index }))
      .filter(({ offer }) =>
        matchesQuery(query, offer.title, subtitleOf(offer), priceText(offer) ?? ""),
      );
    const canDrag = !isFiltering && busy === null;
    return (
      <section
        key={kind}
        aria-labelledby={`offers-${kind}`}
        className="rounded-2xl border border-gold/35 bg-[#110f0c] p-4 lg:min-h-[27rem] lg:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={`offers-${kind}`} className="font-serif text-lg text-cream lg:text-xl">
              {SECTIONS[kind]}
            </h2>
            <p className="mt-1 hidden text-xs text-muted lg:block">
              {list.length} {list.length === 1 ? "offer" : "offers"}
            </p>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => addTo(kind)}
            className={ADD_PILL}
          >
            + Add
          </button>
        </div>

        {list.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-white/15 px-4 py-5 text-sm text-muted">
            None yet. This group is hidden on the website.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 lg:mt-5 lg:space-y-0">
            {shown.map(({ offer, index }) => {
              const price = priceText(offer);
              const badge = offer.kind === "van" ? offer.badge : undefined;
              const isOver = drag?.kind === kind && drag.over === index && drag.from !== index;
              return (
                <li
                  key={offer.id}
                  aria-busy={busy === offer.id}
                  draggable={canDrag}
                  onDragStart={() => setDrag({ kind, from: index, over: null })}
                  onDragOver={(event: DragEvent) => {
                    if (drag?.kind !== kind) return;
                    event.preventDefault();
                    setDrag({ ...drag, over: index });
                  }}
                  onDragEnd={() => setDrag(null)}
                  onDrop={(event: DragEvent) => {
                    event.preventDefault();
                    if (drag?.kind === kind) reorder(list, drag.from, index);
                    setDrag(null);
                  }}
                  className={cx(
                    "flex items-start gap-3 rounded-xl bg-[#1d1a14] p-2 lg:rounded-none lg:border-t-8 lg:border-[#2a2618] lg:bg-transparent lg:px-0 lg:py-3",
                    isOver && "ring-1 ring-gold",
                    drag?.kind === kind && drag.from === index && "opacity-40",
                  )}
                >
                  <span
                    aria-hidden
                    className={cx(
                      "hidden self-center text-muted lg:block",
                      canDrag && "cursor-grab",
                    )}
                  >
                    <CcIcon name="grip" className="size-3.5" />
                  </span>
                  <img
                    src={assetUrl(offer.image)}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="size-9 flex-none rounded object-cover lg:size-[4.7rem]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-cream">{offer.title}</p>
                    <p className="hidden truncate text-[0.7rem] text-muted lg:block">
                      {subtitleOf(offer)}
                    </p>
                    <p
                      className={cx(
                        "mt-0.5 text-[0.7rem] lg:mt-2 lg:text-sm",
                        price ? "font-bold text-gold" : "text-muted",
                      )}
                    >
                      {price ?? "Price not set"}
                    </p>
                    {badge && (
                      <span className="mt-2 inline-block rounded-full bg-[#3a2f12] px-2.5 py-1 text-[0.65rem] font-semibold whitespace-nowrap text-gold">
                        {badge}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-none flex-col items-end gap-1.5">
                    <div className="hidden gap-1.5 lg:flex">
                      <button
                        type="button"
                        aria-label={`Move ${offer.title} up`}
                        disabled={index === 0 || !canDrag}
                        onClick={() => reorder(list, index, index - 1)}
                        className={`${CC_ICON_BUTTON} bg-[#1d1a14]`}
                      >
                        <CcIcon name="up" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${offer.title} down`}
                        disabled={index === list.length - 1 || !canDrag}
                        onClick={() => reorder(list, index, index + 1)}
                        className={`${CC_ICON_BUTTON} bg-[#1d1a14]`}
                      >
                        <CcIcon name="down" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => setEditing({ kind, offer, sortOrder: index })}
                        className="min-h-9 rounded-full px-2 text-xs font-semibold text-gold lg:border lg:border-gold/40 lg:px-4"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${offer.title}`}
                        disabled={busy !== null}
                        onClick={() => remove(offer)}
                        className="grid size-9 place-items-center rounded-lg text-muted hover:text-danger lg:bg-[#1d1a14]"
                      >
                        <CcIcon name="close" className="size-3" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            {shown.length === 0 && (
              <li className="py-4 text-center text-xs text-muted">No offers match.</li>
            )}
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
                <button
                  type="button"
                  onClick={importBuiltIn}
                  disabled={busy === "import"}
                  className={CC_PRIMARY}
                >
                  {busy === "import"
                    ? "Copying…"
                    : `Copy the website's ${OFFERS.length} offers here`}
                </button>
              }
            />
          );
        }
        return (
          <>
            <MobileSearch placeholder="Search offers…" />
            <div className="grid gap-3 lg:grid-cols-3 lg:gap-7">{OFFER_KINDS.map(renderGroup)}</div>
            <p className="mt-6 text-sm text-muted italic">
              An empty group is hidden on the website.
            </p>
          </>
        );
    }
  };

  const editingTitle = editing?.offer
    ? `Edit ${editing.offer.title}`
    : editing
      ? `Add to ${SECTIONS[editing.kind]}`
      : "";

  return (
    <>
      <div className="lg:hidden">
        <h1 className="font-serif text-3xl text-cream">
          Offers &amp; <em className="text-gold-soft">services</em>
        </h1>
        <p className="mt-1 mb-4 text-xs text-muted">Empty groups stay hidden.</p>
      </div>
      <div className="hidden lg:block">
        <PageHeader
          title="Offers &"
          highlight="services"
          description="Everything guests can book from the website. Edits go live the moment you save."
        />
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

      <Modal
        isOpen={isChoosingKind}
        onClose={() => setIsChoosingKind(false)}
        title="Add an offer"
        subtitle="Which group does it belong to?"
      >
        <div className="grid gap-3">
          {OFFER_KINDS.map((kind) => (
            <button key={kind} type="button" onClick={() => addTo(kind)} className={CC_OUTLINE}>
              {SECTIONS[kind]}
            </button>
          ))}
        </div>
      </Modal>

      {state.status === "success" && all.length > 0 && (
        <MobileActionBar addLabel="+ Add offer" onAdd={() => setIsChoosingKind(true)} />
      )}
    </>
  );
}
