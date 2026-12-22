import { type FormEvent, Fragment, type ReactNode, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { BackButton } from "@forecast/components/BackButton";
import { cx } from "@shared/lib/classnames";
import { PageHeader } from "@forecast/components/PageHeader";
import { StatusBadge } from "@forecast/components/StatusBadge";
import {
  INPUT,
  LABEL,
  NOTICE_ERROR,
  PANEL,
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
import { paymentStatusFor } from "@forecast/domain/status";
import { BOOKING_TYPES, type BookingType } from "@forecast/domain/types";
import { BookingFormTerms } from "@website/components/booking/BookingFormTerms";
import { formatMoney } from "@forecast/lib/money";
import { PATHS } from "@forecast/lib/paths";
import { useServices } from "@forecast/services";
import { toError } from "@shared/types/asyncState";

const EMPTY_CATALOGUE: Catalogue = { joiners: [], privates: [] };
const CONTACT_METHODS = ["Viber", "WhatsApp", "Phone call", "SMS", "Email", "Messenger"];
const OTHER_TOUR = "__other__";
const CHIP_BUTTON =
  "rounded-full bg-[#26231a] px-4 py-1.5 text-xs font-semibold text-gold transition-colors hover:bg-[#322d20] disabled:opacity-50";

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

  const lead = draft.guests[0];
  const balanceAfter = totals.total - (booking?.amountPaid ?? 0);
  const previewStatus = paymentStatusFor(totals.total, booking?.amountPaid ?? 0, totals.needsQuote);

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        eyebrow={
          <BackButton fallback={booking ? PATHS.booking(booking.reference) : PATHS.bookings} />
        }
        title={booking ? "Edit booking" : "New booking"}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_17.5rem]">
        <div className="space-y-5">
          <FormCard number={1} title="Guest information">
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Full name *</span>
                <input
                  value={lead?.name ?? ""}
                  maxLength={160}
                  autoComplete="off"
                  aria-invalid={Boolean(errors["guests.0.name"])}
                  onChange={(event) =>
                    lead
                      ? updateGuest(0, { name: event.target.value })
                      : update({ guests: [{ ...emptyGuestDraft(), name: event.target.value }] })
                  }
                  className={INPUT}
                />
                <FieldError message={errors["guests.0.name"]} />
              </label>
              <label>
                <span className={LABEL}>Mobile</span>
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
                <span className={LABEL}>Email for booking confirmation</span>
                <input
                  type="email"
                  autoComplete="off"
                  maxLength={200}
                  value={draft.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => update({ email: event.target.value })}
                  className={INPUT}
                />
                <FieldError message={errors.email} />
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
                  onChange={(event) => update({ pickupLocation: event.target.value })}
                  className={INPUT}
                />
              </label>
              <label className="sm:col-span-2">
                <span className={LABEL}>Emergency contact</span>
                <input
                  value={answers.emergencyContact}
                  maxLength={500}
                  placeholder="Name · number · relationship"
                  onChange={(event) => updateAnswers({ emergencyContact: event.target.value })}
                  className={INPUT}
                />
              </label>
            </div>
          </FormCard>

          <FormCard
            number={2}
            title="Tours"
            action={
              <button
                type="button"
                className={CHIP_BUTTON}
                disabled={draft.tours.length >= 10}
                onClick={() =>
                  update({
                    tours: [...draft.tours, emptyTourDraft(draft.tours.at(-1)?.tourDate ?? today)],
                  })
                }
              >
                + Add tour
              </button>
            }
          >
            <FieldError message={errors.tours} />
            <div className="space-y-5">
              {draft.tours.map((tour, index) => {
                const preview = previewTour(tour, catalogue);
                const options = toursFor(tour.bookingType);
                const isKnown = options.some((option) => option.id === tour.tourId);
                const selectValue = tour.tourId ? tour.tourId : tour.tourName ? OTHER_TOUR : "";
                const isCustom = tour.priceSource === "manual";
                return (
                  <fieldset
                    key={tour.key}
                    className={cx(index > 0 && "border-t border-white/8 pt-4")}
                  >
                    {draft.tours.length > 1 && (
                      <legend className="mb-2 flex w-full items-center justify-between text-xs font-semibold text-gold">
                        Tour {index + 1}
                        <button
                          type="button"
                          className="text-xs font-normal text-red-300 hover:underline"
                          onClick={() =>
                            update({ tours: draft.tours.filter((_, i) => i !== index) })
                          }
                        >
                          Remove
                        </button>
                      </legend>
                    )}
                    <div className="grid gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                      <label>
                        <span className={LABEL}>Choose a tour *</span>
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
                        <span className={LABEL}>Date *</span>
                        <input
                          type="date"
                          value={tour.tourDate}
                          onChange={(event) => updateTour(index, { tourDate: event.target.value })}
                          className={INPUT}
                        />
                        <FieldError message={errors[`tours.${index}.tourDate`]} />
                      </label>
                      {selectValue === OTHER_TOUR && (
                        <label className="sm:col-span-2">
                          <span className={LABEL}>Tour name *</span>
                          <input
                            value={tour.tourName.trimStart()}
                            maxLength={160}
                            onChange={(event) =>
                              updateTour(index, { tourName: event.target.value })
                            }
                            className={INPUT}
                          />
                        </label>
                      )}
                    </div>
                    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1.2fr)] gap-x-4 gap-y-3">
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
                      <div>
                        <span className={LABEL}>Passengers</span>
                        <p
                          className={`${INPUT} flex items-center tabular-nums`}
                          title="One passenger per guest in the guest list"
                        >
                          {tour.pax}
                        </p>
                      </div>
                      <label>
                        <span className={LABEL}>Price basis</span>
                        <select
                          value={isCustom ? tour.pricing : preview.pricing}
                          disabled={!isCustom}
                          onChange={(event) =>
                            updateTour(index, {
                              pricing: event.target.value === "per_group" ? "per_group" : "per_pax",
                            })
                          }
                          className={SELECT}
                        >
                          <option value="per_pax">Per passenger</option>
                          <option value="per_group">Whole group</option>
                        </select>
                      </label>
                    </div>
                    <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                      <label>
                        <span className={LABEL}>
                          {(isCustom ? tour.pricing : preview.pricing) === "per_group"
                            ? "Group rate"
                            : "Rate per passenger"}
                        </span>
                        {isCustom ? (
                          <input
                            inputMode="decimal"
                            value={tour.unitPrice}
                            onChange={(event) =>
                              updateTour(index, { unitPrice: event.target.value })
                            }
                            className={INPUT}
                          />
                        ) : (
                          <p className={`${INPUT} flex items-center tabular-nums`}>
                            {preview.unitPrice === null
                              ? "To be quoted"
                              : formatMoney(preview.unitPrice)}
                          </p>
                        )}
                        <FieldError message={errors[`tours.${index}.unitPrice`]} />
                      </label>
                      <div>
                        <span className={LABEL}>Tour total</span>
                        <p className={`${INPUT} flex items-center tabular-nums`}>
                          {preview.lineTotal === null ? "—" : formatMoney(preview.lineTotal)}
                        </p>
                      </div>
                    </div>
                    <label className="mt-3 inline-flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={isCustom}
                        onChange={(event) =>
                          updateTour(index, {
                            priceSource: event.target.checked ? "manual" : "list",
                            unitPrice:
                              event.target.checked && !tour.unitPrice && preview.unitPrice !== null
                                ? String(preview.unitPrice)
                                : tour.unitPrice,
                            pricing: preview.pricing,
                          })
                        }
                        className="size-3.5 accent-gold"
                      />
                      Custom price
                    </label>
                  </fieldset>
                );
              })}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard
            number={3}
            title="Guests"
            action={
              <button
                type="button"
                className={CHIP_BUTTON}
                onClick={() => update({ guests: [...draft.guests, emptyGuestDraft()] })}
              >
                + Guest
              </button>
            }
          >
            <FieldError message={errors.guests} />
            <div className="grid grid-cols-[minmax(0,1fr)_3.25rem_6.5rem_minmax(0,0.85fr)_1rem] gap-x-2 gap-y-2 text-xs text-muted">
              <span>Full name</span>
              <span>Age</span>
              <span>Gender</span>
              <span>Nationality</span>
              <span />
              {draft.guests.map((guest, index) => (
                <Fragment key={guest.key}>
                  <input
                    aria-label={`Guest ${index + 1} name`}
                    value={guest.name}
                    maxLength={160}
                    aria-invalid={Boolean(errors[`guests.${index}.name`])}
                    title={errors[`guests.${index}.name`]}
                    onChange={(event) => updateGuest(index, { name: event.target.value })}
                    className={cx(INPUT, errors[`guests.${index}.name`] && "border-red-400/70")}
                  />
                  <input
                    aria-label={`Guest ${index + 1} age`}
                    inputMode="numeric"
                    value={guest.age}
                    maxLength={3}
                    title={errors[`guests.${index}.age`]}
                    onChange={(event) =>
                      updateGuest(index, { age: event.target.value.replace(/\D/g, "") })
                    }
                    className={cx(INPUT, errors[`guests.${index}.age`] && "border-red-400/70")}
                  />
                  <select
                    aria-label={`Guest ${index + 1} gender`}
                    value={guest.gender}
                    onChange={(event) => updateGuest(index, { gender: event.target.value })}
                    className={cx(SELECT, "!pr-6")}
                  >
                    <option value="">—</option>
                    {[...new Set(["Male", "Female", guest.gender].filter(Boolean))].map(
                      (gender) => (
                        <option key={gender}>{gender}</option>
                      ),
                    )}
                  </select>
                  <input
                    aria-label={`Guest ${index + 1} nationality`}
                    value={guest.nationality}
                    maxLength={80}
                    onChange={(event) => updateGuest(index, { nationality: event.target.value })}
                    className={INPUT}
                  />
                  <button
                    type="button"
                    aria-label={`Remove guest ${index + 1}`}
                    disabled={draft.guests.length === 1}
                    onClick={() => update({ guests: draft.guests.filter((_, i) => i !== index) })}
                    className="text-base text-muted hover:text-red-300 disabled:invisible"
                  >
                    ×
                  </button>
                </Fragment>
              ))}
            </div>
            {Object.keys(errors).some((key) => key.startsWith("guests.")) && (
              <p className="mt-2 text-xs text-red-300">
                {Object.entries(errors)
                  .filter(([key]) => key.startsWith("guests."))
                  .map(([, message]) => message)
                  .filter((message, i, all) => all.indexOf(message) === i)
                  .join(" ")}
              </p>
            )}
          </FormCard>

          <FormCard number={4} title="Charges & discounts">
            {booking && booking.adjustments.length > 0 ? (
              <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-2 text-xs text-muted">
                <span>Description</span>
                <span>Amount</span>
                {booking.adjustments.map((adjustment) => (
                  <Fragment key={adjustment.id}>
                    <p className={`${INPUT} flex items-center truncate`}>{adjustment.label}</p>
                    <p className={`${INPUT} flex items-center tabular-nums`}>
                      {adjustment.kind === "discount" ? "− " : ""}
                      {formatMoney(adjustment.amount)}
                    </p>
                  </Fragment>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No charges or discounts.</p>
            )}
            <p className="mt-3 text-xs text-muted">
              {booking
                ? "Add or change charges and discounts on the guest folio."
                : "Add charges and discounts on the guest folio after saving."}
            </p>
          </FormCard>

          <FormCard number={5} title="Additional information">
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <label>
                <span className={LABEL}>Food allergy</span>
                <input
                  maxLength={1000}
                  value={answers.foodAllergy}
                  onChange={(event) => updateAnswers({ foodAllergy: event.target.value })}
                  className={INPUT}
                />
              </label>
              <label>
                <span className={LABEL}>Special request, printed on voucher</span>
                <input
                  maxLength={2000}
                  value={draft.specialRequests}
                  onChange={(event) => update({ specialRequests: event.target.value })}
                  className={INPUT}
                />
              </label>
              <label className="sm:col-span-2">
                <span className={LABEL}>Internal remarks · Team only</span>
                <textarea
                  rows={2}
                  maxLength={4000}
                  value={draft.remarks}
                  onChange={(event) => update({ remarks: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
              <label className="sm:col-span-2">
                <span className={LABEL}>Additional notes</span>
                <textarea
                  rows={2}
                  maxLength={2000}
                  value={answers.additionalNotes}
                  onChange={(event) => updateAnswers({ additionalNotes: event.target.value })}
                  className={`${INPUT} h-auto py-2`}
                />
              </label>
            </div>
          </FormCard>
        </div>

        <aside className="rounded-2xl border border-gold/40 bg-[#14120e] p-5 xl:sticky xl:top-24 xl:row-span-2 xl:self-start">
          <h2 className="mb-4 font-serif text-2xl text-cream">Financial breakdown</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Tours</dt>
              <dd className="tabular-nums">{formatMoney(totals.toursTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Charges</dt>
              <dd className="tabular-nums">{formatMoney(totals.charges)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Discounts</dt>
              <dd className="tabular-nums">− {formatMoney(totals.discounts)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3">
              <dt className="text-cream">Total amount</dt>
              <dd className="font-semibold text-cream tabular-nums">{formatMoney(totals.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Paid so far</dt>
              <dd className="tabular-nums">{formatMoney(booking?.amountPaid ?? 0)}</dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-white/10 pt-4" aria-live="polite">
            <p className="text-sm text-muted">Balance after saving</p>
            <p
              key={balanceAfter}
              className="animate-bump font-serif text-[2.6rem] leading-tight text-gold tabular-nums"
            >
              {formatMoney(balanceAfter)}
            </p>
            <StatusBadge status={previewStatus} className="mt-3" />
          </div>
          {totals.needsQuote && (
            <p className="mt-3 text-xs text-yellow-200">
              A tour has no price yet. Tick Custom price to enter one, or quote it later.
            </p>
          )}
          <p className="mt-3 text-xs text-muted">
            {booking
              ? `Saving updates ${booking.reference} and its booking history.`
              : "Saved in the same list as website bookings, with its own booking reference."}
          </p>
          {saveError && (
            <p role="alert" className={`mt-3 ${NOTICE_ERROR}`}>
              {saveError}
            </p>
          )}
          <button type="submit" className={`${PRIMARY_BUTTON} mt-6 w-full`} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save booking"}
          </button>
          <Link
            to={booking ? PATHS.booking(booking.reference) : PATHS.bookings}
            className="mt-3 flex h-10 items-center justify-center rounded-full bg-ink text-sm font-semibold text-cream hover:text-gold"
          >
            Cancel
          </Link>
        </aside>

        <div className="space-y-5 xl:col-span-2">
          <details className={PANEL}>
            <summary className="cursor-pointer text-lg font-semibold text-cream marker:text-gold">
              Equipment, rental add-ons and terms
            </summary>
            <div className="mt-5 space-y-5">
              <ChoiceRow
                legend="Mask and snorkel (complimentary)"
                options={YES_NO}
                value={answers.maskAndSnorkel}
                onChange={(maskAndSnorkel) => updateAnswers({ maskAndSnorkel })}
              />
              <CheckboxRow
                legend="Equipment & rental add-ons"
                options={RENTAL_ADD_ONS}
                values={answers.rentalAddOns}
                onChange={(rentalAddOns) => updateAnswers({ rentalAddOns })}
              />
              <BookingFormTerms />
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
          </details>
        </div>
      </div>
    </form>
  );
}

/* Numbered card of the booking form, as in 1 Guest information. */
function FormCard({
  number,
  title,
  action,
  children,
}: {
  number: number;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gold/40 bg-[#14120e] p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-7 flex-none place-items-center rounded-full bg-gold text-xs font-bold text-ink">
          {number}
        </span>
        <h2 className="font-sans text-lg font-semibold text-cream">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  );
}
