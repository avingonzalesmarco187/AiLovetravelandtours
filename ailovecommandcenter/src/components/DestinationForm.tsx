import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { Destination } from "@shared/domain/entities/Destination";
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
  type DestinationFormErrors,
  type DestinationFormValues,
  splitHighlights,
  toDestinationFormValues,
  uniqueDestinationId,
  validateDestinationForm,
} from "@admin/lib/destinationForm";
import { ACCEPTED_IMAGE_TYPES, checkImageFile, shrinkImage } from "@admin/lib/shrinkImage";
import { AdminNotice, type Notice } from "./AdminNotice";
import { SMALL_BUTTON } from "./adminStyles";

/*
  Maximum length of the long side of destination photos, in pixels. These photos are displayed
  large.
*/
const PHOTO_MAX_SIDE = 1920;

interface ChosenPhoto {
  file: File;
  /* Temporary preview URL. It is released when replaced or when the form closes. */
  previewUrl: string;
}

export interface DestinationFormProps {
  /* Pass an existing destination to edit it, or leave empty to create a new one. */
  initial?: Destination;
  sortOrder: number;
  /* Ids already in use, so a new destination gets a unique one. */
  takenIds: readonly string[];
  onSaved: (name: string) => void;
  onCancel: () => void;
}

/* Form for adding or editing a destination: photo, name, description and highlights. */
export function DestinationForm({
  initial,
  sortOrder,
  takenIds,
  onSaved,
  onCancel,
}: DestinationFormProps) {
  const { destinations, images } = useAdminServices();
  const [values, setValues] = useState<DestinationFormValues>(() =>
    toDestinationFormValues(initial),
  );
  const [errors, setErrors] = useState<DestinationFormErrors>({});
  const [chosen, setChosen] = useState<ChosenPhoto | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Releases the preview URL when it is replaced or the form closes. */
  useEffect(
    () => () => {
      if (chosen) URL.revokeObjectURL(chosen.previewUrl);
    },
    [chosen],
  );

  const photoSrc = chosen ? chosen.previewUrl : initial ? assetUrl(initial.image) : null;

  const setField =
    (field: keyof DestinationFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));

  const choosePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) {
      setNotice({ kind: "error", text: problem });
      return;
    }
    setNotice(null);
    setErrors((current) => ({ ...current, photo: undefined }));
    setChosen({ file, previewUrl: URL.createObjectURL(file) });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateDestinationForm(values, photoSrc !== null);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }

    setIsSaving(true);
    setNotice(null);
    let uploadedPath: string | null = null;
    try {
      const name = values.name.trim();
      let image = initial?.image ?? "";
      if (chosen) {
        const stored = await images.upload(
          await shrinkImage(chosen.file, PHOTO_MAX_SIDE),
          "destination-photos",
          name,
        );
        uploadedPath = stored.path;
        image = stored.url;
      }

      await destinations.save(
        {
          id: initial?.id ?? uniqueDestinationId(name, takenIds),
          name,
          description: values.description.trim(),
          image,
          highlights: splitHighlights(values.highlights),
        },
        sortOrder,
      );

      /*
        Removes the previous photo from storage after it has been replaced. Only uploaded photos are
        removed, never files from the images/ folder.
      */
      if (initial && chosen) await images.remove([initial.image]).catch(() => undefined);
      onSaved(name);
    } catch (error) {
      /* The upload succeeded but saving failed, so the uploaded file is removed. */
      if (uploadedPath) await images.remove([uploadedPath]).catch(() => undefined);
      setNotice({ kind: "error", text: toError(error).message });
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-3">
        <legend className={FIELD_LABEL}>
          Photo <span className="text-danger">*</span>
        </legend>
        <div
          className={`overflow-hidden rounded-2xl border bg-white/3 ${
            errors.photo ? "border-danger" : "border-white/10"
          }`}
        >
          {photoSrc ? (
            <img src={photoSrc} alt="" className="aspect-video w-full object-cover" />
          ) : (
            <div className="grid aspect-video place-items-center text-sm text-muted">
              No photo yet
            </div>
          )}
        </div>
        {errors.photo && (
          <p role="alert" className="text-sm text-danger">
            {errors.photo}
          </p>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          onChange={choosePhoto}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={SMALL_BUTTON}
          >
            {photoSrc ? "Replace photo" : "+ Choose photo"}
          </button>
          {chosen && (
            <span className="rounded-full bg-turquoise/15 px-2 py-0.5 text-[0.65rem] font-semibold text-aqua uppercase">
              New, uploads when you save
            </span>
          )}
        </div>
        <p className="text-xs text-muted">
          JPG, PNG or WebP, landscape works best. Big photos are resized automatically.
        </p>
      </fieldset>

      <div className="grid gap-4">
        <FormField label="Name" error={errors.name} isRequired>
          {({ id, errorId, invalidClass }) => (
            <input
              id={id}
              value={values.name}
              onChange={setField("name")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.name)}
              placeholder="Kayangan Lake"
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Description" error={errors.description} isRequired>
          {({ id, errorId, invalidClass }) => (
            <textarea
              id={id}
              value={values.description}
              onChange={setField("description")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.description)}
              className={`${FIELD_INPUT} ${FIELD_TEXTAREA} min-h-32 ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField
          label="Highlights"
          error={errors.highlights}
          hint="Optional, one per line (shown as tags), e.g. Clear Waters"
        >
          {({ id, errorId, invalidClass }) => (
            <textarea
              id={id}
              value={values.highlights}
              onChange={setField("highlights")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.highlights)}
              placeholder={"Clear Waters\nIconic Viewpoint\nScenic Swim"}
              className={`${FIELD_INPUT} ${FIELD_TEXTAREA} ${invalidClass}`}
            />
          )}
        </FormField>
      </div>

      <AdminNotice notice={notice} />

      <div className="flex flex-wrap justify-end gap-3 border-t border-gold/15 pt-5">
        <AppButton variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </AppButton>
        <AppButton type="submit" loading={isSaving}>
          {initial ? "Save changes" : "Add destination"}
        </AppButton>
      </div>
    </form>
  );
}
