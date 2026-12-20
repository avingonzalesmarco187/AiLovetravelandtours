import { useCallback, useEffect, useState } from "react";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import { NOTICE_ERROR, PANEL, PANEL_TITLE, SMALL_BUTTON, TABLE } from "@forecast/components/styles";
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
        <h2 className={PANEL_TITLE}>Van transfers ({active.length})</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={SMALL_BUTTON} onClick={() => startNew("arrival")}>
            + Arrival
          </button>
          <button type="button" className={SMALL_BUTTON} onClick={() => startNew("departure")}>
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
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Transfer</th>
                <th>Service</th>
                <th className="text-right">Pax</th>
                <th className="text-right">Fare</th>
                <th>Pickup</th>
                <th>Drop-off</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {active.map((transfer) => (
                <tr key={transfer.id}>
                  <td className="whitespace-nowrap text-cream">
                    {formatDate(transfer.transferDate)}
                  </td>
                  <td className="tabular-nums">{formatTime(transfer.pickupTime) || "—"}</td>
                  <td>
                    <span
                      className={
                        transfer.direction === "arrival" ? "text-emerald-300" : "text-sky-300"
                      }
                    >
                      {transfer.direction === "arrival" ? "Arrival" : "Departure"}
                    </span>
                    <span className="block text-xs text-muted">
                      {transfer.direction === "arrival" ? "Airport to Town" : "Town to Airport"}
                    </span>
                  </td>
                  <td className="text-parchment">{serviceLabel(transfer.service)}</td>
                  <td className="text-right tabular-nums">{transfer.pax}</td>
                  <td className="text-right whitespace-nowrap tabular-nums">
                    {transfer.fare === null ? (
                      <span className="text-muted">—</span>
                    ) : (
                      formatMoney(transfer.fare)
                    )}
                  </td>
                  <td className="text-parchment">{transfer.pickupLocation || "—"}</td>
                  <td className="text-parchment">
                    {transfer.dropoffLocation || "—"}
                    {transfer.notes && (
                      <span className="block text-xs text-muted">{transfer.notes}</span>
                    )}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <button
                      type="button"
                      className="mr-3 text-xs font-semibold text-gold hover:text-gold-light"
                      onClick={() => setEditing(formFromTransfer(transfer))}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-red-300 hover:text-red-200"
                      onClick={() => setCancelling(transfer)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
