import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import {
  NOTICE_ERROR,
  OUTLINE_BUTTON,
  PANEL,
  PRIMARY_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { addDays, formatDate, isIsoDate } from "@forecast/lib/dates";
import { cx } from "@shared/lib/classnames";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";
import { formatTime } from "./time";
import { TransferDialog } from "./TransferDialog";
import {
  emptyTransferForm,
  formFromTransfer,
  scheduleByDay,
  type TransferForm,
  type VanTransfer,
} from "./transfers";

const RANGES = [
  { days: 1, label: "1 day" },
  { days: 3, label: "3 days" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
] as const;

const NAV_BUTTON =
  "grid size-8 place-items-center rounded-full bg-[#1d1a14] text-gold transition-colors hover:bg-[#28241b]";

const CHIP_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});

/* Mon 21 Dec */
function _chipLabel(iso: string): string {
  return CHIP_DATE.format(new Date(`${iso}T00:00:00Z`)).replace(",", "");
}

/* ₱1,200 without the centavos, as on the schedule. */
function _formatPesoWhole(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-PH")}`;
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; transfers: VanTransfer[] };

/*
  Van transfer schedule in one table, grouped by date. Staff can add transfers by hand; a transfer
  whose phone or email matches a tour booking is linked to that guest folio automatically.
*/
export function VanSchedulePage() {
  const { transfers: store } = useServices();
  const { today } = useBookingData();
  const [params, setParams] = useSearchParams();
  const requested = params.get("from") ?? "";
  const from = isIsoDate(requested) ? requested : today;
  const days = RANGES.find((range) => String(range.days) === params.get("days"))?.days ?? 3;
  const to = addDays(from, days - 1);

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [editing, setEditing] = useState<TransferForm | null>(null);
  const [cancelling, setCancelling] = useState<VanTransfer | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setState({ status: "ready", transfers: await store.listRange(from, to) });
    } catch (error) {
      setState({ status: "error", message: toError(error).message });
    }
  }, [store, from, to]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const go = (nextFrom: string, nextDays: number = days) =>
    setParams({ from: nextFrom, days: String(nextDays) });

  const schedule = state.status === "ready" ? scheduleByDay(state.transfers) : [];

  const chipDays = Array.from({ length: Math.min(days, 7) }, (_, index) => addDays(from, index));

  return (
    <>
      <PageHeader
        title="Van transfers"
        description="Airport pickups and drop-offs by date."
        actions={
          <>
            <button type="button" className={OUTLINE_BUTTON} onClick={() => window.print()}>
              Print schedule
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={() => setEditing(emptyTransferForm(from))}
            >
              + Add van transfer
            </button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-gold/30 bg-[#14120e] p-3 print:hidden">
        <button
          type="button"
          className={NAV_BUTTON}
          aria-label="Previous dates"
          onClick={() => go(addDays(from, -days))}
        >
          ‹
        </button>
        {chipDays.map((date) => (
          <button
            key={date}
            type="button"
            onClick={() => go(date)}
            aria-pressed={date === from}
            className={cx(
              "h-9 rounded-full px-4 text-sm font-semibold transition-colors",
              date === from ? "bg-gold text-ink" : "bg-[#1d1a14] text-cream hover:text-gold",
            )}
          >
            {_chipLabel(date)}
          </button>
        ))}
        <button
          type="button"
          className={NAV_BUTTON}
          aria-label="Next dates"
          onClick={() => go(addDays(from, days))}
        >
          ›
        </button>
        <p className="ml-3 text-sm text-muted">
          Showing {days === 1 ? "1 day" : `${days} days`} from {_chipLabel(from)}
          {from !== today && (
            <button
              type="button"
              onClick={() => go(today)}
              className="ml-3 font-semibold text-gold hover:text-gold-light"
            >
              Back to today
            </button>
          )}
        </p>
        <label className="ml-auto flex items-center gap-2 text-sm text-muted">
          <span className="sr-only">Start date</span>
          <input
            type="date"
            value={from}
            onChange={(event) => event.target.value && go(event.target.value)}
            className="h-9 rounded-full border border-gold/25 bg-ink px-3 text-sm text-cream [color-scheme:dark]"
          />
        </label>
        <label>
          <span className="sr-only">Days shown</span>
          <select
            value={days}
            onChange={(event) => go(from, Number(event.target.value))}
            className="field-select h-9 rounded-full border border-gold/25 bg-ink pr-9 pl-5 text-sm font-semibold text-gold"
          >
            {RANGES.map((range) => (
              <option key={range.days} value={range.days}>
                {range.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-gold/25 bg-gold/10 px-4 py-2 text-sm text-cream"
        >
          {notice}
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className={`${NOTICE_ERROR} mb-4`}>
          {state.message}
        </p>
      )}
      {state.status === "loading" && (
        <p className="py-8 text-center text-muted">Loading transfers…</p>
      )}
      {state.status === "ready" && schedule.length === 0 && (
        <p className={`${PANEL} py-8 text-center text-muted`}>No van transfers on these dates.</p>
      )}

      <div className="space-y-6">
        {schedule.flatMap((day) =>
          (["arrival", "departure"] as const).map((direction) => {
            const list = day.transfers.filter((transfer) => transfer.direction === direction);
            if (list.length === 0) return null;
            return (
              <section key={`${day.date}-${direction}`}>
                <h2 className="mb-3 font-sans text-[0.95rem] text-cream">
                  {direction === "arrival" ? "Arrivals" : "Departures"}{" "}
                  <span className="text-muted">
                    {_chipLabel(day.date)} · {list.length} transfer{list.length === 1 ? "" : "s"}
                  </span>
                </h2>
                <div className={`${PANEL} overflow-x-auto !py-1`}>
                  <table className={TABLE}>
                    <thead>
                      <tr>
                        <th className="w-20">Time</th>
                        <th>Guest</th>
                        <th>Service</th>
                        <th>Pickup</th>
                        <th>Drop-off</th>
                        <th>Booking</th>
                        <th className="text-right">Fare</th>
                        <th className="w-28">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="[&_tr:last-child_td]:border-b-0">
                      {list.map((transfer) => (
                        <tr key={transfer.id}>
                          <td className="font-semibold whitespace-nowrap text-cream tabular-nums">
                            {formatTime(transfer.pickupTime) || "—"}
                          </td>
                          <td className="text-cream">
                            {transfer.guestName}
                            <span className="ml-1.5 text-xs text-muted">{transfer.pax} pax</span>
                          </td>
                          <td>
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-[0.7rem] font-semibold",
                                transfer.service === "private"
                                  ? "bg-[#3a3112] text-gold"
                                  : "bg-[#26231d] text-gold-light",
                              )}
                            >
                              {transfer.service === "private" ? "Private" : "Shared"}
                            </span>
                          </td>
                          <td className="text-cream">{transfer.pickupLocation || "—"}</td>
                          <td className="text-cream">
                            {transfer.dropoffLocation || "—"}
                            {transfer.notes && (
                              <span className="block text-xs text-muted">{transfer.notes}</span>
                            )}
                          </td>
                          <td>
                            {transfer.bookingReference ? (
                              <Link
                                to={PATHS.booking(transfer.bookingReference)}
                                className="font-semibold text-gold hover:underline"
                              >
                                {transfer.bookingReference}
                              </Link>
                            ) : (
                              <span className="rounded-full bg-[#26231d] px-3 py-1 text-[0.7rem] font-semibold text-muted">
                                Van only
                              </span>
                            )}
                          </td>
                          <td className="text-right font-semibold whitespace-nowrap text-cream tabular-nums">
                            {transfer.fare === null ? (
                              <span className="text-muted">—</span>
                            ) : (
                              _formatPesoWhole(transfer.fare)
                            )}
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <button
                              type="button"
                              className="text-sm font-semibold text-gold hover:text-gold-light"
                              onClick={() => setEditing(formFromTransfer(transfer))}
                            >
                              View ›
                            </button>
                            <button
                              type="button"
                              aria-label={`Cancel transfer for ${transfer.guestName}`}
                              title="Cancel transfer"
                              className="ml-3 text-sm text-muted hover:text-red-300 print:hidden"
                              onClick={() => setCancelling(transfer)}
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          }),
        )}
      </div>

      {editing && (
        <TransferDialog
          initial={editing}
          onSaved={(saved) => {
            setNotice(
              saved.autoLinked
                ? `Saved and added to guest folio ${saved.reference} (matched by phone or email).`
                : saved.reference
                  ? `Saved to guest folio ${saved.reference}.`
                  : "Van transfer saved.",
            );
            void load();
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {cancelling && (
        <ReasonDialog
          title="Cancel van transfer"
          subtitle={`${cancelling.guestName} · ${formatDate(cancelling.transferDate)}`}
          message="The transfer is removed from the schedule and kept in the history with your reason."
          confirmLabel="Cancel transfer"
          onConfirm={async (reason) => {
            await store.cancel(cancelling.id, reason);
            setNotice("Van transfer cancelled.");
            await load();
          }}
          onClose={() => setCancelling(null)}
        />
      )}
    </>
  );
}
