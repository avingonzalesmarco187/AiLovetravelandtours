import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  ReviewScreenshot,
  ReviewScreenshotDraft,
} from "@shared/domain/entities/ReviewScreenshot";
import { cx } from "@shared/lib/classnames";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { useEditableList } from "@admin/hooks/useEditableList";
import { EMPTY_SCREENSHOT_DRAFT } from "@admin/lib/screenshotDraft";
import { ACCEPTED_IMAGE_TYPES, checkImageFile, shrinkImage } from "@admin/lib/shrinkImage";
import { AdminNotice, type Notice } from "./AdminNotice";
import { CcIcon } from "./command-center/CcIcon";
import { CC_GHOST, CC_PRIMARY } from "./command-center/ccStyles";
import {
  matchesQuery,
  useCommandCenter,
  useReportCount,
} from "./command-center/CommandCenterContext";
import { MobileSearch } from "./command-center/MobileSearch";
import { PageHeader } from "./command-center/PageHeader";
import { ScreenshotDetailsFields } from "./ScreenshotDetailsFields";

/* Large enough for the review text to stay readable. */
const SCREENSHOT_MAX_SIDE = 1800;

function toDraft(screenshot: ReviewScreenshot): ReviewScreenshotDraft {
  return {
    authorName: screenshot.authorName,
    rating: screenshot.rating,
    ...(screenshot.reviewedOn ? { reviewedOn: screenshot.reviewedOn } : {}),
    altText: screenshot.altText,
  };
}

/* Drop or choose a screenshot, enter the reviewer details, then upload. */
function AddScreenshotCard({ onAdded }: { onAdded: (name: string) => void }) {
  const { images, reviewScreenshots } = useAdminServices();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReviewScreenshotDraft>(EMPTY_SCREENSHOT_DRAFT);
  const [nameError, setNameError] = useState<string | undefined>();
  const [notice, setNotice] = useState<Notice>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const takeFile = (chosen: File | undefined) => {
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

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    takeFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    takeFile(event.dataTransfer.files[0]);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setDraft(EMPTY_SCREENSHOT_DRAFT);
    setNameError(undefined);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      fileInputRef.current?.click();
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
      reset();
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
      className="mb-7 rounded-2xl border border-gold/25 bg-[#110f0c] p-4 lg:px-7 lg:py-5"
    >
      <h2 className="mb-3 font-serif text-lg text-cream lg:text-2xl">Add a review screenshot</h2>
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        onChange={chooseFile}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center lg:gap-8">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={onDrop}
          className={cx(
            "flex min-h-[5.5rem] items-center justify-center gap-6 rounded border-2 border-dashed px-6 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-gold lg:justify-start",
            isDragOver ? "border-gold bg-gold/10" : "border-gold/60 bg-[#1a1712]",
          )}
        >
          {preview ? (
            <img
              src={preview}
              alt="Chosen screenshot"
              className="h-16 w-12 flex-none rounded object-cover object-top"
            />
          ) : (
            <CcIcon name="upload" className="hidden size-9 text-gold lg:block" />
          )}
          <span className="text-center lg:text-left">
            <span className="block text-sm font-semibold text-cream lg:text-lg">
              {file ? (
                file.name
              ) : (
                <>
                  <span className="hidden lg:inline">Drop a screenshot here</span>
                  <span className="lg:hidden">Drop or choose an image</span>
                </>
              )}
            </span>
            <span className="mt-1 block text-xs text-muted lg:text-sm">
              {file ? (
                "Click to choose a different one"
              ) : (
                <>
                  <span className="hidden lg:inline">
                    or click to choose a file from your computer
                  </span>
                  <span className="lg:hidden">JPG, PNG or WebP</span>
                </>
              )}
            </span>
          </span>
        </button>
        <div className="text-center">
          <button type="submit" disabled={isUploading} className={`${CC_PRIMARY} w-full`}>
            {isUploading ? "Uploading…" : "Upload screenshot"}
          </button>
          <p className="mt-2 hidden text-[0.7rem] text-muted lg:block">JPG, PNG or WebP</p>
        </div>
      </div>

      {file && (
        <div className="mt-5 space-y-4 border-t border-gold/15 pt-5">
          <p className="text-xs text-muted">
            Only screenshots of real reviews from your Google listing. Enter the details as they
            show on Google.
          </p>
          <ScreenshotDetailsFields value={draft} onChange={setDraft} nameError={nameError} />
          <button type="button" onClick={reset} disabled={isUploading} className={CC_GHOST}>
            Remove this screenshot
          </button>
        </div>
      )}
      <div className="mt-3">
        <AdminNotice notice={notice} />
      </div>
    </form>
  );
}

