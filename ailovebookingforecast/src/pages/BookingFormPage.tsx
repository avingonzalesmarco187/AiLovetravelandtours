import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { BackButton } from "@forecast/components/BackButton";
import { PageHeader } from "@forecast/components/PageHeader";
import {
  INPUT,
  LABEL,
  NOTICE_ERROR,
  PANEL,
  PANEL_TITLE,
  PRIMARY_BUTTON,
  SELECT,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import { useBooking, useBookingData } from "@forecast/data/BookingDataContext";
import {
  type AdjustmentDraft,
  type BookingDraft,
  type DraftErrors,
  draftFromBooking,
  draftToPayload,
  emptyDraft,
  emptyTourDraft,
  type GuestDraft,
  newRowKey,
  previewTotals,
  previewTour,
  type TourDraft,
  validateDraft,
} from "@forecast/domain/bookingDraft";
import type { Catalogue } from "@forecast/domain/catalogue";
import { BOOKING_TYPES, type BookingType } from "@forecast/domain/types";
import { formatMoney } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";

const EMPTY_CATALOGUE: Catalogue = { joiners: [], privates: [] };
const CONTACT_METHODS = ["Viber", "WhatsApp", "Phone call", "SMS", "Email", "Messenger"];
const OTHER_TOUR = "__other__";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <span role="alert" className="mt-1 block text-xs text-red-300">
      {message}
    </span>
  ) : null;
}

