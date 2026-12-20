import { Fragment, useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageHeader } from "@forecast/components/PageHeader";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import {
  INPUT,
  NOTICE_ERROR,
  PANEL,
  PRIMARY_BUTTON,
  SEGMENT,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { addDays, formatDate, formatWeekday, isIsoDate } from "@forecast/lib/dates";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";
import { formatMoney } from "@forecast/lib/money";
import { formatTime } from "./time";
import { TransferDialog } from "./TransferDialog";
import {
  emptyTransferForm,
  formFromTransfer,
  scheduleByDay,
  serviceLabel,
  type TransferForm,
  type VanTransfer,
} from "./transfers";

const RANGES = [
  { days: 1, label: "1 day" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
] as const;

const COLUMNS = 10;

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
  const days = RANGES.find((range) => String(range.days) === params.get("days"))?.days ?? 7;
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
  const all = schedule.flatMap((day) => day.transfers);
  const arrivals = all.filter((transfer) => transfer.direction === "arrival").length;
  const pax = all.reduce((sum, transfer) => sum + transfer.pax, 0);
  const fares = all.reduce((sum, transfer) => sum + (transfer.fare ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Van transfers"
        description="Airport pickups and drop-offs by date. Transfers linked to a tour booking also show on that guest folio."
        actions={
          <button
            type="button"
            className={PRIMARY_BUTTON}
            onClick={() => setEditing(emptyTransferForm(from))}
          >
            + Add van transfer
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className={SEGMENT} role="group" aria-label="Days shown">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              aria-pressed={days === range.days}
              onClick={() => go(from, range.days)}
            >
              {range.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={SMALL_BUTTON}
            aria-label="Previous dates"
            onClick={() => go(addDays(from, -days))}
          >
            ‹
          </button>
          <input
            type="date"
            aria-label="Start date"
            value={from}
            onChange={(event) => event.target.value && go(event.target.value)}
            className={`${INPUT} w-40`}
          />
          <button
            type="button"
            className={SMALL_BUTTON}
            aria-label="Next dates"
            onClick={() => go(addDays(from, days))}
          >
            ›
          </button>
          {from !== today && (
            <button type="button" className={SMALL_BUTTON} onClick={() => go(today)}>
              Today
            </button>
          )}
        </div>
        <p className="text-sm text-parchment sm:ml-auto">
          <strong className="text-cream">{all.length}</strong> transfers ·{" "}
          <strong className="text-cream">{pax}</strong> pax · {arrivals} arrivals ·{" "}
          {all.length - arrivals} departures · fares{" "}
          <strong className="text-cream">{formatMoney(fares)}</strong>
        </p>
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

      <section className={`${PANEL} overflow-x-auto !p-0`}>
        <table className={TABLE}>
          <thead>
            <tr>
              <th className="w-20">Time</th>
              <th>Transfer</th>
              <th>Service</th>
              <th>Guest</th>
              <th className="text-right">Pax</th>
              <th className="text-right">Fare</th>
              <th>Pickup</th>
              <th>Drop-off</th>
              <th>Booking</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.status === "loading" && (
              <tr>
                <td colSpan={COLUMNS} className="py-8 text-center text-muted">
                  Loading transfers…
                </td>
              </tr>
            )}
            {state.status === "ready" && schedule.length === 0 && (
              <tr>
                <td colSpan={COLUMNS} className="py-8 text-center text-muted">
                  No van transfers on these dates.
                </td>
              </tr>
            )}
            {schedule.map((day) => (
              <Fragment key={day.date}>
                <tr className="bg-gold/8">
                  <td colSpan={COLUMNS} className="!py-2">
                    <span className="font-semibold text-gold-light">
                      {formatWeekday(day.date)}, {formatDate(day.date)}
                    </span>
                    {day.date === today && (
                      <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-ink uppercase">
                        Today
                      </span>
                    )}
                    <span className="ml-3 text-xs text-muted">
                      {day.transfers.length} transfer{day.transfers.length === 1 ? "" : "s"} ·{" "}
                      {day.pax} pax
                    </span>
                  </td>
                </tr>
                {day.transfers.map((transfer) => (
                  <tr key={transfer.id} className="hover:bg-white/3">
                    <td className="font-semibold text-cream tabular-nums">
                      {formatTime(transfer.pickupTime) || "—"}
                    </td>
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
                    <td>
                      <span className="text-cream">{transfer.guestName}</span>
                      {transfer.guests.length > 1 && (
                        <ul className="mt-0.5 text-xs text-parchment">
                          {transfer.guests.slice(1).map((guest, index) => (
                            <li key={index}>{guest.name}</li>
                          ))}
                        </ul>
                      )}
                      {transfer.phone && (
                        <span className="block text-xs text-muted">{transfer.phone}</span>
                      )}
                    </td>
                    <td className="text-right text-cream tabular-nums">{transfer.pax}</td>
                    <td className="text-right whitespace-nowrap text-cream tabular-nums">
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
                    <td>
                      {transfer.bookingReference ? (
                        <Link
                          to={PATHS.booking(transfer.bookingReference)}
                          className="text-gold underline-offset-2 hover:underline"
                        >
                          {transfer.bookingReference}
                        </Link>
                      ) : (
                        <span className="text-muted">Van only</span>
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
              </Fragment>
            ))}
          </tbody>
        </table>
      </section>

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
