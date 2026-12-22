import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { Offer, OfferKind } from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
import { AppButton } from "@shared/components/ui/AppButton";
import {
  FIELD_INPUT,
  FIELD_LABEL,
  FIELD_TEXTAREA,
  FormField,
} from "@shared/components/ui/FormField";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import {
  fromOfferFormValues,
  type OfferFormErrors,
  type OfferFormValues,
  toOfferFormValues,
  validateOfferForm,
} from "@admin/lib/offerForm";
import { ACCEPTED_IMAGE_TYPES, checkImageFile, shrinkImage } from "@admin/lib/shrinkImage";
import { AdminNotice, type Notice } from "./AdminNotice";
import { SMALL_BUTTON } from "./adminStyles";

const PHOTO_MAX_SIDE = 1600;

export interface OfferFormProps {
  kind: OfferKind;
  /* Pass an existing offer to edit it, or leave empty to create a new one. */
  initial?: Offer;
  sortOrder: number;
  onSaved: (title: string) => void;
  onCancel: () => void;
}

/*
  Form for a van transfer, ferry ticket or extra service. The fields shown depend on the offer type.
*/
export function OfferForm({ kind, initial, sortOrder, onSaved, onCancel }: OfferFormProps) {
  const { offers, images } = useAdminServices();
  const [values, setValues] = useState<OfferFormValues>(() => toOfferFormValues(kind, initial));
  const [errors, setErrors] = useState<OfferFormErrors>({});
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const imageSrc = preview ?? (initial ? assetUrl(initial.image) : null);

  const field =
    (name: keyof OfferFormValues) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value }));

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    const problem = checkImageFile(chosen);
    if (problem) {
      setNotice({ kind: "error", text: problem });
      return;
    }
    setNotice(null);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateOfferForm(values, Boolean(file || initial));
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }

    setIsSaving(true);
    setNotice(null);
    let uploadedPath: string | null = null;
    try {
      let image = initial?.image ?? "";
      if (file) {
        const stored = await images.upload(
          await shrinkImage(file, PHOTO_MAX_SIDE),
          "offer-photos",
          values.title,
        );
        uploadedPath = stored.path;
        image = stored.url;
      }
      const offer = fromOfferFormValues(initial?.id ?? crypto.randomUUID(), values, image);
      await offers.save(offer, sortOrder);
      /*
        Removes the previous photo if it was uploaded through the dashboard. The site's own photos
        are kept.
      */
      if (file && initial) await images.remove([initial.image]).catch(() => undefined);
      onSaved(offer.title);
    } catch (error) {
      if (uploadedPath) await images.remove([uploadedPath]).catch(() => undefined);
      setNotice({ kind: "error", text: toError(error).message });
      setIsSaving(false);
    }
  };

  const textInput = (
    name: keyof OfferFormValues,
    label: string,
    options: {
      hint?: string;
      placeholder?: string;
      isRequired?: boolean;
      isFullWidth?: boolean;
    } = {},
  ) => (
    <FormField
      label={label}
      error={errors[name]}
      hint={options.hint}
      isRequired={options.isRequired}
      isFullWidth={options.isFullWidth}
    >
      {({ id, errorId, invalidClass }) => (
        <input
          id={id}
          value={values[name]}
          onChange={field(name)}
          placeholder={options.placeholder}
          aria-describedby={errorId}
          aria-invalid={Boolean(errors[name])}
          className={`${FIELD_INPUT} ${invalidClass}`}
        />
      )}
    </FormField>
  );

  const linesInput = (name: "routes" | "features", label: string, placeholder: string) => (
    <FormField label={label} hint="One per line. Start with an emoji if you like." isFullWidth>
      {({ id, invalidClass }) => (
        <textarea
          id={id}
          value={values[name]}
          onChange={field(name)}
          placeholder={placeholder}
          className={`${FIELD_INPUT} ${FIELD_TEXTAREA} ${invalidClass}`}
        />
      )}
    </FormField>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <div>
          <p className={FIELD_LABEL}>
            Photo <span className="text-danger">*</span>
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            onChange={chooseFile}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-gold/40 bg-ink/60 text-sm text-parchment hover:border-gold focus-visible:outline-2 focus-visible:outline-gold"
          >
            {imageSrc ? (
              <img src={imageSrc} alt="" className="size-full object-cover" />
            ) : (
              <span>
                <span className="block text-3xl text-gold">＋</span>Choose a photo
              </span>
            )}
          </button>
          {imageSrc && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`${SMALL_BUTTON} mt-2`}
            >
              Change photo
            </button>
          )}
          {errors.image && (
            <p role="alert" className="mt-2 text-xs text-danger">
              {errors.image}
            </p>
          )}
        </div>

        <div className="grid content-start gap-4 sm:grid-cols-2">
          {textInput("title", "Title", { isRequired: true, isFullWidth: true })}
          {textInput("price", kind === "van" ? "Price (₱)" : "Price (₱), optional", {
            hint: kind === "van" ? "Whole pesos, e.g. 300" : "Leave empty to show no price",
            isRequired: kind === "van",
          })}
          {textInput("priceUnit", "Price is…", {
            placeholder: kind === "van" ? "per person / one way" : "per person",
          })}
          {kind === "van" &&
            textInput("badge", "Badge", { hint: "Optional, e.g. Private Service" })}
          {kind === "extra" && textInput("icon", "Icon", { hint: "One emoji, e.g. 🏨" })}
          {kind === "ferry" && (
            <>
              {textInput("from", "From", { placeholder: "Coron, Palawan" })}
              {textInput("to", "To", { placeholder: "El Nido, Palawan" })}
            </>
          )}
          {textInput("imageAlt", "Photo description", {
            hint: "For blind visitors and Google, e.g. “Van at the airport”",
            isFullWidth: true,
          })}
        </div>
      </div>

      {kind === "extra" && (
        <FormField label="Description" error={errors.description} isFullWidth>
          {({ id, errorId, invalidClass }) => (
            <textarea
              id={id}
              value={values.description}
              onChange={field("description")}
              aria-describedby={errorId}
              className={`${FIELD_INPUT} ${FIELD_TEXTAREA} ${invalidClass}`}
            />
          )}
        </FormField>
      )}
      {kind === "van" &&
        linesInput("routes", "Routes", "✈ Airport → Coron Town\n🏙 Coron Town → Airport")}
      {kind !== "extra" &&
        linesInput("features", "Features", "❄ Air-conditioned\n🧑‍✈️ Professional Driver")}

      <AdminNotice notice={notice} />

      <div className="flex flex-wrap justify-end gap-3 border-t border-gold/15 pt-5">
        <AppButton variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </AppButton>
        <AppButton type="submit" loading={isSaving}>
          {initial ? "Save changes" : "Add offer"}
        </AppButton>
      </div>
    </form>
  );
}
