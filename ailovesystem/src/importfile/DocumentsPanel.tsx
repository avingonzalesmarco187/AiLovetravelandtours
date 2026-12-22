import { useCallback, useEffect, useState } from "react";
import { ReasonDialog } from "@forecast/components/ReasonDialog";
import { NOTICE_ERROR, PANEL, PANEL_TITLE, SMALL_BUTTON } from "@forecast/components/styles";
import type { Booking } from "@forecast/domain/types";
import { formatDateTime } from "@forecast/lib/dates";
import { useServices } from "@forecast/services";
import { Modal } from "@shared/components/ui/Modal";
import { toError } from "@shared/types/asyncState";
import { type BookingDocument, documentTitle, formatFileSize } from "./documents";
import { ImportFileDialog } from "./ImportFileDialog";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; documents: BookingDocument[]; links: Record<string, string> };

/*
  The Import file section of the booking page. Lists the guest IDs and receipts attached to the
  booking and opens them in a viewer. Files are loaded through temporary private links.
*/
export function DocumentsPanel({ booking }: { booking: Booking }) {
  const { documents: store } = useServices();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [isScanning, setIsScanning] = useState(false);
  const [removing, setRemoving] = useState<BookingDocument | null>(null);
  const [showRemoved, setShowRemoved] = useState(false);
  const [viewing, setViewing] = useState<BookingDocument | null>(null);

  const load = useCallback(async () => {
    try {
      const documents = await store.list(booking.id);
      const links = await store.links(
        documents.filter((document) => !document.removedAt).map((document) => document.filePath),
      );
      setState({ status: "ready", documents, links });
    } catch (error) {
      setState({ status: "error", message: toError(error).message });
    }
  }, [store, booking.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const all = state.status === "ready" ? state.documents : [];
  const active = all.filter((document) => !document.removedAt);
  const removed = all.filter((document) => document.removedAt);

  return (
    <section className={PANEL}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className={PANEL_TITLE}>Import file</h2>
        <button
          type="button"
          className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-gold-light"
          onClick={() => setIsScanning(true)}
        >
          + Import file
        </button>
      </div>

      {state.status === "loading" && <p className="text-sm text-muted">Loading documents…</p>}
      {state.status === "error" && (
        <div>
          <p role="alert" className={NOTICE_ERROR}>
            {state.message}
          </p>
          <button type="button" className={`${SMALL_BUTTON} mt-2`} onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}
      {state.status === "ready" && active.length === 0 && (
        <p className="text-sm text-muted">
          No documents yet. Scan guest IDs, payment receipts and incidental receipts here.
        </p>
      )}

      {state.status === "ready" && active.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {active.map((document) => {
            const link = state.links[document.filePath];
            const isImage = document.mimeType.startsWith("image/");
            return (
              <li
                key={document.id}
                className="flex flex-col overflow-hidden rounded-xl bg-[#0d0c09]"
              >
                <button
                  type="button"
                  onClick={() => setViewing(document)}
                  className="block h-32 w-full shrink-0 overflow-hidden bg-black/30"
                  aria-label={`Open ${documentTitle(document)}`}
                >
                  {isImage && link ? (
                    <img
                      src={link}
                      alt={documentTitle(document)}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-3xl" aria-hidden>
                      📄
                    </span>
                  )}
                </button>
                <div className="flex flex-1 flex-col gap-0.5 p-3 text-xs">
                  <p className="text-sm font-semibold text-cream">
                    {documentTitle(document)}
                    {document.guestName && (
                      <span className="font-normal text-parchment"> · {document.guestName}</span>
                    )}
                  </p>
                  {document.kind !== "other" && document.notes && (
                    <p className="text-parchment">{document.notes}</p>
                  )}
                  <p className="text-muted">
                    {formatDateTime(document.uploadedAt)} · {document.uploadedBy || "Staff"}
                  </p>
                  <p className="text-muted">{formatFileSize(document.sizeBytes)}</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      className={SMALL_BUTTON}
                      onClick={() => setViewing(document)}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className={SMALL_BUTTON}
                      onClick={() => setRemoving(document)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {removed.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            className="text-xs text-gold hover:underline"
            onClick={() => setShowRemoved((value) => !value)}
          >
            {showRemoved ? "Hide" : "Show"} removed documents ({removed.length})
          </button>
          {showRemoved && (
            <ul className="mt-2 space-y-1 text-xs text-muted">
              {removed.map((document) => (
                <li key={document.id}>
                  <span className="line-through">
                    {documentTitle(document)}
                    {document.guestName && ` · ${document.guestName}`}
                  </span>{" "}
                  removed {formatDateTime(document.removedAt)} by {document.removedBy || "Staff"}
                  {document.removeReason && ` · Reason: ${document.removeReason}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {isScanning && (
        <ImportFileDialog
          booking={booking}
          onClose={() => setIsScanning(false)}
          onAdded={() => void load()}
        />
      )}
      {viewing && state.status === "ready" && (
        <Modal
          isOpen
          wide
          onClose={() => setViewing(null)}
          title={documentTitle(viewing)}
          subtitle={`${formatDateTime(viewing.uploadedAt)} · ${formatFileSize(viewing.sizeBytes)}`}
        >
          {!state.links[viewing.filePath] ? (
            <p className="text-sm text-muted">
              This file could not be loaded. Close and try again.
            </p>
          ) : viewing.mimeType.startsWith("image/") ? (
            <img
              src={state.links[viewing.filePath]}
              alt={documentTitle(viewing)}
              className="mx-auto max-h-[75dvh] w-auto max-w-full rounded-lg object-contain"
            />
          ) : (
            <iframe
              src={state.links[viewing.filePath]}
              title={documentTitle(viewing)}
              className="h-[75dvh] w-full rounded-lg bg-white"
            />
          )}
        </Modal>
      )}
      {removing && (
        <ReasonDialog
          title="Remove document"
          subtitle={`${documentTitle(removing)}${removing.guestName ? ` · ${removing.guestName}` : ""}`}
          message="The file is deleted. A record of it stays in the booking history."
          confirmLabel="Remove document"
          onConfirm={async (reason) => {
            await store.remove(removing, reason);
            await load();
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </section>
  );
}
