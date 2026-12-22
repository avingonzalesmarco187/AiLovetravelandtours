import { useCallback, useEffect, useState } from "react";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import { NOTICE_ERROR, PANEL, PANEL_TITLE } from "@forecast/components/styles";

const CHIP =
  "rounded-full bg-[#26231a] px-3 py-1 text-xs font-semibold text-gold transition-colors hover:bg-[#322d20]";
import type { Booking } from "@forecast/domain/types";
import { formatDate } from "@forecast/lib/dates";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";
import { formatMoney } from "@forecast/lib/money";
import { formatTime } from "./time";
import { TransferDialog } from "./TransferDialog";
import {
  directionLabel,
  formFromTransfer,
  serviceLabel,
  sortTransfers,
  transferFormForBooking,
  type TransferDirection,
  type TransferForm,
  type VanTransfer,
} from "./transfers";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; transfers: VanTransfer[] };

/*
  Van transfers section of the guest folio. Shows the transfers linked to this booking, including
  ones added on the Van transfers page that were matched by phone or email.
*/
export function TransfersPanel({
  booking,
  today,
  onChanged,
}: {
  booking: Booking;
  today: string;
  onChanged: () => void;
}) {
  const { transfers: store } = useServices();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [editing, setEditing] = useState<TransferForm | null>(null);
  const [cancelling, setCancelling] = useState<VanTransfer | null>(null);

  const load = useCallback(async () => {
    try {
      setState({ status: "ready", transfers: await store.listForBooking(booking.id) });
    } catch (error) {
      setState({ status: "error", message: toError(error).message });
    }
  }, [store, booking.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const changed = () => {
    void load();
    onChanged();
  };

  /* A new transfer starts with the guest's details, hotel and tour dates filled in. */
  const startNew = (direction: TransferDirection) =>
    setEditing(transferFormForBooking(booking, direction, today));

  const list = state.status === "ready" ? sortTransfers(state.transfers) : [];
  const active = list.filter((transfer) => transfer.status === "scheduled");
  const cancelled = list.filter((transfer) => transfer.status === "cancelled");

  return (
    <section className={PANEL}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className={PANEL_TITLE}>Van transfers</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={CHIP} onClick={() => startNew("arrival")}>
            + Arrival
          </button>
          <button type="button" className={CHIP} onClick={() => startNew("departure")}>
            + Departure
          </button>
        </div>
      </div>

      {state.status === "loading" && <p className="text-sm text-muted">Loading transfers…</p>}
      {state.status === "error" && (
        <p role="alert" className={NOTICE_ERROR}>
          {state.message}
        </p>
      )}
      {state.status === "ready" && active.length === 0 && (
        <p className="text-sm text-muted">No van transfers for this booking.</p>
      )}

      {active.length > 0 && (
        <ul className="space-y-3">
          {active.map((transfer) => (
            <li key={transfer.id} className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-cream">
                  {transfer.direction === "arrival" ? "Arrival" : "Departure"} ·{" "}
                  {formatTime(transfer.pickupTime) || "time not set"}
                  <span className="ml-2 text-xs font-normal text-muted">
                    {formatDate(transfer.transferDate)}
                  </span>
                </p>
                <p className="text-xs text-muted">
                  {transfer.pickupLocation || "—"} → {transfer.dropoffLocation || "—"} ·{" "}
                  {serviceLabel(transfer.service)} · {transfer.pax} pax
                  {transfer.fare !== null && ` · ${formatMoney(transfer.fare)}`}
                  {transfer.notes && ` · ${transfer.notes}`}
                </p>
              </div>
              <button
                type="button"
                className="text-xs font-semibold text-gold hover:text-gold-light"
                onClick={() => setEditing(formFromTransfer(transfer))}
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Cancel ${directionLabel(transfer.direction).toLowerCase()}`}
                title="Cancel transfer"
                className="text-sm text-muted hover:text-red-300"
                onClick={() => setCancelling(transfer)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {cancelled.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          Cancelled:{" "}
          {cancelled
            .map(
              (transfer) =>
                `${directionLabel(transfer.direction)} ${formatDate(transfer.transferDate)}${transfer.cancelReason ? ` (${transfer.cancelReason})` : ""}`,
            )
            .join(" · ")}
        </p>
      )}

      {editing && (
        <TransferDialog
          initial={editing}
          booking={booking}
          onSaved={changed}
          onClose={() => setEditing(null)}
        />
      )}
      {cancelling && (
        <ReasonDialog
          title="Cancel van transfer"
          subtitle={`${directionLabel(cancelling.direction)} · ${formatDate(cancelling.transferDate)}`}
          message="The transfer stays in the history with your reason."
          confirmLabel="Cancel transfer"
          onConfirm={async (reason) => {
            await store.cancel(cancelling.id, reason);
            changed();
          }}
          onClose={() => setCancelling(null)}
        />
      )}
    </section>
  );
}