/* Form for a new walk-in booking, or for editing any booking from the website or walk-in. */
export function BookingFormPage() {
  const { reference } = useParams();
  const booking = useBooking(reference);
  const isEditing = reference !== undefined;
  const { store } = useServices();
  const { today, reload } = useBookingData();
  const navigate = useNavigate();

  const [draft, setDraft] = useState<BookingDraft>(() =>
    booking ? draftFromBooking(booking) : emptyDraft(today),
  );
  const [catalogue, setCatalogue] = useState<Catalogue>(EMPTY_CATALOGUE);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  /* One key per form, so a double click or a retry never creates two walk-in bookings. */
  const [clientKey] = useState(() => crypto.randomUUID());

  useEffect(() => {
    let isCurrent = true;
    store
      .loadCatalogue()
      .then((loaded) => isCurrent && setCatalogue(loaded))
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, [store]);

  if (isEditing && !booking) {
    return (
      <div className={PANEL}>
        <p className="text-sm text-parchment">This booking could not be found.</p>
        <Link to={PATHS.bookings} className={`${SMALL_BUTTON} mt-3`}>
          Back to bookings
        </Link>
      </div>
    );
  }

  const totals = previewTotals(draft, catalogue);
  const update = (patch: Partial<BookingDraft>) =>
    setDraft((current) => ({ ...current, ...patch }));
  const updateTour = (index: number, patch: Partial<TourDraft>) =>
    update({ tours: draft.tours.map((tour, i) => (i === index ? { ...tour, ...patch } : tour)) });
  const updateGuest = (index: number, patch: Partial<GuestDraft>) =>
    update({
      guests: draft.guests.map((guest, i) => (i === index ? { ...guest, ...patch } : guest)),
    });
  const updateAdjustment = (index: number, patch: Partial<AdjustmentDraft>) =>
    update({
      adjustments: draft.adjustments.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSaveError("Please fix the highlighted fields.");
      return;
    }
    setIsSaving(true);
    setSaveError(null);
    try {
      const saved = await store.saveBooking(
        draftToPayload(draft, { id: booking?.id, clientKey: booking ? undefined : clientKey }),
      );
      await reload();
      navigate(PATHS.booking(saved.reference));
    } catch (caught) {
      setSaveError(toError(caught).message);
      setIsSaving(false);
    }
  };

  const toursFor = (type: BookingType) =>
    type === "Joiners"
      ? catalogue.joiners.map((tour) => ({
          id: tour.id,
          label: `${tour.name} · ${formatMoney(tour.price)}/pax`,
        }))
      : catalogue.privates.map((tour) => ({ id: tour.id, label: `${tour.name} · group price` }));

  return (
    <form onSubmit={submit} noValidate>
      <BackButton fallback={booking ? PATHS.booking(booking.reference) : PATHS.bookings} />
      <PageHeader
        title={booking ? `Edit ${booking.reference}` : "New walk-in booking"}
        description={
          booking
            ? "Changes are saved to the booking history."
            : "Saved in the same list as website bookings, with its own booking reference."
        }
        actions={
          <Link
            to={booking ? PATHS.booking(booking.reference) : PATHS.bookings}
            className={SMALL_BUTTON}
          >
            Cancel
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Customer</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className={LABEL}>Customer or booking name *</span>
                <input
                  value={draft.customerName}
                  maxLength={120}
                  onChange={(event) => update({ customerName: event.target.value })}
                  className={INPUT}
                />
                <FieldError message={errors.customerName} />
              </label>
              <label>
                <span className={LABEL}>Contact number</span>
                <input
                  type="tel"
                  value={draft.phone}
                  maxLength={40}
                  onChange={(event) => update({ phone: event.target.value })}
                  className={INPUT}
                />
                <FieldError message={errors.phone} />
              </label>
              <label>
                <span className={LABEL}>Email</span>
                <input
                  type="email"
                  value={draft.email}
                  maxLength={200}
                  onChange={(event) => update({ email: event.target.value })}
                  className={INPUT}
                />
                <FieldError message={errors.email} />
              </label>
              <label>
                <span className={LABEL}>Preferred contact</span>
                <select
                  value={draft.contactMethod}
                  onChange={(event) => update({ contactMethod: event.target.value })}
                  className={SELECT}
                >
                  <option value="">Not specified</option>
                  {[...new Set([...CONTACT_METHODS, draft.contactMethod].filter(Boolean))].map(
                    (method) => (
                      <option key={method}>{method}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                <span className={LABEL}>Pickup location</span>
                <input
                  value={draft.pickupLocation}
                  maxLength={300}
                  placeholder="Hotel or meeting point"
                  onChange={(event) => update({ pickupLocation: event.target.value })}
                  className={INPUT}
                />
              </label>
            </div>
          </section>

          <section className={PANEL}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={PANEL_TITLE}>Tours</h2>
              <button
                type="button"
                className={SMALL_BUTTON}
                disabled={draft.tours.length >= 10}
                onClick={() =>
                  update({
                    tours: [
                      ...draft.tours,
                      {
                        ...emptyTourDraft(draft.tours.at(-1)?.tourDate ?? today),
                        pax: draft.tours.at(-1)?.pax ?? "1",
                      },
                    ],
                  })
                }
              >
                + Add tour
              </button>
            </div>
            <FieldError message={errors.tours} />
            <div className="space-y-4">
              {draft.tours.map((tour, index) => {
                const preview = previewTour(tour, catalogue);
                const options = toursFor(tour.bookingType);
                const isKnown = options.some((option) => option.id === tour.tourId);
                const selectValue = tour.tourId ? tour.tourId : tour.tourName ? OTHER_TOUR : "";
                return (
                  <fieldset
                    key={tour.key}
                    className="rounded-xl border border-gold/15 bg-ink/40 p-3"
                  >
                    <legend className="px-1 text-xs font-semibold text-gold-light">
                      Tour {index + 1}
                    </legend>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[9.5rem_8rem_minmax(0,1fr)_5.5rem]">
                      <label>
                        <span className={LABEL}>Tour date *</span>
                        <input
                          type="date"
                          value={tour.tourDate}
                          onChange={(event) => updateTour(index, { tourDate: event.target.value })}
                          className={INPUT}
                        />
                        <FieldError message={errors[`tours.${index}.tourDate`]} />
                      </label>
                      <label>
                        <span className={LABEL}>Type</span>
                        <select
                          value={tour.bookingType}
                          onChange={(event) =>
                            updateTour(index, {
                              bookingType: event.target.value as BookingType,
                              tourId: "",
                              pricing: event.target.value === "Private" ? "per_group" : "per_pax",
                            })
                          }
                          className={SELECT}
                        >
                          {BOOKING_TYPES.map((type) => (
                            <option key={type}>{type}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span className={LABEL}>Tour *</span>
                        <select
                          value={selectValue}
                          onChange={(event) => {
                            const value = event.target.value;
                            updateTour(index, {
                              tourId: value === OTHER_TOUR ? "" : value,
                              tourName: value === OTHER_TOUR ? tour.tourName || " " : "",
                              priceSource: value === OTHER_TOUR ? "manual" : tour.priceSource,
                            });
                          }}
                          className={SELECT}
                        >
                          <option value="">Choose a tour</option>
                          {options.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                          {tour.tourId && !isKnown && (
                            <option value={tour.tourId}>{tour.tourName || tour.tourId}</option>
                          )}
                          <option value={OTHER_TOUR}>Other tour (type the name)</option>
                        </select>
                        <FieldError message={errors[`tours.${index}.tour`]} />
                      </label>
                      <label>
                        <span className={LABEL}>Pax *</span>
                        <input
                          inputMode="numeric"
                          value={tour.pax}
                          maxLength={3}
                          onChange={(event) =>
                            updateTour(index, { pax: event.target.value.replace(/\D/g, "") })
                          }
                          className={INPUT}
                        />
                        <FieldError message={errors[`tours.${index}.pax`]} />
                      </label>
                    </div>
                    {selectValue === OTHER_TOUR && (
                      <label className="mt-3 block">
                        <span className={LABEL}>Tour name *</span>
                        <input
                          value={tour.tourName.trimStart()}
                          maxLength={160}
                          onChange={(event) => updateTour(index, { tourName: event.target.value })}
                          className={INPUT}
                        />
                      </label>
                    )}
                    <div className="mt-3 flex flex-wrap items-end gap-3">
                      <label className="inline-flex items-center gap-2 text-sm text-parchment">
                        <input
                          type="checkbox"
                          checked={tour.priceSource === "manual"}
                          onChange={(event) =>
                            updateTour(index, {
                              priceSource: event.target.checked ? "manual" : "list",
                              unitPrice:
                                event.target.checked &&
                                !tour.unitPrice &&
                                preview.unitPrice !== null
                                  ? String(preview.unitPrice)
                                  : tour.unitPrice,
                              pricing: preview.pricing,
                            })
                          }
                          className="size-4 accent-gold"
                        />
                        Custom price
                      </label>
                      {tour.priceSource === "manual" && (
                        <>
                          <label className="w-36">
                            <span className={LABEL}>Price (₱)</span>
                            <input
                              inputMode="decimal"
                              value={tour.unitPrice}
                              onChange={(event) =>
                                updateTour(index, { unitPrice: event.target.value })
                              }
                              className={INPUT}
                            />
                          </label>
                          <label className="w-40">
                            <span className={LABEL}>Charged</span>
                            <select
                              value={tour.pricing}
                              onChange={(event) =>
                                updateTour(index, {
                                  pricing:
                                    event.target.value === "per_group" ? "per_group" : "per_pax",
                                })
                              }
                              className={SELECT}
                            >
                              <option value="per_pax">Per passenger</option>
                              <option value="per_group">For the whole group</option>
                            </select>
                          </label>
                        </>
                      )}
                      <p className="ml-auto text-right text-sm">
                        <span className="block text-xs text-muted">
                          {preview.unitPrice === null
                            ? "Price to be quoted"
                            : preview.pricing === "per_pax"
                              ? `${formatMoney(preview.unitPrice)} × ${tour.pax || 0} pax`
                              : "Group price"}
                        </span>
                        <span className="font-semibold text-cream tabular-nums">
                          {preview.lineTotal === null ? "—" : formatMoney(preview.lineTotal)}
                        </span>
                      </p>
                      {draft.tours.length > 1 && (
                        <button
                          type="button"
                          className="text-xs text-red-300 hover:underline"
                          onClick={() =>
                            update({ tours: draft.tours.filter((_, i) => i !== index) })
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <FieldError message={errors[`tours.${index}.unitPrice`]} />
                  </fieldset>
                );
              })}
            </div>
          </section>

          <section className={PANEL}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={PANEL_TITLE}>Guests</h2>
              <button
                type="button"
                className={SMALL_BUTTON}
                disabled={draft.guests.length >= 100}
                onClick={() =>
                  update({
                    guests: [
                      ...draft.guests,
                      { key: newRowKey(), name: "", age: "", gender: "", nationality: "" },
                    ],
                  })
                }
              >
                + Add guest
              </button>
            </div>
            {draft.guests.length === 0 && (
              <p className="text-sm text-muted">Optional. Add guest names for the manifest.</p>
            )}
            <div className="space-y-2">
              {draft.guests.map((guest, index) => (
                <div
                  key={guest.key}
                  className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_5rem_8rem_9rem_auto]"
                >
                  <div>
                    <input
                      aria-label={`Guest ${index + 1} name`}
                      placeholder="Full name"
                      value={guest.name}
                      maxLength={120}
                      onChange={(event) => updateGuest(index, { name: event.target.value })}
                      className={INPUT}
                    />
                    <FieldError message={errors[`guests.${index}.name`]} />
                  </div>
                  <div>
                    <input
                      aria-label={`Guest ${index + 1} age`}
                      placeholder="Age"
                      inputMode="numeric"
                      maxLength={3}
                      value={guest.age}
                      onChange={(event) =>
                        updateGuest(index, { age: event.target.value.replace(/\D/g, "") })
                      }
                      className={INPUT}
                    />
                    <FieldError message={errors[`guests.${index}.age`]} />
                  </div>
                  <input
                    aria-label={`Guest ${index + 1} gender`}
                    placeholder="Gender"
                    value={guest.gender}
                    maxLength={30}
                    onChange={(event) => updateGuest(index, { gender: event.target.value })}
                    className={INPUT}
                  />
                  <input
                    aria-label={`Guest ${index + 1} nationality`}
                    placeholder="Nationality"
                    value={guest.nationality}
                    maxLength={60}
                    onChange={(event) => updateGuest(index, { nationality: event.target.value })}
                    className={INPUT}
                  />
                  <button
                    type="button"
                    className="h-10 text-xs text-red-300 hover:underline"
                    onClick={() => update({ guests: draft.guests.filter((_, i) => i !== index) })}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className={PANEL}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className={PANEL_TITLE}>Additional charges and discounts</h2>
              <div className="flex gap-2">
                {(["charge", "discount"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className={SMALL_BUTTON}
                    disabled={draft.adjustments.length >= 20}
                    onClick={() =>
                      update({
                        adjustments: [
                          ...draft.adjustments,
                          { key: newRowKey(), kind, label: "", amount: "" },
                        ],
                      })
                    }
                  >
                    + {kind === "charge" ? "Charge" : "Discount"}
                  </button>
                ))}
              </div>
            </div>
            {draft.adjustments.length === 0 && (
              <p className="text-sm text-muted">
                For example GoPro rental, van transfer or a promo discount.
              </p>
            )}
            <div className="space-y-2">
              {draft.adjustments.map((item, index) => (
                <div
                  key={item.key}
                  className="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)_9rem_auto]"
                >
                  <select
                    aria-label="Charge or discount"
                    value={item.kind}
                    onChange={(event) =>
                      updateAdjustment(index, {
                        kind: event.target.value === "discount" ? "discount" : "charge",
                      })
                    }
                    className={SELECT}
                  >
                    <option value="charge">Charge (+)</option>
                    <option value="discount">Discount (−)</option>
                  </select>
                  <div>
                    <input
                      aria-label="Description"
                      placeholder="Description"
                      value={item.label}
                      maxLength={120}
                      onChange={(event) => updateAdjustment(index, { label: event.target.value })}
                      className={INPUT}
                    />
                    <FieldError message={errors[`adjustments.${index}.label`]} />
                  </div>
                  <div>
                    <input
                      aria-label="Amount in pesos"
                      placeholder="₱0.00"
                      inputMode="decimal"
                      value={item.amount}
                      onChange={(event) => updateAdjustment(index, { amount: event.target.value })}
                      className={INPUT}
                    />
                    <FieldError message={errors[`adjustments.${index}.amount`]} />
                  </div>
                  <button
                    type="button"
                    className="h-10 text-xs text-red-300 hover:underline"
                    onClick={() =>
                      update({ adjustments: draft.adjustments.filter((_, i) => i !== index) })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Notes</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Special requests (printed on the voucher)</span>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={draft.specialRequests}
                  onChange={(event) => update({ specialRequests: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
              <label>
                <span className={LABEL}>Internal remarks (team only)</span>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={draft.remarks}
                  onChange={(event) => update({ remarks: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
            </div>
          </section>
        </div>

        <aside className="xl:sticky xl:top-20 xl:self-start">
          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-3`}>Financial breakdown</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Tours</dt>
                <dd className="tabular-nums">{formatMoney(totals.toursTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Additional charges</dt>
                <dd className="tabular-nums">+ {formatMoney(totals.charges)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Discounts</dt>
                <dd className="tabular-nums">− {formatMoney(totals.discounts)}</dd>
              </div>
              <div className="flex justify-between border-t border-gold/20 pt-2 text-base">
                <dt className="font-semibold text-cream">Total</dt>
                <dd className="font-semibold text-gold-light tabular-nums">
                  {formatMoney(totals.total)}
                </dd>
              </div>
              {booking && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-muted">Paid so far</dt>
                    <dd className="tabular-nums">{formatMoney(booking.amountPaid)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Balance after saving</dt>
                    <dd className="tabular-nums">
                      {formatMoney(totals.total - booking.amountPaid)}
                    </dd>
                  </div>
                </>
              )}
            </dl>
            {totals.needsQuote && (
              <p className="mt-3 text-xs text-yellow-200">
                A tour has no price yet. Tick Custom price to enter one, or quote it later.
              </p>
            )}
            <p className="mt-3 text-xs text-muted">
              Total = tour price × passengers (or the group price) + charges − discounts. The
              database checks the prices again when you save.
            </p>
            {saveError && (
              <p role="alert" className={`mt-3 ${NOTICE_ERROR}`}>
                {saveError}
              </p>
            )}
            <button type="submit" className={`${PRIMARY_BUTTON} mt-4 w-full`} disabled={isSaving}>
              {isSaving ? "Saving…" : booking ? "Save changes" : "Create booking"}
            </button>
          </section>
        </aside>
      </div>
    </form>
  );
}
