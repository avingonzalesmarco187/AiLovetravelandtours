/*
  Import file: guest IDs, payment receipts and other documents attached to a booking. This module
  holds the types and the checks that don't need a browser, so they can be unit tested.
*/

export type DocumentKind = "guest_id" | "payment_receipt" | "incidental_receipt" | "other";

export const DOCUMENT_KINDS: readonly { value: DocumentKind; label: string }[] = [
  { value: "guest_id", label: "Guest ID" },
  { value: "payment_receipt", label: "Payment receipt" },
  { value: "incidental_receipt", label: "Incidental receipt" },
  { value: "other", label: "Other document" },
];

export const DOCUMENT_LABELS: Record<DocumentKind, string> = {
  guest_id: "Guest ID",
  payment_receipt: "Payment receipt",
  incidental_receipt: "Incidental receipt",
  other: "Other document",
};

export const DOCUMENT_BUCKET = "booking-documents";

/* The database and the storage bucket both accept files up to 10 MB. */
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const DOCUMENT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export interface BookingDocument {
  id: string;
  bookingId: string;
  kind: DocumentKind;
  guestName: string;
  notes: string;
  filePath: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  removedAt: string | null;
  removedBy: string;
  removeReason: string;
}

/* Title shown for a document. Uses the name staff typed, or the fixed type for older uploads. */
export function documentTitle(document: Pick<BookingDocument, "kind" | "notes">): string {
  if (document.kind === "other" && document.notes) return document.notes;
  return DOCUMENT_LABELS[document.kind];
}

const KINDS = new Set<string>(DOCUMENT_KINDS.map((kind) => kind.value));

function _text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/* Parses booking_documents rows. Unexpected values fall back to defaults. */
export function parseDocuments(value: unknown): BookingDocument[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((row): row is Record<string, unknown> => !!row && typeof row === "object")
    .map((row) => ({
      id: _text(row.id),
      bookingId: _text(row.booking_id),
      kind: KINDS.has(_text(row.kind)) ? (row.kind as DocumentKind) : "other",
      guestName: _text(row.guest_name),
      notes: _text(row.notes),
      filePath: _text(row.file_path),
      mimeType: _text(row.mime_type),
      sizeBytes: typeof row.size_bytes === "number" ? row.size_bytes : Number(row.size_bytes) || 0,
      uploadedBy: _text(row.uploaded_by_email),
      uploadedAt: _text(row.uploaded_at),
      removedAt: typeof row.removed_at === "string" ? row.removed_at : null,
      removedBy: _text(row.removed_by_email),
      removeReason: _text(row.remove_reason),
    }));
}

/* Returns null if the file can be attached, otherwise the reason it can't. */
export function checkDocumentFile(file: { type: string; size: number }): string | null {
  if (!(file.type in DOCUMENT_TYPES)) {
    return "Only photos (JPG, PNG, WebP) and PDF files can be attached.";
  }
  if (file.size <= 0) return "The file is empty.";
  if (file.size > MAX_DOCUMENT_BYTES) return "The file is larger than 10 MB.";
  return null;
}

/* Storage path for a file, in the form <booking id>/<random>.jpg. */
export function documentPath(bookingId: string, mimeType: string, random: string): string {
  return `${bookingId}/${random}.${DOCUMENT_TYPES[mimeType] ?? "jpg"}`;
}

/* Formats a file size, for example 1.2 MB or 340 KB. */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/*
  Target size for a photo, with the long side at most maxSide pixels and the aspect ratio kept.
  Smaller photos are left as they are.
*/
export function scaledSize(
  width: number,
  height: number,
  maxSide: number,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const ratio = maxSide / longest;
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}
