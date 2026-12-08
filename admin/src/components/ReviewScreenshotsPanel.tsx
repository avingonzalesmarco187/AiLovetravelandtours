import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { ReviewScreenshot, ReviewScreenshotDraft } from "@/domain/entities/ReviewScreenshot";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { Modal } from "@/presentation/components/ui/Modal";
import { StarRating } from "@/presentation/components/ui/StarRating";
import { toError } from "@/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { EMPTY_SCREENSHOT_DRAFT } from "@admin/lib/screenshotDraft";
import { ACCEPTED_IMAGE_TYPES, checkImageFile, shrinkImage } from "@admin/lib/shrinkImage";
import { AdminNotice, type Notice } from "./AdminNotice";
import { ADMIN_PANEL, DANGER_BUTTON, SMALL_BUTTON } from "./adminStyles";
import { ScreenshotDetailsFields } from "./ScreenshotDetailsFields";

/** Screenshots stay sharp enough to read, but no bigger than needed. */
const SCREENSHOT_MAX_SIDE = 1800;

function _toDraft(screenshot: ReviewScreenshot): ReviewScreenshotDraft {
  return {
    authorName: screenshot.authorName,
    rating: screenshot.rating,
    ...(screenshot.reviewedOn ? { reviewedOn: screenshot.reviewedOn } : {}),
    altText: screenshot.altText,
  };
}

interface AddScreenshotFormProps {
  onAdded: (name: string) => void;
}