/* Review screenshots page: shown in the review ring on the home page. */
export function ReviewScreenshotsPanel() {
  const { reviewScreenshots, images } = useAdminServices();
  const { query } = useCommandCenter();
  const { state, reload } = useEditableList(reviewScreenshots);
  const [notice, setNotice] = useState<Notice>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ReviewScreenshot | null>(null);
  const [editDraft, setEditDraft] = useState<ReviewScreenshotDraft>(EMPTY_SCREENSHOT_DRAFT);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const screenshots = state.status === "success" ? state.data : [];
  useReportCount("review-screenshots", state.status === "success" ? screenshots.length : null);
  const visible = screenshots.filter((screenshot) =>
    matchesQuery(query, screenshot.authorName, screenshot.altText, screenshot.reviewedOn),
  );

  const remove = async (screenshot: ReviewScreenshot) => {
    if (!window.confirm(`Delete ${screenshot.authorName}'s screenshot from the website?`)) return;
    setDeletingId(screenshot.id);
    setNotice(null);
    try {
      await reviewScreenshots.remove(screenshot.id);
      await images.remove([screenshot.imagePath]).catch(() => undefined);
      setNotice({ kind: "success", text: `Deleted ${screenshot.authorName}'s screenshot.` });
      if (editing?.id === screenshot.id) setEditing(null);
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
    } finally {
      setDeletingId(null);
      reload();
    }
  };

  const openEdit = (screenshot: ReviewScreenshot) => {
    setEditing(screenshot);
    setEditDraft(toDraft(screenshot));
    setEditError(null);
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
        if (screenshots.length === 0) {
          return (
            <EmptyState
              title="No screenshots yet"
              message="Add your first one above. The ring keeps showing the written Google reviews as well."
            />
          );
        }
        return (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-gold-soft">Newest first</p>
              <p className="hidden text-xs text-muted sm:block">
                {screenshots.length} {screenshots.length === 1 ? "screenshot" : "screenshots"}
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] lg:gap-16">
              {visible.map((screenshot) => (
                <li
                  key={screenshot.id}
                  className="sm:rounded-2xl sm:border sm:border-gold/30 sm:bg-[#110f0c] sm:p-3"
                >
                  <a href={screenshot.imageUrl} target="_blank" rel="noopener noreferrer">
                    <img
                      src={screenshot.imageUrl}
                      alt={screenshot.altText || `Review by ${screenshot.authorName}`}
                      loading="lazy"
                      className="aspect-[3/4] w-full bg-white object-cover object-top"
                    />
                  </a>
                  <p className="sr-only">
                    {screenshot.authorName}, {screenshot.rating} stars
                  </p>
                  <div className="mt-2 flex gap-2 sm:mt-3">
                    <button
                      type="button"
                      onClick={() => openEdit(screenshot)}
                      aria-label={`Edit ${screenshot.authorName}'s details`}
                      className="min-h-9 flex-1 rounded-full border border-gold/50 bg-[#2a2516] text-xs font-semibold text-gold-soft transition-colors hover:bg-gold/15 sm:bg-[#1f1b12]"
                    >
                      <span className="sm:hidden">Edit</span>
                      <span className="hidden sm:inline">Edit details</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => void remove(screenshot)}
                      aria-label={`Delete ${screenshot.authorName}'s screenshot`}
                      className="hidden min-h-9 rounded-full border border-white/20 px-4 text-xs text-muted transition-colors hover:border-danger hover:text-danger sm:block"
                    >
                      {deletingId === screenshot.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {visible.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">No screenshots match.</p>
            )}
          </>
        );
    }
  };

  return (
    <>
      <div className="sm:hidden">
        <h1 className="font-serif text-2xl text-cream">
          Review <em className="text-gold-soft">screenshots</em>
        </h1>
        <div className="mb-4" />
      </div>
      <div className="hidden sm:block">
        <PageHeader
          title="Review"
          highlight="screenshots"
          description="The customer reviews your guests see on the AiLove website, newest first."
        />
      </div>

      <AddScreenshotCard
        onAdded={(name) => {
          setNotice({ kind: "success", text: `Added ${name}'s screenshot. It's on the website.` });
          reload();
        }}
      />

      <div className="mb-4">
        <AdminNotice notice={notice} />
      </div>
      <MobileSearch placeholder="Search screenshots…" />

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
          <div className="flex flex-wrap justify-end gap-3 border-t border-gold/15 pt-5">
            {editing && (
              <button
                type="button"
                disabled={deletingId !== null || isSavingEdit}
                onClick={() => void remove(editing)}
                className="mr-auto min-h-10 rounded-full border border-danger/60 px-5 text-sm font-semibold text-[#f08a8a] hover:bg-danger/10"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditing(null)}
              disabled={isSavingEdit}
              className={CC_GHOST}
            >
              Cancel
            </button>
            <button type="submit" disabled={isSavingEdit} className={CC_PRIMARY}>
              {isSavingEdit ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
