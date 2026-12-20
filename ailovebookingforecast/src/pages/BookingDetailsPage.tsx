import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { BackButton } from "@forecast/components/BackButton";
import { PageHeader } from "@forecast/components/PageHeader";
import { PaymentDialog } from "@forecast/components/PaymentDialog";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import { StatusBadge } from "@forecast/components/StatusBadge";
import {
  DANGER_BUTTON,
  NOTICE_ERROR,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { useBooking, useBookingData } from "@forecast/data/BookingDataContext";
import { websiteDetails } from "@forecast/domain/websiteDetails";
import { PAYMENT_STATUS_LABELS, TOUR_STATUS_LABELS } from "@forecast/domain/status";
import type { BookingEvent, Payment } from "@forecast/domain/types";
import { formatDate, formatDateTime } from "@forecast/lib/dates";
import { formatMoney } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { DocumentsPanel } from "@forecast/importfile/DocumentsPanel";
import { TransfersPanel } from "@forecast/vantransfer/TransfersPanel";
import { TransferDialog } from "@forecast/vantransfer/TransferDialog";
import { transferFormForBooking } from "@forecast/vantransfer/transfers";
import { ChargesDialog } from "@forecast/components/ChargesDialog";
import { toError } from "@shared/types/asyncState";

type Dialog =
  | { kind: "payment" }
  | { kind: "refund" }
  | { kind: "cancel" }
  | { kind: "charges" }
  | { kind: "van" }
  | { kind: "void"; payment: Payment }
  | null;

const KIND_LABELS: Record<Payment["kind"], string> = {
  deposit: "Deposit",
  additional: "Additional payment",
  refund: "Refund",
};

/* Describes the details stored with a history entry, such as which fields changed. */
function _describe(event: BookingEvent): string {
  const details = event.details;
  const parts: string[] = [];
  if (Array.isArray(details.changed)) {
    parts.push(
      `Changed: ${details.changed.map((field) => String(field).replace(/_/g, " ")).join(", ")}`,
    );
  }
  if (
    typeof details.total_before === "number" &&
    typeof details.total_after === "number" &&
    details.total_before !== details.total_after
  ) {
    parts.push(`Total ${formatMoney(details.total_before)} → ${formatMoney(details.total_after)}`);
  }
  if (typeof details.charge === "string") parts.push(details.charge);
  if (typeof details.amount_before === "number" && typeof details.amount === "number") {
    if (details.amount_before !== details.amount) {
      parts.push(`${formatMoney(details.amount_before)} → ${formatMoney(details.amount)}`);
    }
  } else if (typeof details.amount === "number") {
    parts.push(
      `${formatMoney(details.amount)}${typeof details.method === "string" ? ` by ${details.method}` : ""}${typeof details.paid_on === "string" ? ` on ${formatDate(details.paid_on)}` : ""}`,
    );
  }
  if (typeof details.document === "string") {
    parts.push(
      `${details.document}${typeof details.guest === "string" && details.guest ? ` · ${details.guest}` : ""}${typeof details.note === "string" && details.note ? ` · ${details.note}` : ""}`,
    );
  }
  if (typeof details.transfer === "string") {
    parts.push(
      [
        details.transfer,
        typeof details.service === "string" ? details.service : "",
        typeof details.date === "string" ? formatDate(details.date) : "",
        typeof details.time === "string" ? details.time : "",
        typeof details.pax === "number" ? `${details.pax} pax` : "",
        typeof details.note === "string" ? details.note : "",
      ]
        .filter(Boolean)
        .join(" · "),
    );
  }
  if (typeof details.reason === "string" && details.reason) parts.push(`Reason: ${details.reason}`);
  return parts.join(" · ");
}

/* Booking details page, with every action staff need for a booking. */
export function BookingDetailsPage() {
  const { reference } = useParams();
  const booking = useBooking(reference);
  const { payments, reload, today } = useBookingData();
  const { store } = useServices();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [events, setEvents] = useState<BookingEvent[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  /* Bumped when a van transfer changes, so the history reloads. */
  const [transferVersion, setTransferVersion] = useState(0);

  const bookingPayments = booking
    ? payments
        .filter((payment) => payment.bookingId === booking.id)
        .sort((a, b) => a.paidOn.localeCompare(b.paidOn) || a.createdAt.localeCompare(b.createdAt))
    : [];
  /* Reloads the history whenever the booking or its payments change. */
  const historyKey = booking
    ? `${booking.id}|${booking.updatedAt}|${transferVersion}|${bookingPayments.map((payment) => payment.voidedAt ?? payment.id).join()}`
    : "";

  useEffect(() => {
    if (!booking) return;
    let isCurrent = true;
    store
      .loadEvents(booking.id)
      .then((loaded) => isCurrent && setEvents(loaded))
      .catch(() => isCurrent && setEvents([]));
    return () => {
      isCurrent = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- historyKey covers every change.
  }, [historyKey, store]);

  /* A van transfer or its fare changed: refresh the totals, the van list and the history. */
  const transfersChanged = () => {
    setTransferVersion((version) => version + 1);
    void reload();
  };

  if (!booking) {
    return (
      <div className={PANEL}>
        <p className="text-sm text-parchment">
          Booking <strong>{reference}</strong> could not be found.
        </p>
        <Link to={PATHS.bookings} className={`${SMALL_BUTTON} mt-3`}>
          Back to bookings
        </Link>
      </div>
    );
  }

  const setStatus = async (status: "scheduled" | "completed" | "cancelled", reason = "") => {
    setIsWorking(true);
    setActionError(null);
    try {
      await store.setTourStatus(booking.id, status, reason);
      await reload();
    } catch (caught) {
      setActionError(toError(caught).message);
    } finally {
      setIsWorking(false);
    }
  };

  const isCancelled = booking.tourStatus === "cancelled";
  const extras = websiteDetails(booking.details);

  return (
    <>
      <BackButton fallback={PATHS.bookings} />
      <PageHeader
        title={booking.customerName}
        description={
          <>
            {booking.reference} ·{" "}
            {booking.source === "website" ? "Website booking" : "Walk-in booking"} · booked{" "}
            {formatDateTime(booking.createdAt)}
            {booking.createdByEmail &&
              booking.source === "walk_in" &&
              ` by ${booking.createdByEmail}`}
          </>
        }
        actions={
          <>
            <Link to={PATHS.voucher(booking.reference)} className={SMALL_BUTTON}>
              Print voucher
            </Link>
            <Link to={PATHS.editBooking(booking.reference)} className={SMALL_BUTTON}>
              Edit booking
            </Link>
            {!isCancelled && (
              <button
                type="button"
                className={SMALL_BUTTON}
                onClick={() => setDialog({ kind: "charges" })}
              >
                Additional charges
              </button>
            )}
            {!isCancelled && (
              <button
                type="button"
                className={PRIMARY_BUTTON}
                onClick={() => setDialog({ kind: "payment" })}
              >
                Record payment
              </button>
            )}
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={booking.displayStatus} className="px-3 py-1 text-sm" />
        <span className="text-sm text-muted">
          Tour: <strong className="text-cream">{TOUR_STATUS_LABELS[booking.tourStatus]}</strong> ·
          Payment:{" "}
          <strong className="text-cream">{PAYMENT_STATUS_LABELS[booking.paymentStatus]}</strong>
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          {booking.tourStatus === "scheduled" && (
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={isWorking}
              onClick={() => void setStatus("completed")}
            >
              Mark tour as completed
            </button>
          )}
          {booking.tourStatus === "completed" && (
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={isWorking}
              onClick={() => void setStatus("scheduled")}
            >
              Mark as not completed
            </button>
          )}
          {booking.amountPaid > 0 && (
            <button
              type="button"
              className={SMALL_BUTTON}
              onClick={() => setDialog({ kind: "refund" })}
            >
              Record refund
            </button>
          )}
          {isCancelled ? (
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={isWorking}
              onClick={() => void setStatus("scheduled")}
            >
              Reopen booking
            </button>
          ) : (
            <button
              type="button"
              className={DANGER_BUTTON}
              onClick={() => setDialog({ kind: "cancel" })}
            >
              Cancel booking
            </button>
          )}
        </div>
      </div>
      {booking.tourStatus === "completed" && booking.paymentStatus !== "paid" && (
        <p className="mb-4 rounded-xl border border-pink-400/40 bg-pink-400/10 px-4 py-3 text-sm text-pink-100">
          The tour is completed but {formatMoney(booking.balance)} is still unpaid.
        </p>
      )}
      {isCancelled && (
        <p className="mb-4 rounded-xl border border-zinc-500/40 bg-zinc-500/10 px-4 py-3 text-sm text-zinc-200">
          Cancelled {formatDateTime(booking.cancelledAt)}. Reason: {booking.cancelReason || "—"}.
          Kept for the records and left out of schedules, forecasts and tour reports.
        </p>
      )}
      {actionError && (
        <p role="alert" className={`mb-4 ${NOTICE_ERROR}`}>
          {actionError}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-5">
          <section className={`${PANEL} overflow-x-auto`}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Tours and price</h2>
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Tour</th>
                  <th className="text-right">Pax</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {booking.tours.map((tour) => (
                  <tr key={tour.id}>
                    <td className="whitespace-nowrap">{formatDate(tour.tourDate)}</td>
                    <td className="text-cream">
                      {tour.tourName}
                      <span className="block text-xs text-muted">
                        {tour.bookingType}
                        {tour.priceSource === "manual" && " · custom price"}
                      </span>
                    </td>
                    <td className="text-right tabular-nums">{tour.pax}</td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {tour.unitPrice === null
                        ? "To be quoted"
                        : `${formatMoney(tour.unitPrice)} ${tour.pricing === "per_pax" ? "/ pax" : "/ group"}`}
                    </td>
                    <td className="text-right tabular-nums">
                      {tour.lineTotal === null ? "—" : formatMoney(tour.lineTotal)}
                    </td>
                  </tr>
                ))}
                {booking.adjustments.map((item, index) => (
                  <tr key={`adjustment-${index}`}>
                    <td />
                    <td colSpan={3}>
                      {item.kind === "charge" ? "Additional charge" : "Discount"}: {item.label}
                    </td>
                    <td className="text-right tabular-nums">
                      {item.kind === "discount" ? "− " : "+ "}
                      {formatMoney(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={`${PANEL} overflow-x-auto`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className={PANEL_TITLE}>Payments</h2>
              {!isCancelled && (
                <button
                  type="button"
                  className={SMALL_BUTTON}
                  onClick={() => setDialog({ kind: "payment" })}
                >
                  + Payment
                </button>
              )}
            </div>
            {bookingPayments.length === 0 ? (
              <p className="text-sm text-muted">No payments recorded yet.</p>
            ) : (
              <table className={TABLE}>
                <thead>
                  <tr>
                    <th>Received</th>
                    <th>Type</th>
                    <th>Method</th>
                    <th>Reference</th>
                    <th className="text-right">Amount</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bookingPayments.map((payment) => (
                    <tr key={payment.id} className={payment.voidedAt ? "opacity-55" : undefined}>
                      <td className="whitespace-nowrap">{formatDate(payment.paidOn)}</td>
                      <td>
                        {KIND_LABELS[payment.kind]}
                        {payment.voidedAt && (
                          <span className="block text-xs text-red-300">
                            Voided: {payment.voidReason}
                          </span>
                        )}
                        {payment.notes && (
                          <span className="block text-xs text-muted">{payment.notes}</span>
                        )}
                      </td>
                      <td>{payment.method}</td>
                      <td className="text-xs">{payment.referenceNo || "—"}</td>
                      <td
                        className={`text-right whitespace-nowrap tabular-nums ${payment.voidedAt ? "line-through" : ""}`}
                      >
                        {payment.kind === "refund" ? "− " : ""}
                        {formatMoney(payment.amount)}
                      </td>
                      <td className="text-right">
                        {!payment.voidedAt && (
                          <button
                            type="button"
                            className="text-xs text-red-300 hover:underline"
                            onClick={() => setDialog({ kind: "void", payment })}
                          >
                            Void
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className={`${PANEL} overflow-x-auto`}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Guests ({booking.guests.length})</h2>
            {booking.guests.length === 0 ? (
              <p className="text-sm text-muted">No guest names recorded.</p>
            ) : (
              <table className={TABLE}>
                <thead>
                  <tr>
                    <th className="w-10">#</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Nationality</th>
                  </tr>
                </thead>
                <tbody>
                  {booking.guests.map((guest, index) => (
                    <tr key={`${guest.name}-${index}`}>
                      <td className="text-muted">{index + 1}</td>
                      <td className="text-cream">{guest.name}</td>
                      <td>{guest.age ?? "—"}</td>
                      <td>{guest.gender || "—"}</td>
                      <td>{guest.nationality || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <TransfersPanel
            key={transferVersion}
            booking={booking}
            today={today}
            onChanged={transfersChanged}
          />

          <DocumentsPanel booking={booking} />

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Booking history</h2>
            {events.length === 0 ? (
              <p className="text-sm text-muted">No history yet.</p>
            ) : (
              <ol className="space-y-3 border-l border-gold/25 pl-4">
                {events.map((event) => (
                  <li key={event.id} className="relative text-sm">
                    <span
                      aria-hidden
                      className="absolute top-1.5 -left-[1.3rem] size-2 rounded-full bg-gold"
                    />
                    <p className="text-cream">{event.action}</p>
                    {_describe(event) && (
                      <p className="text-xs text-parchment">{_describe(event)}</p>
                    )}
                    <p className="text-xs text-muted">
                      {formatDateTime(event.at)} · {event.actor || "System"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Financial breakdown</h2>
            <dl className="space-y-1.5 text-sm">
              {(
                [
                  ["Tours", formatMoney(booking.toursTotal)],
                  ["Additional charges", `+ ${formatMoney(booking.charges)}`],
                  ["Discounts", `− ${formatMoney(booking.discounts)}`],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-gold/20 pt-2 text-base">
                <dt className="font-semibold text-cream">Total amount</dt>
                <dd className="font-semibold text-cream tabular-nums">
                  {formatMoney(booking.totalAmount)}
                </dd>
              </div>
              {(
                [
                  ["Deposit", formatMoney(booking.deposits)],
                  ["Additional payments", formatMoney(booking.additionalPayments)],
                  ["Refunds", `− ${formatMoney(booking.refunds)}`],
                  ["Total paid", formatMoney(booking.amountPaid)],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-gold/20 pt-2 text-base">
                <dt className="font-semibold text-cream">Remaining balance</dt>
                <dd className="font-semibold text-gold-light tabular-nums">
                  {formatMoney(booking.balance)}
                </dd>
              </div>
            </dl>
            {booking.needsQuote && (
              <p className="mt-3 text-xs text-yellow-200">
                A tour still needs a price. Edit the booking to enter it.
              </p>
            )}
            {booking.balance < 0 && (
              <p className="mt-3 text-xs text-yellow-200">
                Paid more than the total. Record a refund or check the prices.
              </p>
            )}
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Contact and pickup</h2>
            <dl className="space-y-2 text-sm">
              {(
                [
                  ["Phone", booking.phone],
                  ["Email", booking.email],
                  ["Preferred contact", booking.contactMethod],
                  ["Pickup", booking.pickupLocation],
                  ["Special requests", booking.specialRequests],
                  ["Internal remarks", booking.remarks],
                  ...extras,
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="whitespace-pre-line text-cream">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>

      {(dialog?.kind === "payment" || dialog?.kind === "refund") && (
        <PaymentDialog booking={booking} kind={dialog.kind} onClose={() => setDialog(null)} />
      )}
      {dialog?.kind === "cancel" && (
        <ReasonDialog
          title="Cancel this booking?"
          subtitle={`${booking.reference} · ${booking.customerName}`}
          message="The booking stays in the records with its payments, but leaves the schedule, forecast and tour reports. Record any refund separately."
          confirmLabel="Cancel booking"
          onConfirm={async (reason) => {
            await store.setTourStatus(booking.id, "cancelled", reason);
            await reload();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "void" && (
        <ReasonDialog
          title="Void this payment?"
          subtitle={`${formatMoney(dialog.payment.amount)} · ${dialog.payment.method} · ${formatDate(dialog.payment.paidOn)}`}
          message="Use this for a payment entered by mistake. It stays visible in the history but no longer counts in totals or sales."
          confirmLabel="Void payment"
          onConfirm={async (reason) => {
            await store.voidPayment(dialog.payment.id, reason);
            await reload();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "charges" && (
        <ChargesDialog
          booking={booking}
          onVanTransfer={() => setDialog({ kind: "van" })}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "van" && (
        <TransferDialog
          initial={transferFormForBooking(booking, "arrival", today)}
          booking={booking}
          onSaved={transfersChanged}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
