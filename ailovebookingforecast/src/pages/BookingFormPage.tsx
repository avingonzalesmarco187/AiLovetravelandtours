import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { BackButton } from "@forecast/components/BackButton";
import { GuestCards } from "@forecast/components/GuestCards";
import { FIELD_INPUT, FormField } from "@shared/components/ui/FormField";
import { cx } from "@shared/lib/classnames";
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
  type BookingDraft,
  type DraftErrors,
  draftFromBooking,
  draftToPayload,
  emptyDraft,
  emptyTourDraft,
  type GuestDraft,
  emptyGuestDraft,
  syncWithGuests,
  previewTotals,
  previewTour,
  type TourDraft,
  validateDraft,
} from "@forecast/domain/bookingDraft";
import type { Catalogue } from "@forecast/domain/catalogue";
import {
  AGREEMENT_OPTIONS,
  type FormAnswers,
  ISSUED_EQUIPMENT,
  RENTAL_ADD_ONS,
  YES_NO,
} from "@forecast/domain/formAnswers";
import { BOOKING_TYPES, type BookingType } from "@forecast/domain/types";
import { BookingFormTerms } from "@website/components/booking/BookingFormTerms";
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

/* One answer from a short list, shown as buttons. Clicking the chosen one again clears it. */
function ChoiceRow({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className={LABEL}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(value === option ? "" : option)}
            className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
              value === option
                ? "border-gold bg-gold/15 text-gold-light"
                : "border-gold/20 text-parchment hover:border-gold/50"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* Any number of answers from a list, as tick boxes. */
function CheckboxRow({
  legend,
  options,
  values,
  onChange,
}: {
  legend: string;
  options: readonly string[];
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className={LABEL}>{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => (
          <label
            key={option}
            className="flex items-center gap-2 rounded-lg border border-gold/15 bg-ink/40 px-3 py-2 text-sm text-parchment"
          >
            <input
              type="checkbox"
              checked={values.includes(option)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? options.filter((item) => item === option || values.includes(item))
                    : values.filter((item) => item !== option),
                )
              }
              className="size-4 accent-gold"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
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
    setDraft((current) => syncWithGuests({ ...current, ...patch }));
  const updateTour = (index: number, patch: Partial<TourDraft>) =>
    update({ tours: draft.tours.map((tour, i) => (i === index ? { ...tour, ...patch } : tour)) });
  const answers = draft.answers;
  const updateAnswers = (patch: Partial<FormAnswers>) =>
    setDraft((current) => ({ ...current, answers: { ...current.answers, ...patch } }));
  const updateGuest = (index: number, patch: Partial<GuestDraft>) =>
    update({
      guests: draft.guests.map((guest, i) => (i === index ? { ...guest, ...patch } : guest)),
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
          <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-gold/35 bg-gold/8 px-6 py-4">
            <div aria-live="polite" className="min-w-48 flex-1">
              <p className="text-xs tracking-[0.16em] text-muted uppercase">Total amount</p>
              <p
                key={totals.total}
                className="animate-bump font-serif text-3xl text-gold tabular-nums"
              >
                {formatMoney(totals.total)}
              </p>
              <ul className="mt-1 space-y-1 text-xs text-muted">
                {draft.tours.map((tour) => {
                  const preview = previewTour(tour, catalogue);
                  const guestLabel = `${tour.pax} guest${tour.pax === "1" ? "" : "s"}`;
                  return (
                    <li key={tour.key}>
                      {tour.tourId || tour.tourName.trim()
                        ? `${preview.name} (${tour.bookingType}) · `
                        : "Choose a tour · "}
                      {preview.unitPrice === null
                        ? "price to be quoted"
                        : preview.pricing === "per_pax"
                          ? `${formatMoney(preview.unitPrice)} × ${guestLabel}`
                          : `${formatMoney(preview.lineTotal ?? 0)} for the group of ${tour.pax}`}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="sm:text-right">
              <p className="text-xs tracking-[0.16em] text-muted uppercase">
                Number of guests (pax)
              </p>
              <p key={draft.guests.length} className="animate-bump font-serif text-3xl text-cream">
                {draft.guests.length}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-gold/20 bg-ink/40 p-4 sm:p-6">
            <h2 className="mb-6 font-serif text-xl text-gold">Guest Information</h2>
            <div className="flex flex-col gap-6">
              <FormField
                label="Guest Email Address (for Booking Confirmation)"
                error={errors.email}
                hint="A valid email address where the booking confirmation and reference number can be sent."
              >
                {({ id, errorId, invalidClass }) => (
                  <input
                    id={id}
                    type="email"
                    autoComplete="off"
                    maxLength={200}
                    value={draft.email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? errorId : undefined}
                    onChange={(event) => update({ email: event.target.value })}
                    className={cx(FIELD_INPUT, invalidClass)}
                  />
                )}
              </FormField>
              <GuestCards
                guests={draft.guests}
                errors={errors}
                onChange={updateGuest}
                onAdd={() => update({ guests: [...draft.guests, emptyGuestDraft()] })}
                onRemove={(index) => update({ guests: draft.guests.filter((_, i) => i !== index) })}
              />
            </div>
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Contact &amp; tour details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Mobile / phone number</span>
                <input
                  type="tel"
                  value={draft.phone}
                  maxLength={40}
                  placeholder="Enter mobile number"
                  onChange={(event) => update({ phone: event.target.value })}
                  className={INPUT}
                />
                <FieldError message={errors.phone} />
              </label>
              <label>
                <span className={LABEL}>Preferred contact method</span>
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
              <label className="sm:col-span-2">
                <span className={LABEL}>Pickup location / hotel and room number</span>
                <input
                  value={draft.pickupLocation}
                  maxLength={300}
                  placeholder="Hotel, room number or meeting point"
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
                    tours: [...draft.tours, emptyTourDraft(draft.tours.at(-1)?.tourDate ?? today)],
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
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[9.5rem_8rem_minmax(0,1fr)_5rem]">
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
                      <div>
                        <span className={LABEL}>Pax</span>
                        <p
                          className="flex h-10 items-center text-sm font-semibold text-cream tabular-nums"
                          title="One passenger per guest"
                        >
                          {tour.pax}
                        </p>
                      </div>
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
            <h2 className={`${PANEL_TITLE} mb-4`}>Special requirements</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Food allergy / dietary requirements</span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={answers.foodAllergy}
                  onChange={(event) => updateAnswers({ foodAllergy: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
              <label>
                <span className={LABEL}>Special request (printed on the voucher)</span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={draft.specialRequests}
                  onChange={(event) => update({ specialRequests: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
            </div>
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Complimentary equipment &amp; rental add-ons</h2>
            <ChoiceRow
              legend="Mask and snorkel (complimentary)"
              options={YES_NO}
              value={answers.maskAndSnorkel}
              onChange={(maskAndSnorkel) => updateAnswers({ maskAndSnorkel })}
            />
            <hr className="my-4 border-gold/15" />
            <CheckboxRow
              legend="Equipment & rental add-ons"
              options={RENTAL_ADD_ONS}
              values={answers.rentalAddOns}
              onChange={(rentalAddOns) => updateAnswers({ rentalAddOns })}
            />
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Additional information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Emergency contact name and contact number</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={answers.emergencyContact}
                  onChange={(event) => updateAnswers({ emergencyContact: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
              <label>
                <span className={LABEL}>Additional notes</span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={answers.additionalNotes}
                  onChange={(event) => updateAnswers({ additionalNotes: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
            </div>
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Terms and conditions</h2>
            <BookingFormTerms />
            <div className="mt-5 space-y-4">
              <CheckboxRow
                legend="Equipment issued"
                options={ISSUED_EQUIPMENT}
                values={answers.equipmentIssued}
                onChange={(equipmentIssued) => updateAnswers({ equipmentIssued })}
              />
              <label className="block">
                <span className={LABEL}>Other equipment details</span>
                <input
                  value={answers.otherEquipmentDetails}
                  maxLength={500}
                  onChange={(event) => updateAnswers({ otherEquipmentDetails: event.target.value })}
                  className={INPUT}
                />
              </label>
              <label className="block">
                <span className={LABEL}>Remarks / equipment condition</span>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={answers.equipmentRemarks}
                  onChange={(event) => updateAnswers({ equipmentRemarks: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
              <ChoiceRow
                legend="Equipment acknowledgement"
                options={AGREEMENT_OPTIONS}
                value={answers.equipmentAcknowledgement}
                onChange={(equipmentAcknowledgement) => updateAnswers({ equipmentAcknowledgement })}
              />
              <label className="flex items-start gap-2 rounded-xl border border-gold/20 bg-ink/40 p-3 text-sm text-parchment">
                <input
                  type="checkbox"
                  checked={answers.hasAgreedToTerms}
                  onChange={(event) => updateAnswers({ hasAgreedToTerms: event.target.checked })}
                  className="mt-0.5 size-4 accent-gold"
                />
                The guest has read and agrees to the Terms and Conditions of AiLove Travel &amp;
                Tours.
              </label>
            </div>
          </section>

          <section className={PANEL}>
            <h2 className={`${PANEL_TITLE} mb-4`}>Internal remarks</h2>
            <label className="block">
              <span className={LABEL}>Team only, not shown to the guest</span>
              <textarea
                rows={4}
                maxLength={4000}
                value={draft.remarks}
                onChange={(event) => update({ remarks: event.target.value })}
                className={`${INPUT} h-auto py-2`}
              />
            </label>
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
