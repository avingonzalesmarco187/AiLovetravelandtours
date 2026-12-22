import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { BackButton } from "@forecast/components/BackButton";
import { PageHeader } from "@forecast/components/PageHeader";
import { PaymentDialog } from "@forecast/components/PaymentDialog";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import { StatusBadge } from "@forecast/components/StatusBadge";
import {
  DARK_BUTTON,
  NOTICE_ERROR,
  PANEL,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
  TABLE,
} from "@forecast/components/styles";
import { useBooking, useBookingData } from "@forecast/data/BookingDataContext";
import { websiteDetails } from "@forecast/domain/websiteDetails";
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

const CARD = "rounded-2xl border border-gold/40 bg-[#14120e] p-5";
const CARD_TITLE = "mb-4 font-sans text-lg font-semibold text-cream";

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

  const firstTour = booking.tours[0];
  const activePayments = bookingPayments.filter((payment) => !payment.voidedAt);
  const paidShare =
    booking.totalAmount > 0
      ? Math.max(0, Math.min(100, Math.round((booking.amountPaid / booking.totalAmount) * 100)))
      : 0;
  const moreActions: { label: string; onSelect: () => void; danger?: boolean }[] = [
    ...(!isCancelled
      ? [{ label: "Additional charges", onSelect: () => setDialog({ kind: "charges" }) }]
      : []),
    ...(booking.tourStatus === "scheduled"
      ? [{ label: "Mark tour as completed", onSelect: () => void setStatus("completed") }]
      : []),
    ...(booking.tourStatus === "completed"
      ? [{ label: "Mark as not completed", onSelect: () => void setStatus("scheduled") }]
      : []),
    ...(booking.amountPaid > 0
      ? [{ label: "Record refund", onSelect: () => setDialog({ kind: "refund" }) }]
      : []),
    isCancelled
      ? { label: "Reopen booking", onSelect: () => void setStatus("scheduled") }
      : { label: "Cancel booking", onSelect: () => setDialog({ kind: "cancel" }), danger: true },
  ];

  return (
    <>
      <PageHeader
        eyebrow={<BackButton fallback={PATHS.bookings} />}
        title={booking.customerName}
        actions={
          <>
            <Link to={PATHS.editBooking(booking.reference)} className={DARK_BUTTON}>
              Edit
            </Link>
            <Link to={PATHS.voucher(booking.reference)} className={DARK_BUTTON}>
              Voucher
            </Link>
            {!isCancelled && (
              <button
                type="button"
                className={PRIMARY_BUTTON}
                onClick={() => setDialog({ kind: "payment" })}
              >
                Record payment
              </button>
            )}
            <MoreMenu actions={moreActions} disabled={isWorking} />
          </>
        }
      />
      <div className="-mt-3 mb-5 flex flex-wrap items-center gap-4 text-[0.95rem] text-muted">
        <StatusBadge
          status={booking.displayStatus}
          className="min-w-36 justify-center !py-1.5 text-sm"
        />
        <span>
          {booking.reference}
          {firstTour && ` · ${firstTour.tourName}`} · {booking.pax} passenger
          {booking.pax === 1 ? "" : "s"}
          {booking.firstTourDate && ` · ${formatDate(booking.firstTourDate)}`}
          {" · "}
          {booking.source === "website" ? "Website booking" : "Walk-in booking"}
        </span>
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

      <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="space-y-5">
          <section className={CARD}>
            <h2 className={CARD_TITLE}>Contact and pickup</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {(
                [
                  ["Mobile", booking.phone],
                  ["Pickup", booking.pickupLocation],
                  ["Email", booking.email],
                  ["Contact via", booking.contactMethod],
                  ["Special requests", booking.specialRequests],
                  ["Internal remarks", booking.remarks],
                  ...extras,
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="break-words whitespace-pre-line text-cream">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={CARD}>
            <h2 className={CARD_TITLE}>Tours and price</h2>
            <div className="space-y-4">
              {booking.tours.map((tour, index) => (
                <dl
                  key={tour.id}
                  className={`grid grid-cols-2 gap-x-6 gap-y-3 text-sm ${index > 0 ? "border-t border-white/8 pt-4" : ""}`}
                >
                  <div>
                    <dt className="text-xs text-muted">Tour</dt>
                    <dd className="text-cream">{tour.tourName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Date</dt>
                    <dd className="text-cream">{formatDate(tour.tourDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Type</dt>
                    <dd className="text-cream">{tour.bookingType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Passengers</dt>
                    <dd className="text-cream">{tour.pax}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Rate</dt>
                    <dd className="whitespace-nowrap text-cream">
                      {tour.unitPrice === null
                        ? "To be quoted"
                        : `${formatMoney(tour.unitPrice)} ${tour.pricing === "per_pax" ? "/ pax" : "/ group"}`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Tour total</dt>
                    <dd className="font-semibold whitespace-nowrap text-gold">
                      {tour.lineTotal === null ? "—" : formatMoney(tour.lineTotal)}
                    </dd>
                  </div>
                </dl>
              ))}
              {booking.adjustments.length > 0 && (
                <ul className="space-y-1 border-t border-white/8 pt-3 text-sm">
                  {booking.adjustments.map((item, index) => (
                    <li key={`adjustment-${index}`} className="flex justify-between gap-3">
                      <span className="text-muted">
                        {item.kind === "charge" ? "Charge" : "Discount"} ·{" "}
                        <span className="text-cream">{item.label}</span>
                      </span>
                      <span className="whitespace-nowrap text-cream tabular-nums">
                        {item.kind === "discount" ? "− " : "+ "}
                        {formatMoney(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className={`${CARD} overflow-x-auto`}>
            <h2 className={CARD_TITLE}>Guest list</h2>
            {booking.guests.length === 0 ? (
              <p className="text-sm text-muted">No guest names recorded.</p>
            ) : (
              <table className={TABLE}>
                <thead>
                  <tr>
                    <th className="!pl-0 !normal-case">Guest</th>
                    <th className="!normal-case">Age</th>
                    <th className="!normal-case">Gender</th>
                    <th className="!normal-case">Nationality</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child_td]:border-b-0">
                  {booking.guests.map((guest, index) => (
                    <tr key={`${guest.name}-${index}`}>
                      <td className="!pl-0 text-cream">
                        {guest.name}
                        {index === 0 && " (lead)"}
                      </td>
                      <td className="text-cream">{guest.age ?? "—"}</td>
                      <td className="text-cream">{guest.gender || "—"}</td>
                      <td className="text-cream">{guest.nationality || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className={`${CARD} overflow-x-auto`}>
            <h2 className={CARD_TITLE}>Payments</h2>
            {bookingPayments.length === 0 ? (
              <p className="text-sm text-muted">No payments recorded yet.</p>
            ) : (
              <table className="w-full text-left text-sm [&_td]:py-1.5 [&_td]:pr-3 [&_th]:pr-3 [&_th]:pb-1 [&_th]:text-xs [&_th]:font-normal [&_th]:text-muted">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Received by</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bookingPayments.map((payment) => (
                    <tr key={payment.id} className={payment.voidedAt ? "opacity-55" : undefined}>
                      <td className="whitespace-nowrap text-cream">
                        {formatDate(payment.paidOn).replace(/^\w+,? /, "")}
                        <span className="block text-xs text-muted">
                          {KIND_LABELS[payment.kind]}
                          {payment.referenceNo && ` · ${payment.referenceNo}`}
                        </span>
                        {payment.voidedAt && (
                          <span className="block text-xs text-red-300">
                            Voided: {payment.voidReason}
                          </span>
                        )}
                      </td>
                      <td className="text-cream">{payment.method}</td>
                      <td
                        className={`whitespace-nowrap text-cream tabular-nums ${payment.voidedAt ? "line-through" : ""}`}
                      >
                        {payment.kind === "refund" ? "− " : ""}
                        {formatMoney(payment.amount)}
                      </td>
                      <td className="max-w-28 truncate text-cream" title={payment.recordedByEmail}>
                        {_shortName(payment.recordedByEmail)}
                      </td>
                      <td className="text-right">
                        {!payment.voidedAt && (
                          <button
                            type="button"
                            className="text-sm font-semibold text-red-400 hover:underline"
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
            {booking.balance > 0 && !isCancelled && (
              <p className="mt-2 text-xs text-muted">
                Balance of {formatMoney(booking.balance)} is still due
                {activePayments.length === 0 ? "." : " before the tour."}
              </p>
            )}
          </section>

          <TransfersPanel
            key={transferVersion}
            booking={booking}
            today={today}
            onChanged={transfersChanged}
          />

          <DocumentsPanel booking={booking} />
        </div>

        <aside className="space-y-5 lg:col-span-2 xl:col-span-1">
          <section className={CARD}>
            <h2 className={CARD_TITLE}>Financial breakdown</h2>
            <dl className="space-y-1.5 text-[0.95rem]">
              {(
                [
                  ["Tours", formatMoney(booking.toursTotal)],
                  ["Charges", `+ ${formatMoney(booking.charges)}`],
                  ["Discounts", `− ${formatMoney(booking.discounts)}`],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between pt-1">
                <dt className="text-muted">Total amount</dt>
                <dd className="font-semibold text-cream tabular-nums">
                  {formatMoney(booking.totalAmount)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Payments</dt>
                <dd className="text-cream tabular-nums">− {formatMoney(booking.amountPaid)}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="font-semibold text-cream">Remaining balance</p>
              <p className="font-serif text-[2.6rem] leading-tight text-gold tabular-nums">
                {formatMoney(booking.balance)}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#2a2619]">
                <div className="h-full rounded-full bg-gold" style={{ width: `${paidShare}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted">
                {paidShare}% paid
                {booking.deposits > 0 && ` · Deposit ${formatMoney(booking.deposits)}`}
                {booking.refunds > 0 && ` · Refunds ${formatMoney(booking.refunds)}`}
              </p>
            </div>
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

          <section className={CARD}>
            <h2 className={CARD_TITLE}>Booking history</h2>
            {events.length === 0 ? (
              <p className="text-sm text-muted">No history yet.</p>
            ) : (
              <ol className="ml-1 space-y-4 border-l border-gold/40 pl-4">
                {events.map((event) => (
                  <li key={event.id} className="relative text-sm">
                    <span
                      aria-hidden
                      className="absolute top-1 -left-[1.3rem] size-2 rounded-full bg-gold"
                    />
                    <p className="text-xs text-muted">
                      {formatDateTime(event.at)} · {_shortName(event.actor) || "System"}
                    </p>
                    <p className="text-cream">
                      {event.action}
                      {_describe(event) && ` · ${_describe(event)}`}
                    </p>
                  </li>
                ))}
              </ol>
            )}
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

/* ana@ailove.ph becomes Ana, so staff names stay short in tables. */
function _shortName(emailOrName: string): string {
  if (!emailOrName.includes("@")) return emailOrName;
  const name = emailOrName.split("@")[0] ?? "";
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/* The More button beside Record payment: less common actions in a small menu. */
function MoreMenu({
  actions,
  disabled,
}: {
  actions: { label: string; onSelect: () => void; danger?: boolean }[];
  disabled: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !wrapper.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);
  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        className={DARK_BUTTON}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
      >
        More
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-gold/30 bg-[#14120e] py-1 shadow-[0_18px_40px_rgb(0_0_0/0.5)]"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                action.onSelect();
              }}
              className={`block w-full px-4 py-2.5 text-left text-sm hover:bg-white/5 ${action.danger ? "text-red-300" : "text-cream hover:text-gold"}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
