import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { TourPackage, TourPhoto } from "@shared/domain/entities/TourPackage";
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
import { ACCEPTED_IMAGE_TYPES, checkImageFile, shrinkImage } from "@admin/lib/shrinkImage";
import {
  splitStops,
  type TourPackageFormErrors,
  type TourPackageFormValues,
  toFormValues,
  uniquePackageId,
  validateTourPackageForm,
} from "@admin/lib/tourPackageForm";
import { AdminNotice, type Notice } from "./AdminNotice";
import { ICON_BUTTON, SMALL_BUTTON } from "./adminStyles";

/* Maximum length of the long side of tour photos, in pixels. */
const PHOTO_MAX_SIDE = 1600;

interface PhotoItem {
  key: string;
  /* Saved photo path or URL, or a temporary preview for photos not uploaded yet. */
  src: string;
  caption: string;
  /* Set only for photos selected in this form. They are uploaded when the form is saved. */
  file?: File;
}

export interface TourPackageFormProps {
  /* Pass an existing package to edit it, or leave empty to create a new one. */
  initial?: TourPackage;
  sortOrder: number;
  /* Ids already in use, so a new package gets a unique one. */
  takenIds: readonly string[];
  onSaved: (name: string) => void;
  onCancel: () => void;
}

function _captionFromFile(file: File): string {
  return file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

/* Form for adding or editing a joiner tour package, including its photos. */
export function TourPackageForm({
  initial,
  sortOrder,
  takenIds,
  onSaved,
  onCancel,
}: TourPackageFormProps) {
  const { tourPackages, images } = useAdminServices();
  const [values, setValues] = useState<TourPackageFormValues>(() => toFormValues(initial));
  const [errors, setErrors] = useState<TourPackageFormErrors>({});
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    (initial?.photos ?? []).map((photo, index) => ({ key: `saved-${index}`, ...photo })),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Releases the preview URLs when the form closes. */
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(
    () => () => photosRef.current.forEach((photo) => photo.file && URL.revokeObjectURL(photo.src)),
    [],
  );

  const setField =
    (field: keyof TourPackageFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const problems = files.map(checkImageFile).filter((problem) => problem !== null);
    setNotice(problems.length > 0 ? { kind: "error", text: problems.join(" ") } : null);
    const accepted = files.filter((file) => checkImageFile(file) === null);
    setPhotos((current) => [
      ...current,
      ...accepted.map((file) => ({
        key: `new-${crypto.randomUUID()}`,
        src: URL.createObjectURL(file),
        caption: _captionFromFile(file),
        file,
      })),
    ]);
  };

  const updatePhoto = (key: string, change: Partial<PhotoItem>) =>
    setPhotos((current) =>
      current.map((photo) => (photo.key === key ? { ...photo, ...change } : photo)),
    );

  const removePhoto = (key: string) =>
    setPhotos((current) => {
      const photo = current.find((item) => item.key === key);
      if (photo?.file) URL.revokeObjectURL(photo.src);
      return current.filter((item) => item.key !== key);
    });

  const movePhoto = (index: number, step: -1 | 1) =>
    setPhotos((current) => {
      const next = [...current];
      const [moved] = next.splice(index, 1);
      if (moved) next.splice(index + step, 0, moved);
      return next;
    });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateTourPackageForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }

    setIsSaving(true);
    setNotice(null);
    const uploaded: string[] = [];
    try {
      const name = values.name.trim();
      const savedPhotos: TourPhoto[] = [];
      for (const photo of photos) {
        if (photo.file) {
          const image = await images.upload(
            await shrinkImage(photo.file, PHOTO_MAX_SIDE),
            "tour-photos",
            `${name} ${photo.caption}`,
          );
          uploaded.push(image.path);
          savedPhotos.push({ src: image.url, caption: photo.caption.trim() || name });
        } else {
          savedPhotos.push({ src: photo.src, caption: photo.caption.trim() || name });
        }
      }

      const badge = values.badge.trim();
      await tourPackages.save(
        {
          id: initial?.id ?? uniquePackageId(name, takenIds),
          name,
          pricePerPax: Number(values.price),
          pickupWindow: values.pickupWindow.trim(),
          duration: values.duration.trim(),
          ...(badge ? { badge } : {}),
          description: values.description.trim(),
          stops: splitStops(values.stops),
          photos: savedPhotos,
        },
        sortOrder,
      );

      /* Deletes photos the owner removed from the package. Only uploaded photos are deleted. */
      const kept = new Set(savedPhotos.map((photo) => photo.src));
      const removed = (initial?.photos ?? []).filter((photo) => !kept.has(photo.src));
      await images.remove(removed.map((photo) => photo.src)).catch(() => undefined);
      onSaved(name);
    } catch (error) {
      /* Saving failed, so the photos uploaded in this attempt are removed. */
      await images.remove(uploaded).catch(() => undefined);
      setNotice({ kind: "error", text: toError(error).message });
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Package name" error={errors.name} isRequired isFullWidth>
          {({ id, errorId, invalidClass }) => (
            <input
              id={id}
              value={values.name}
              onChange={setField("name")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.name)}
              placeholder="Coron Island Tour A"
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField
          label="Price per person (₱)"
          error={errors.price}
          hint="Whole pesos, e.g. 1500"
          isRequired
        >
          {({ id, errorId, invalidClass }) => (
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={0}
              step={50}
              value={values.price}
              onChange={setField("price")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.price)}
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Badge" error={errors.badge} hint="Optional, e.g. Most Popular">
          {({ id, errorId, invalidClass }) => (
            <input
              id={id}
              value={values.badge}
              onChange={setField("badge")}
              aria-describedby={errorId}
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Duration">
          {({ id, invalidClass }) => (
            <input
              id={id}
              value={values.duration}
              onChange={setField("duration")}
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Pick-up time">
          {({ id, invalidClass }) => (
            <input
              id={id}
              value={values.pickupWindow}
              onChange={setField("pickupWindow")}
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Description" error={errors.description} isFullWidth>
          {({ id, errorId, invalidClass }) => (
            <textarea
              id={id}
              value={values.description}
              onChange={setField("description")}
              aria-describedby={errorId}
              className={`${FIELD_INPUT} ${FIELD_TEXTAREA} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField
          label="Stops"
          error={errors.stops}
          hint="One per line, in visiting order"
          isRequired
          isFullWidth
        >
          {({ id, errorId, invalidClass }) => (
            <textarea
              id={id}
              value={values.stops}
              onChange={setField("stops")}
              aria-describedby={errorId}
              aria-invalid={Boolean(errors.stops)}
              placeholder={"Kayangan Lake\nCYC Beach\nTwin Lagoon"}
              className={`${FIELD_INPUT} ${FIELD_TEXTAREA} min-h-32 ${invalidClass}`}
            />
          )}
        </FormField>
      </div>

      <fieldset className="space-y-3">
        <legend className={FIELD_LABEL}>Photos (slideshow order)</legend>
        {photos.length === 0 && (
          <p className="text-sm text-muted">No photos yet. The card shows the package name.</p>
        )}
        <ul className="space-y-2">
          {photos.map((photo, index) => (
            <li
              key={photo.key}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/3 p-2"
            >
              <img
                src={assetUrl(photo.src)}
                alt=""
                className="h-14 w-20 shrink-0 rounded-lg object-cover"
              />
              <input
                aria-label={`Caption for photo ${index + 1}`}
                value={photo.caption}
                onChange={(event) => updatePhoto(photo.key, { caption: event.target.value })}
                placeholder="Caption, e.g. Kayangan Lake"
                className={`${FIELD_INPUT} border-gold/28 py-1`}
              />
              {photo.file && (
                <span className="shrink-0 rounded-full bg-turquoise/15 px-2 py-0.5 text-[0.65rem] font-semibold text-aqua uppercase">
                  New
                </span>
              )}
              <button
                type="button"
                aria-label="Move photo up"
                disabled={index === 0}
                onClick={() => movePhoto(index, -1)}
                className={ICON_BUTTON}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Move photo down"
                disabled={index === photos.length - 1}
                onClick={() => movePhoto(index, 1)}
                className={ICON_BUTTON}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => removePhoto(photo.key)}
                className={ICON_BUTTON}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          onChange={addFiles}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={SMALL_BUTTON}
        >
          + Add photos
        </button>
        <p className="text-xs text-muted">
          JPG, PNG or WebP. Big photos are resized automatically before upload.
        </p>
      </fieldset>

      <AdminNotice notice={notice} />

      <div className="flex flex-wrap justify-end gap-3 border-t border-gold/15 pt-5">
        <AppButton variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </AppButton>
        <AppButton type="submit" loading={isSaving}>
          {initial ? "Save changes" : "Add package"}
        </AppButton>
      </div>
    </form>
  );
}
