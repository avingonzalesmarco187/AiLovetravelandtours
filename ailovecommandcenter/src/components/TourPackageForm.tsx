import {
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { TourPackage, TourPhoto } from "@shared/domain/entities/TourPackage";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { moveItem } from "@admin/lib/packageCategory";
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
import { CcField, CcSection } from "./command-center/CcField";
import { CcIcon } from "./command-center/CcIcon";
import { CC_DANGER, CC_GHOST, CC_INPUT, CC_PRIMARY } from "./command-center/ccStyles";
import { EditorPanel } from "./command-center/EditorPanel";

/* Maximum length of the long side of tour photos, in pixels. */
const PHOTO_MAX_SIDE = 1600;

const SMALL_LINK =
  "rounded text-xs font-semibold text-gold hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold";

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
  /* Deletes the package being edited. Not offered for a new package. */
  onDelete?: () => void;
}

function captionFromFile(file: File): string {
  return file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

/* The last word of a name, shown in italic gold in the editor title. */
function lastWord(name: string): string {
  return name.trim().split(/\s+/).pop() ?? "";
}

/* Side panel for adding or editing a joiner tour package, including its stops and photos. */
export function TourPackageForm({
  initial,
  sortOrder,
  takenIds,
  onSaved,
  onCancel,
  onDelete,
}: TourPackageFormProps) {
  const { tourPackages, images } = useAdminServices();
  const formId = useId();
  const [values, setValues] = useState<TourPackageFormValues>(() => toFormValues(initial));
  const [errors, setErrors] = useState<TourPackageFormErrors>({});
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    (initial?.photos ?? []).map((photo, index) => ({ key: `saved-${index}`, ...photo })),
  );
  const [newStop, setNewStop] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stops = splitStops(values.stops);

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

  const setStops = (next: readonly string[]) =>
    setValues((current) => ({ ...current, stops: next.join("\n") }));

  const commitNewStop = () => {
    const stop = newStop?.trim();
    if (stop) setStops([...stops, stop]);
    setNewStop(null);
  };

  const onNewStopKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitNewStop();
    } else if (event.key === "Escape") {
      event.stopPropagation();
      setNewStop(null);
    }
  };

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
        caption: captionFromFile(file),
        file,
      })),
    ]);
  };

  const removePhoto = (key: string) =>
    setPhotos((current) => {
      const photo = current.find((item) => item.key === key);
      if (photo?.file) URL.revokeObjectURL(photo.src);
      return current.filter((item) => item.key !== key);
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

  const title = values.name.trim() || initial?.name || "New package";
  const number = String(sortOrder + 1).padStart(2, "0");

  return (
    <EditorPanel
      eyebrow={initial ? "Editing" : "New package"}
      phoneEyebrow={initial ? `Editing package ${number}` : "New package"}
      title={title}
      highlight={lastWord(title)}
      onClose={onCancel}
      onDelete={onDelete}
      footer={
        <>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={isSaving}
              className={`${CC_DANGER} hidden lg:inline-flex`}
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className={`${CC_GHOST} flex-1 lg:ml-auto lg:flex-none`}
          >
            Cancel
          </button>
          <button
            type="submit"
            form={formId}
            disabled={isSaving}
            className={`${CC_PRIMARY} flex-[1.4] lg:flex-none`}
          >
            {isSaving ? "Saving…" : initial ? "Save changes" : "Add package"}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        <CcSection title="Basics">
          <CcField label="Package name" error={errors.name}>
            {({ id, inputClass, describedBy }) => (
              <input
                id={id}
                value={values.name}
                onChange={setField("name")}
                aria-describedby={describedBy}
                aria-invalid={Boolean(errors.name)}
                placeholder="Coron Island Tour A"
                className={inputClass}
              />
            )}
          </CcField>
          <div className="grid grid-cols-2 gap-3">
            <CcField label="Price per person" error={errors.price}>
              {({ id, inputClass, describedBy }) => (
                <div className="relative">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-cream"
                  >
                    ₱
                  </span>
                  <input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={50}
                    value={values.price}
                    onChange={setField("price")}
                    aria-describedby={describedBy}
                    aria-invalid={Boolean(errors.price)}
                    className={`${inputClass} pl-8`}
                  />
                </div>
              )}
            </CcField>
            <CcField label="Badge (optional)" error={errors.badge}>
              {({ id, inputClass, describedBy }) => (
                <input
                  id={id}
                  value={values.badge}
                  onChange={setField("badge")}
                  aria-describedby={describedBy}
                  placeholder="Best Seller"
                  className={inputClass}
                />
              )}
            </CcField>
          </div>
        </CcSection>

        <CcSection title="Schedule">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <CcField label="Duration">
              {({ id, inputClass }) => (
                <input
                  id={id}
                  value={values.duration}
                  onChange={setField("duration")}
                  className={inputClass}
                />
              )}
            </CcField>
            <CcField label="Pick-up time">
              {({ id, inputClass }) => (
                <input
                  id={id}
                  value={values.pickupWindow}
                  onChange={setField("pickupWindow")}
                  className={inputClass}
                />
              )}
            </CcField>
          </div>
          <CcField label="Description" error={errors.description}>
            {({ id, inputClass, describedBy }) => (
              <textarea
                id={id}
                value={values.description}
                onChange={setField("description")}
                aria-describedby={describedBy}
                rows={3}
                className={`${inputClass} resize-y py-2.5 leading-relaxed`}
              />
            )}
          </CcField>
        </CcSection>

        <CcSection title="Stops in visiting order">
          <ul className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
            {stops.map((stop, index) => (
              <li
                key={`${stop}-${index}`}
                className={cx(
                  "group flex min-h-9 items-center gap-1.5 rounded-full bg-[#1d1a14] py-1 pr-1.5 pl-3 text-xs text-parchment",
                  stop.length > 22 && "col-span-2",
                )}
              >
                <span className="font-semibold text-gold">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate">{stop}</span>
                <button
                  type="button"
                  aria-label={`Move ${stop} earlier`}
                  disabled={index === 0}
                  onClick={() => setStops(moveItem(stops, index, index - 1))}
                  className="grid size-6 place-items-center rounded-full text-muted hover:text-gold disabled:hidden"
                >
                  <CcIcon name="up" className="size-3 -rotate-90" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${stop}`}
                  onClick={() => setStops(stops.filter((_, stopIndex) => stopIndex !== index))}
                  className="grid size-6 place-items-center rounded-full text-muted hover:text-danger"
                >
                  <CcIcon name="close" className="size-3" />
                </button>
              </li>
            ))}
            <li className={cx(newStop !== null && "col-span-2 w-full")}>
              {newStop === null ? (
                <button
                  type="button"
                  onClick={() => setNewStop("")}
                  className="min-h-9 w-full rounded-full border border-gold/30 bg-[#14120e] px-4 text-xs font-semibold text-gold hover:border-gold"
                >
                  + Add stop
                </button>
              ) : (
                <input
                  autoFocus
                  aria-label="New stop"
                  value={newStop}
                  onChange={(event) => setNewStop(event.target.value)}
                  onKeyDown={onNewStopKey}
                  onBlur={commitNewStop}
                  placeholder="Type a stop and press Enter"
                  className={`${CC_INPUT} min-h-9 rounded-full py-1 text-xs`}
                />
              )}
            </li>
          </ul>
          {errors.stops && (
            <p role="alert" className="text-xs text-danger">
              {errors.stops}
            </p>
          )}
        </CcSection>

        <CcSection
          title="Photos · slideshow order"
          action={
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`${SMALL_LINK} hidden lg:inline`}
            >
              + Add photos
            </button>
          }
        >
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
          <ul className="grid grid-cols-4 gap-2 lg:grid-cols-3">
            {photos.map((photo, index) => (
              <li key={photo.key} className="group relative">
                <img
                  src={assetUrl(photo.src)}
                  alt={photo.caption}
                  title={photo.caption}
                  className="aspect-square w-full rounded-lg object-cover lg:aspect-[4/3]"
                />
                <span className="absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-full bg-gold text-[0.65rem] font-bold text-ink">
                  {index + 1}
                </span>
                {photo.file && (
                  <span className="absolute top-1.5 right-1.5 rounded-full bg-turquoise/90 px-1.5 text-[0.55rem] font-bold text-ink uppercase">
                    New
                  </span>
                )}
                <div className="absolute inset-x-1 bottom-1 flex justify-center gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                  <button
                    type="button"
                    aria-label={`Move photo ${index + 1} earlier`}
                    disabled={index === 0}
                    onClick={() => setPhotos((now) => moveItem(now, index, index - 1))}
                    className="grid size-6 place-items-center rounded-full bg-ink/85 text-gold disabled:opacity-30"
                  >
                    <CcIcon name="up" className="size-3 -rotate-90" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move photo ${index + 1} later`}
                    disabled={index === photos.length - 1}
                    onClick={() => setPhotos((now) => moveItem(now, index, index + 1))}
                    className="grid size-6 place-items-center rounded-full bg-ink/85 text-gold disabled:opacity-30"
                  >
                    <CcIcon name="up" className="size-3 rotate-90" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => removePhoto(photo.key)}
                    className="grid size-6 place-items-center rounded-full bg-ink/85 text-danger"
                  >
                    <CcIcon name="close" className="size-3" />
                  </button>
                </div>
              </li>
            ))}
            <li className="lg:hidden">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="grid aspect-square w-full place-items-center rounded-lg bg-[#1d1a14] text-center text-[0.65rem] font-semibold text-gold"
              >
                + Add photos
              </button>
            </li>
          </ul>
          {photos.length === 0 && (
            <p className="text-xs text-muted">No photos yet. The card shows the package name.</p>
          )}
          <p className="text-xs text-muted">
            JPG, PNG or WebP. Big photos are resized automatically.
          </p>
        </CcSection>

        <AdminNotice notice={notice} />
      </form>
    </EditorPanel>
  );
}
