import { type FormEvent, useState } from "react";
import { useBookingData } from "@forecast/data/BookingDataContext";
import type { Booking } from "@forecast/domain/types";
import { formatMoney } from "@forecast/lib/money";
import { useServices } from "@forecast/services";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { INPUT, LABEL, NOTICE_ERROR, PRIMARY_BUTTON, SEGMENT, SMALL_BUTTON, TABLE } from "./styles";

type AddKind = "charge" | "van" | "discount";

const COMMON_CHARGES = [
  "GoPro rental",
  "Snorkel gear rental",
  "Life jacket rental",
  "Aqua shoes rental",
  "Environmental fee",
  "Lunch",
  "Drinks",
];

/* Van fares are saved with this label start, so they can be marked in the list. */
function _isVanFare(label: string): boolean {
  return label.startsWith("Van transfer");
}

/*
  Additional charges and discounts on a booking: rentals, purchases, guest requests, van fares and
  promo discounts. Choosing Van transfer hands over to the van transfer form, which adds the fare
  and puts the transfer on the van schedule in one step.
*/
export function ChargesDialog({
  booking,
  onVanTransfer,
  onClose,
}: {
  booking: Booking;
  onVanTransfer: () => void;
  onClose: () => void;
}) {
  const { store } = useServices();
  const { reload } = useBookingData();
  const [kind, setKind] = useState<AddKind>("charge");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; label: string; amount: string } | null>(
    null,
  );

  const run = async (action: () => Promise<void>) => {
    setIsSaving(true);
    setError(null);
    try {
      await action();
      await reload();
      return true;
    } catch (caught) {
      setError(toError(caught).message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (kind === "van") return;
    const value = amount.replace(/[₱,\s]/g, "");
    if (!label.trim()) {
      setError("Enter what the charge is for.");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0) {
      setError("Enter an amount above ₱0, for example 500.");
      return;
    }
    const saved = await run(() => store.addCharge(booking.id, kind, label.trim(), value));
    if (saved) {
      setLabel("");
      setAmount("");
    }
  };

  const saveEdit = () => {
    if (!editing) return;
    const value = editing.amount.replace(/[₱,\s]/g, "");
    if (!editing.label.trim()) {
      setError("Enter what the charge is for.");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0) {
      setError("Enter an amount above ₱0, for example 500.");
      return;
    }
    void run(async () => {
      await store.updateCharge(editing.id, editing.label.trim(), value);
      setEditing(null);
    });
  };

  const remove = (id: string) =>
    void run(async () => {
      await store.removeCharge(id);
      setConfirming(null);
    });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Additional charges"
      subtitle={`${booking.reference} · ${booking.customerName}`}
    >
      <div className="space-y-5">
        {booking.adjustments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gold/20 p-4 text-center text-sm text-muted">
            No additional charges or discounts yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gold/15">
            <table className={TABLE}>
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right" />
                </tr>
              </thead>
              <tbody>
                {booking.adjustments.map((item) =>
                  editing?.id === item.id ? (
                    <tr key={item.id}>
                      <td>
                        <input
                          aria-label="Item"
                          value={editing.label}
                          maxLength={120}
                          disabled={_isVanFare(item.label)}
                          autoFocus={!_isVanFare(item.label)}
                          onChange={(event) =>
                            setEditing({ ...editing, label: event.target.value })
                          }
                          className={INPUT}
                        />
                        {_isVanFare(item.label) && (
                          <span className="mt-1 block text-xs text-muted">
                            Change the trip itself on the Van transfers list.
                          </span>
                        )}
                      </td>
                      <td>
                        <input
                          aria-label="Amount in pesos"
                          inputMode="decimal"
                          value={editing.amount}
                          autoFocus={_isVanFare(item.label)}
                          onChange={(event) =>
                            setEditing({ ...editing, amount: event.target.value })
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              saveEdit();
                            }
                          }}
                          className={`${INPUT} w-28 text-right`}
                        />
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isSaving}
                          className="mr-3 text-xs font-semibold text-gold hover:text-gold-light"
                          onClick={saveEdit}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="text-xs font-semibold text-muted hover:text-cream"
                          onClick={() => setEditing(null)}
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={item.id}>
                      <td className="text-cream">
                        {item.label}
                        <span className="block text-xs text-muted">
                          {item.kind === "discount"
                            ? "Discount"
                            : _isVanFare(item.label)
                              ? "Van fare · also on the van schedule"
                              : "Additional charge"}
                        </span>
                      </td>
                      <td className="text-right whitespace-nowrap text-cream tabular-nums">
                        {item.kind === "discount" ? "− " : "+ "}
                        {formatMoney(item.amount)}
                      </td>
                      <td className="text-right whitespace-nowrap">
                        {confirming === item.id ? (
                          <span className="flex flex-col items-end gap-1">
                            {_isVanFare(item.label) && (
                              <span className="text-xs text-muted">Also cancels the transfer.</span>
                            )}
                            <span>
                              <button
                                type="button"
                                disabled={isSaving}
                                className="mr-3 text-xs font-semibold text-red-300 hover:text-red-200"
                                onClick={() => remove(item.id)}
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                className="text-xs font-semibold text-muted hover:text-cream"
                                onClick={() => setConfirming(null)}
                              >
                                Keep
                              </button>
                            </span>
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="mr-3 text-xs font-semibold text-gold hover:text-gold-light"
                              onClick={() => {
                                setConfirming(null);
                                setEditing({
                                  id: item.id,
                                  label: item.label,
                                  amount: String(item.amount),
                                });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="text-xs font-semibold text-red-300 hover:text-red-200"
                              onClick={() => setConfirming(item.id)}
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}

        <form onSubmit={add} className="space-y-3 rounded-xl border border-gold/15 bg-ink/40 p-4">
          <div>
            <span className={LABEL}>Add</span>
            <div className={SEGMENT} role="group" aria-label="What to add">
              <button
                type="button"
                aria-pressed={kind === "charge"}
                onClick={() => setKind("charge")}
              >
                Charge
              </button>
              <button type="button" aria-pressed={kind === "van"} onClick={() => setKind("van")}>
                Van transfer
              </button>
              <button
                type="button"
                aria-pressed={kind === "discount"}
                onClick={() => setKind("discount")}
              >
                Discount
              </button>
            </div>
          </div>

          {kind === "van" ? (
            <div className="space-y-3">
              <p className="text-sm text-parchment">
                Adds the van fare to this booking and puts the transfer on the Van transfers
                schedule.
              </p>
              <button type="button" className={PRIMARY_BUTTON} onClick={onVanTransfer}>
                Set up van transfer
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end">
              <label className="block">
                <span className={LABEL}>
                  {kind === "charge" ? "Rental, purchase or request" : "Reason for the discount"}
                </span>
                <input
                  value={label}
                  maxLength={120}
                  list={kind === "charge" ? "common-charges" : undefined}
                  placeholder={kind === "charge" ? "For example GoPro rental" : "For example Promo"}
                  onChange={(event) => setLabel(event.target.value)}
                  className={INPUT}
                />
                <datalist id="common-charges">
                  {COMMON_CHARGES.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </label>
              <label className="block">
                <span className={LABEL}>Amount (₱)</span>
                <input
                  inputMode="decimal"
                  value={amount}
                  placeholder="0.00"
                  onChange={(event) => setAmount(event.target.value)}
                  className={INPUT}
                />
              </label>
              <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving}>
                {isSaving ? "Saving…" : kind === "charge" ? "Add charge" : "Add discount"}
              </button>
            </div>
          )}
        </form>

        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <button type="button" className={SMALL_BUTTON} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
