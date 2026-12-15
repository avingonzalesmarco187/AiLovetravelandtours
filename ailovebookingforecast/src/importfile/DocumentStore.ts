import type { SupabaseClient } from "@supabase/supabase-js";
import { storeError } from "@forecast/data/BookingStore";
import {
  type BookingDocument,
  DOCUMENT_BUCKET,
  type DocumentKind,
  documentPath,
  parseDocuments,
} from "./documents";

export interface NewDocument {
  bookingId: string;
  kind: DocumentKind;
  guestName: string;
  notes: string;
  file: Blob;
}

const NOT_SET_UP =
  "Import file isn't set up yet. Run ailovebookingforecast/backend/importfile.sql in the Supabase SQL Editor.";

/*
  Converts a database error into a readable message. Points to importfile.sql when the feature is
  not installed yet.
*/
function _documentError(error: { code?: string; message?: string }): Error {
  if (["42P01", "42883", "PGRST202", "PGRST205"].includes(error.code ?? "")) {
    return new Error(NOT_SET_UP);
  }
  return storeError(error);
}

/* How long a document link stays valid. New links are created every time the folio is opened. */
const LINK_SECONDS = 10 * 60;

/*
  Storage for imported files. Files go into the private booking-documents bucket, and the functions
  in backend/importfile.sql link them to the booking and record the history.
*/
export class DocumentStore {
  private readonly supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async list(bookingId: string): Promise<BookingDocument[]> {
    const { data, error } = await this.supabase
      .from("booking_documents")
      .select("*")
      .eq("booking_id", bookingId)
      .order("uploaded_at", { ascending: false });
    if (error) throw _documentError(error);
    return parseDocuments(data);
  }

  /*
    Uploads the file and then links it to the booking. If linking fails, the uploaded file is
    deleted.
  */
  async add(document: NewDocument): Promise<void> {
    const path = documentPath(document.bookingId, document.file.type, crypto.randomUUID());
    const bucket = this.supabase.storage.from(DOCUMENT_BUCKET);
    const { error: uploadError } = await bucket.upload(path, document.file, {
      contentType: document.file.type,
      upsert: false,
    });
    if (uploadError) {
      throw new Error(
        /bucket not found/i.test(uploadError.message)
          ? NOT_SET_UP
          : `Couldn't upload the file: ${uploadError.message}`,
      );
    }

    const { error } = await this.supabase.rpc("add_booking_document", {
      p: {
        booking_id: document.bookingId,
        kind: document.kind,
        guest_name: document.guestName,
        notes: document.notes,
        file_path: path,
        mime_type: document.file.type,
        size_bytes: String(document.file.size),
      },
    });
    if (error) {
      await bucket.remove([path]);
      throw _documentError(error);
    }
  }

  async remove(document: BookingDocument, reason: string): Promise<void> {
    const { data, error } = await this.supabase.rpc("remove_booking_document", {
      p_id: document.id,
      p_reason: reason,
    });
    if (error) throw _documentError(error);
    const path = typeof data === "string" ? data : document.filePath;
    /* The record and its history are kept. Only the file itself is deleted. */
    await this.supabase.storage.from(DOCUMENT_BUCKET).remove([path]);
  }

  /* Temporary links for viewing documents, keyed by file path. */
  async links(paths: readonly string[]): Promise<Record<string, string>> {
    if (paths.length === 0) return {};
    const { data, error } = await this.supabase.storage
      .from(DOCUMENT_BUCKET)
      .createSignedUrls([...paths], LINK_SECONDS);
    if (error) throw new Error(`Couldn't open the documents: ${error.message}`);
    const links: Record<string, string> = {};
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) links[item.path] = item.signedUrl;
    }
    return links;
  }
}
