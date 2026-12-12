import { type FormEvent, useState } from "react";
import { useBookingData } from "@forecast/data/BookingDataContext";
import { type Booking, PAYMENT_METHODS, type PaymentMethod } from "@forecast/domain/types";
import { formatMoney, parseAmount } from "@forecast/lib/money";
import { useServices } from "@forecast/services";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { INPUT, LABEL, NOTICE_ERROR, PRIMARY_BUTTON, SELECT, SMALL_BUTTON } from "./styles";

export interface PaymentDialogProps {
  booking: Booking;
  kind: "payment" | "refund";
  onClose: () => void;
}

/*
  Records a payment received (or a refund given) for one booking. Each one is saved as its own
  transaction with its date, method and reference. The database rejects amounts above the balance
  and the same payment entered twice.
*/
export function PaymentDialog({ booking, kind, onClose }: PaymentDialogProps) {
  const { store } = useServices();
  const { today, reload } = useBookingData();
  /* One key per dialog: a double click or a retry can never save the payment twice. */
  const [clientKey] = useState(() => crypto.randomUUID());
  const [paidOn, setPaidOn] = useState(today);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRefund = kind === "refund";
  const balance = Math.max(0, booking.balance);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseAmount(amount);
    if (parsed === null || parsed <= 0) {
      setError("Enter the amount in pesos, for example 1500 or 1500.50.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await store.recordPayment({
        booking_id: booking.id,
        client_key: clientKey,
        paid_on: paidOn,
        amount: String(parsed),
        kind,
        method,
        reference_no: referenceNo.trim(),
        notes: notes.trim(),
      });
      await reload();
      onClose();
    } catch (caught) {
      setError(toError(caught).message);
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isRefund ? "Record a refund" : "Record a payment"}
      subtitle={`${booking.reference} · ${booking.customerName}`}
    >
      <form onSubmit={submit} className="space-y-4">
        <dl className="grid grid-cols-3 gap-3 rounded-xl border border-gold/15 bg-ink/50 p-3 text-sm">
          <div>
            <dt className="text-xs text-muted">Total</dt>
            <dd className="font-semibold text-cream tabular-nums">
              {formatMoney(booking.totalAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Paid</dt>
            <dd className="font-semibold text-cream tabular-nums">
              {formatMoney(booking.amountPaid)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Balance</dt>
            <dd className="font-semibold text-gold-light tabular-nums">
              {formatMoney(booking.balance)}
            </dd>
          </div>
        </dl>
        {booking.needsQuote && !isRefund && (
          <p className="text-xs text-yellow-200">
            A tour on this booking still needs a price, so the balance is not final.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Date received</span>
            <input
              type="date"
              required
              max={today}
              value={paidOn}
              onChange={(event) => setPaidOn(event.target.value)}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className={LABEL}>Amount (₱)</span>
            <div className="flex gap-2">
              <input
                inputMode="decimal"
                required
                autoFocus
                placeholder="0.00"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className={INPUT}
              />
              {!isRefund && balance > 0 && (
                <button
                  type="button"
                  className={`${SMALL_BUTTON} h-10 shrink-0`}
                  onClick={() => setAmount(String(balance))}
                >
                  Full balance
                </button>
              )}
            </div>
          </label>
          <label className="block">
            <span className={LABEL}>Payment method</span>
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value as PaymentMethod)}
              className={SELECT}
            >
              {PAYMENT_METHODS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={LABEL}>Reference no. (optional)</span>
            <input
              value={referenceNo}
              maxLength={80}
              placeholder={method === "Cash" ? "Receipt no." : "Transaction no."}
              onChange={(event) => setReferenceNo(event.target.value)}
              className={INPUT}
            />
          </label>
        </div>
        <label className="block">
          <span className={LABEL}>Notes (optional)</span>
          <textarea
            value={notes}
            maxLength={1000}
            rows={2}
            onChange={(event) => setNotes(event.target.value)}
            className={`${INPUT} h-auto py-2`}
          />
        </label>
        <p className="text-xs text-muted">
          Online payments are not connected yet. Record each payment here when you receive it.
          {!isRefund && " The first payment is saved as the deposit."}
        </p>

        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" className={SMALL_BUTTON} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving}>
            {isSaving ? "Saving…" : isRefund ? "Save refund" : "Save payment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
