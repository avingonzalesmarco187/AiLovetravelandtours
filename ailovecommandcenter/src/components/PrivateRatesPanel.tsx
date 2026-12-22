import { type DragEvent, useState } from "react";
import { PRIVATE_TOUR_RATES } from "@shared/data/content/privateTourRates";
import { GROUP_SIZES, type PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { moveItem } from "@admin/lib/packageCategory";
import { groupLabel } from "@admin/lib/privateRateForm";
import { AdminNotice, type Notice } from "./AdminNotice";
import { CC_CARD, CC_PRIMARY, CC_TEXT_ACTION } from "./command-center/ccStyles";
import {
  matchesQuery,
  useCommandCenter,
  useReportCount,
} from "./command-center/CommandCenterContext";
import { MobileActionBar } from "./command-center/MobileActionBar";
import { MobileSearch } from "./command-center/MobileSearch";
import { PageHeader } from "./command-center/PageHeader";
import { PrivateRateForm } from "./PrivateRateForm";

type Editing = { mode: "new" } | { mode: "edit"; rate: PrivateTourRate; index: number } | null;

const LAST_SIZE = GROUP_SIZES[GROUP_SIZES.length - 1];

/* Private tour prices page: add, edit, delete and reorder tours. */
export function PrivateRatesPanel() {
  const { privateTourRates } = useAdminServices();
  const { query } = useCommandCenter();
  const { state, reload } = useEditableList(privateTourRates);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const rates = state.status === "success" ? state.data : [];
  useReportCount("private-tours", state.status === "success" ? rates.length : null);
  const visible = rates
    .map((rate, index) => ({ rate, index }))
    .filter(({ rate }) => matchesQuery(query, rate.tour, rate.isBestValue ? "best value" : ""));
  const canDrag = !query.trim() && busy === null;
  const editingId = editing?.mode === "edit" ? editing.rate.id : null;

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
    if (editingId === rate.id) setEditing(null);
    void run(rate.id, async () => {
      await privateTourRates.remove(rate.id);
      return `Deleted "${rate.tour}".`;
    });
  };

  const reorder = (from: number, to: number) => {
    const moved = rates[from];
    if (from === to || !moved) return;
    const ids = moveItem(
      rates.map((rate) => rate.id),
      from,
      to,
    );
    void run(moved.id, async () => {
      await privateTourRates.reorder(ids);
      return "New order saved.";
    });
  };

  const dragProps = (index: number) =>
    canDrag
      ? {
          draggable: true,
          onDragStart: () => setDragFrom(index),
          onDragOver: (event: DragEvent) => {
            event.preventDefault();
            setDragOver(index);
          },
          onDragEnd: () => {
            setDragFrom(null);
            setDragOver(null);
          },
          onDrop: (event: DragEvent) => {
            event.preventDefault();
            if (dragFrom !== null) reorder(dragFrom, index);
            setDragFrom(null);
            setDragOver(null);
          },
        }
      : {};

  const openNew = () => setEditing({ mode: "new" });
  const openEdit = (rate: PrivateTourRate, index: number) =>
    setEditing({ mode: "edit", rate, index });

  const renderTable = () => (
    <div className={`${CC_CARD} hidden overflow-x-auto p-3 sm:block`}>
      <table className="w-full min-w-[40rem] text-sm">
        <thead>
          <tr className="text-[0.68rem] font-semibold text-muted">
            <th scope="col" className="w-10 px-3 py-5 text-left font-semibold">
              #
            </th>
            <th scope="col" className="px-3 py-5 text-left font-semibold">
              Private tour
            </th>
            {GROUP_SIZES.map((size) => (
              <th key={size} scope="col" className="px-3 py-5 text-right font-semibold">
                {groupLabel(size)}
              </th>
            ))}
            <th scope="col" className="px-3 py-5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map(({ rate, index }) => {
            const isHighlighted = rate.id === editingId || (editingId === null && rate.isBestValue);
            return (
              <tr
                key={rate.id}
                aria-busy={busy === rate.id}
                {...dragProps(index)}
                className={cx(
                  "border-b border-white/6 last:border-b-0",
                  isHighlighted && "bg-[#2a2213]",
                  dragOver === index && dragFrom !== index && "bg-gold/12",
                  dragFrom === index && "opacity-40",
                  canDrag && "cursor-grab active:cursor-grabbing",
                )}
              >
                <td className="px-3 py-6 text-muted">{index + 1}</td>
                <td className="px-3 py-6">
                  <span className="block font-semibold text-cream">{rate.tour}</span>
                  {rate.isBestValue && (
                    <span className="block font-semibold text-cream">★ Best value</span>
                  )}
                </td>
                {GROUP_SIZES.map((size) => (
                  <td
                    key={size}
                    className={cx(
                      "px-3 py-6 text-right",
                      size === LAST_SIZE ? "font-semibold text-gold" : "text-parchment",
                    )}
                  >
                    {formatPeso(rate.ratesPerPax[size])}
                  </td>
                ))}
                <td className="px-3 py-6 text-right">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => openEdit(rate, index)}
                    aria-label={`Edit ${rate.tour}`}
                    className={`${CC_TEXT_ACTION} text-xs`}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {visible.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">No private tours match.</p>
      )}
    </div>
  );

  const renderCards = () => (
    <div className="sm:hidden">
      <MobileSearch placeholder="Search private tours…" />
      <ul className="space-y-3">
        {visible.map(({ rate, index }) => (
          <li
            key={rate.id}
            aria-busy={busy === rate.id}
            className={cx(
              "rounded-2xl border p-4",
              rate.isBestValue ? "border-gold/70 bg-[#1f1a0e]" : "border-gold/20 bg-[#14120e]",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-cream">{rate.tour}</p>
                {rate.isBestValue && (
                  <p className="mt-1 text-xs font-semibold text-gold">★ Best value</p>
                )}
              </div>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => openEdit(rate, index)}
                aria-label={`Edit ${rate.tour}`}
                className={`${CC_TEXT_ACTION} -mt-1 min-h-11 text-xs`}
              >
                Edit
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-5 gap-1 border-t border-white/8 pt-3">
              {GROUP_SIZES.map((size, sizeIndex) => (
                <div key={size}>
                  <dt className="text-[0.6rem] text-muted">
                    {sizeIndex === 0 ? groupLabel(size) : groupLabel(size).replace(" pax", "")}
                  </dt>
                  <dd
                    className={cx(
                      "text-[0.7rem] font-semibold",
                      size === LAST_SIZE ? "text-gold" : "text-cream",
                    )}
                  >
                    {formatPeso(rate.ratesPerPax[size])}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">No private tours match.</p>
      )}
    </div>
  );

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
                <button
                  type="button"
                  onClick={importBuiltIn}
                  disabled={busy === "import"}
                  className={CC_PRIMARY}
                >
                  {busy === "import"
                    ? "Copying…"
                    : `Copy the website's ${PRIVATE_TOUR_RATES.length} private tours here`}
                </button>
              }
            />
          );
        }
        return (
          <>
            {renderTable()}
            {renderCards()}
            <p className="mt-4 hidden text-xs text-muted sm:block">
              Rates are per group, in Philippine pesos (₱). Changes publish to the website
              immediately.
              {canDrag && rates.length > 1 && " Drag rows to change the order."}
            </p>
          </>
        );
    }
  };

  const hasList = state.status === "success" && rates.length > 0;

  return (
    <>
      <PageHeader
        title="Private tour"
        highlight="prices"
        description="Set per-group rates for each private tour. Guests see every change straight away."
        action={
          hasList ? (
            <button type="button" onClick={openNew} className={CC_PRIMARY}>
              + Add private tour
            </button>
          ) : undefined
        }
      />
      <div className="mb-4">
        <AdminNotice notice={notice} />
      </div>

      <div className={cx("grid gap-6", editing && "lg:grid-cols-[minmax(0,1fr)_31rem]")}>
        <div className="min-w-0">{renderBody()}</div>
        {editing && (
          <PrivateRateForm
            key={editing.mode === "edit" ? editing.rate.id : "new"}
            initial={editing.mode === "edit" ? editing.rate : undefined}
            sortOrder={editing.mode === "edit" ? editing.index : rates.length}
            onCancel={() => setEditing(null)}
            onDelete={editing.mode === "edit" ? () => remove(editing.rate) : undefined}
            onSaved={(tour) => {
              setEditing(null);
              setNotice({ kind: "success", text: `Saved "${tour}". It's live on the website.` });
              reload();
            }}
          />
        )}
      </div>

      {hasList && !editing && <MobileActionBar addLabel="+ Add private tour" onAdd={openNew} />}
    </>
  );
}
