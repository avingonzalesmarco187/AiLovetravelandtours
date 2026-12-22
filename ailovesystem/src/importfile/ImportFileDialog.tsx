import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import {
  INPUT,
  LABEL,
  NOTICE_ERROR,
  PRIMARY_BUTTON,
  SMALL_BUTTON,
} from "@forecast/components/styles";
import type { Booking } from "@forecast/domain/types";
import { useServices } from "@forecast/services";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { checkDocumentFile, formatFileSize } from "./documents";
import { CameraCapture } from "./CameraCapture";
import { canUseLiveCamera, prefersNativeCamera } from "./camera";
import { prepareFile } from "./prepareFile";

export interface ImportFileDialogProps {
  booking: Booking;
  onClose: () => void;
  onAdded: () => void;
}

/*
  Attaches a document to the guest folio. Import file picks a photo or PDF from the device. Camera
  opens the camera app on phones and a live camera view on computers.
*/
export function ImportFileDialog({ booking, onClose, onAdded }: ImportFileDialogProps) {
  const { documents } = useServices();
  const cameraInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [documentType, setDocumentType] = useState("");
  const [file, setFile] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  /* Releases the preview image when it is replaced or the dialog closes. */
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (picked) void takeFile(picked);
  };

  /* Phones use their own camera app. Computers get a live camera view inside the dialog. */
  const openCamera = () => {
    if (prefersNativeCamera() || !canUseLiveCamera()) {
      cameraInput.current?.click();
      return;
    }
    setError(null);
    setIsCameraOpen(true);
  };

  const takeFile = async (picked: File) => {
    setIsCameraOpen(false);
    setError(null);
    setIsPreparing(true);
    const prepared = await prepareFile(picked);
    setIsPreparing(false);
    const problem = checkDocumentFile(prepared);
    if (problem) {
      setError(problem);
      return;
    }
    setFile(prepared);
    setFileName(picked.name || "Scan");
    setPreview(prepared.type.startsWith("image/") ? URL.createObjectURL(prepared) : null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!documentType.trim()) {
      setError("Type what the document is, for example Passport.");
      return;
    }
    if (!file) {
      setError("Import a file or take a photo first.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await documents.add({
        bookingId: booking.id,
        kind: "other",
        guestName: "",
        notes: documentType.trim(),
        file,
      });
      onAdded();
      onClose();
    } catch (caught) {
      setError(toError(caught).message);
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Import file to guest folio"
      subtitle={`${booking.reference} · ${booking.customerName}`}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className={LABEL}>Document type</span>
          <input
            value={documentType}
            maxLength={80}
            required
            autoFocus
            placeholder="For example: Passport, GCash receipt"
            onChange={(event) => setDocumentType(event.target.value)}
            className={INPUT}
          />
        </label>

        <div>
          <span className={LABEL}>File</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={isPreparing || isSaving}
              onClick={() => fileInput.current?.click()}
            >
              📁 Import file
            </button>
            <button
              type="button"
              className={SMALL_BUTTON}
              disabled={isPreparing || isSaving}
              onClick={openCamera}
            >
              📷 Camera
            </button>
          </div>
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={pick}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="hidden"
            onChange={pick}
          />
          <p className="mt-1.5 text-xs text-muted">JPG, PNG, WebP or PDF · up to 10 MB</p>

          {isCameraOpen && (
            <CameraCapture
              onCapture={(photo) => void takeFile(photo)}
              onCancel={() => setIsCameraOpen(false)}
            />
          )}
          {isPreparing && <p className="mt-3 text-sm text-parchment">Preparing the scan…</p>}
          {file && !isPreparing && (
            <div className="mt-3 rounded-xl border border-gold/15 bg-ink/50 p-2">
              {preview ? (
                <img
                  src={preview}
                  alt="Scan preview"
                  className="mx-auto max-h-64 rounded-lg object-contain"
                />
              ) : (
                <p className="p-3 text-sm text-cream">📄 {fileName}</p>
              )}
              <p className="mt-1 text-center text-xs text-muted">{formatFileSize(file.size)}</p>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className={SMALL_BUTTON} onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button
            type="submit"
            className={PRIMARY_BUTTON}
            disabled={!file || isPreparing || isSaving}
          >
            {isSaving ? "Attaching…" : "Attach to folio"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