/** Pick a screenshot, fill in who wrote it, upload. */
function AddScreenshotForm({ onAdded }: AddScreenshotFormProps) {
  const { images, reviewScreenshots } = useAdminServices();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReviewScreenshotDraft>(EMPTY_SCREENSHOT_DRAFT);
  const [nameError, setNameError] = useState<string | undefined>();
  const [notice, setNotice] = useState<Notice>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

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
    if (!file) {
      setNotice({ kind: "error", text: "Choose the screenshot first." });
      return;
    }
    if (!draft.authorName.trim()) {
      setNameError("Type the reviewer's name as it shows on Google.");
      return;
    }
    setNameError(undefined);
    setIsUploading(true);
    setNotice(null);
    let uploadedPath: string | null = null;
    try {
      const image = await images.upload(
        await shrinkImage(file, SCREENSHOT_MAX_SIDE, 0.9),
        "review-screenshots",
        draft.authorName,
      );
      uploadedPath = image.path;
      await reviewScreenshots.add(draft, image);
      const name = draft.authorName.trim();
      setFile(null);
      setPreview(null);
      setDraft(EMPTY_SCREENSHOT_DRAFT);
      onAdded(name);
    } catch (error) {
      if (uploadedPath) await images.remove([uploadedPath]).catch(() => undefined);
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-5 rounded-2xl border border-gold/25 bg-gold/4 p-4 sm:p-5 lg:grid-cols-[14rem_1fr]"
    >
      <div>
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
          className="group grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-gold/40 bg-ink/60 text-center transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-gold"
        >
          {preview ? (
            <img
              src={preview}
              alt="Chosen screenshot"
              className="size-full object-cover object-top"
            />
          ) : (
            <span className="px-4 text-sm text-parchment">
              <span className="block text-3xl text-gold">＋</span>
              Choose a screenshot
              <span className="mt-1 block text-xs text-muted">JPG, PNG or WebP</span>
            </span>
          )}
        </button>
        {preview && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 text-xs font-semibold text-gold-light hover:underline"
          >
            Choose a different one
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-white">Add a review screenshot</h3>
          <p className="mt-1 text-xs text-muted">
            Only screenshots of real reviews from your Google listing. They appear on the home page
            review ring straight away.
          </p>
        </div>
        <ScreenshotDetailsFields value={draft} onChange={setDraft} nameError={nameError} />
        <AdminNotice notice={notice} />
        <div className="flex justify-end">
          <AppButton type="submit" loading={isUploading}>
            Upload screenshot
          </AppButton>
        </div>
      </div>
    </form>
  );
}

/** Review screenshots shown on the home page's review ring. */
export function ReviewScreenshotsPanel() {
  const { reviewScreenshots, images } = useAdminServices();
  const { state, reload } = useEditableList(reviewScreenshots);
  const [notice, setNotice] = useState<Notice>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ReviewScreenshot | null>(null);
  const [editDraft, setEditDraft] = useState<ReviewScreenshotDraft>(EMPTY_SCREENSHOT_DRAFT);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const remove = async (screenshot: ReviewScreenshot) => {
    if (!window.confirm(`Delete ${screenshot.authorName}'s screenshot from the website?`)) return;
    setDeletingId(screenshot.id);
    setNotice(null);
    try {
      await reviewScreenshots.remove(screenshot.id);
      await images.remove([screenshot.imagePath]).catch(() => undefined);
      setNotice({ kind: "success", text: `Deleted ${screenshot.authorName}'s screenshot.` });
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setDeletingId(null);
      reload();
    }
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    if (!editDraft.authorName.trim()) {
      setEditError("Type the reviewer's name.");
      return;
    }
    setIsSavingEdit(true);
    setEditError(null);
    try {
      await reviewScreenshots.update(editing.id, editDraft);
      setEditing(null);
      setNotice({ kind: "success", text: `Saved ${editDraft.authorName.trim()}'s details.` });
      reload();
    } catch (error) {
      setEditError(toError(error).message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const renderList = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading screenshots…" placeholders={3} />;
      case "error":
        return (
          <ErrorState
            title="Couldn't load the screenshots"
            message={state.error.message}
            onRetry={reload}
          />
        );
      case "success":
        if (state.data.length === 0) {
          return (
            <EmptyState
              title="No screenshots yet"
              message="Add your first one above. The ring keeps showing the written Google reviews as well."
            />
          );
        }
        return (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {state.data.map((screenshot) => (
              <li
                key={screenshot.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/3"
              >
                <a href={screenshot.imageUrl} target="_blank" rel="noopener noreferrer">
                  <img
                    src={screenshot.imageUrl}
                    alt={screenshot.altText || `Review by ${screenshot.authorName}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full bg-white object-cover object-top"
                  />
                </a>
                <div className="p-4">
                  <p className="truncate font-semibold text-white">{screenshot.authorName}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <StarRating rating={screenshot.rating} size="sm" />
                    {screenshot.reviewedOn && (
                      <span className="text-xs text-muted">{screenshot.reviewedOn}</span>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(screenshot);
                        setEditDraft(_toDraft(screenshot));
                        setEditError(null);
                      }}
                      className={SMALL_BUTTON}
                    >
                      Edit details
                    </button>
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => remove(screenshot)}
                      className={DANGER_BUTTON}
                    >
                      {deletingId === screenshot.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        );
    }
  };

  return (
    <div className={ADMIN_PANEL}>
      <div className="mb-5">
        <h2 className="font-serif text-2xl text-white">Review screenshots</h2>
        <p className="mt-1 text-sm text-muted">
          Screenshots of Google reviews, shown as cards on the home page review ring between the
          written reviews (newest first).
        </p>
      </div>

      <AddScreenshotForm
        onAdded={(name) => {
          setNotice({ kind: "success", text: `Added ${name}'s screenshot. It's on the website.` });
          reload();
        }}
      />

      <div className="my-5">
        <AdminNotice notice={notice} />
      </div>

      {renderList()}

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.authorName}'s screenshot` : "Edit screenshot"}
      >
        <form onSubmit={saveEdit} noValidate className="space-y-5">
          <ScreenshotDetailsFields value={editDraft} onChange={setEditDraft} />
          {editError && (
            <p role="alert" className="text-sm text-danger">
              {editError}
            </p>
          )}
          <div className="flex justify-end gap-3 border-t border-gold/15 pt-5">
            <AppButton variant="outline" onClick={() => setEditing(null)} disabled={isSavingEdit}>
              Cancel
            </AppButton>
            <AppButton type="submit" loading={isSavingEdit}>
              Save
            </AppButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
