import { describe, expect, it } from "vitest";
import {
  checkDocumentFile,
  documentTitle,
  documentPath,
  formatFileSize,
  parseDocuments,
  scaledSize,
} from "./documents";

describe("import file", () => {
  it("accepts photos and PDFs up to 10 MB", () => {
    expect(checkDocumentFile({ type: "image/jpeg", size: 300_000 })).toBeNull();
    expect(checkDocumentFile({ type: "application/pdf", size: 300_000 })).toBeNull();
    expect(checkDocumentFile({ type: "image/heic", size: 300_000 })).toMatch(/JPG, PNG, WebP/);
    expect(checkDocumentFile({ type: "image/png", size: 0 })).toMatch(/empty/);
    expect(checkDocumentFile({ type: "image/png", size: 11 * 1024 * 1024 })).toMatch(/10 MB/);
  });

  it("stores files under the booking", () => {
    expect(documentPath("b1", "image/jpeg", "r1")).toBe("b1/r1.jpg");
    expect(documentPath("b1", "application/pdf", "r2")).toBe("b1/r2.pdf");
  });

  it("reduces large photos and keeps their shape", () => {
    expect(scaledSize(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 });
    expect(scaledSize(3000, 4000, 2000)).toEqual({ width: 1500, height: 2000 });
    expect(scaledSize(800, 600, 2000)).toEqual({ width: 800, height: 600 });
  });

  it("formats file sizes", () => {
    expect(formatFileSize(340 * 1024)).toBe("340 KB");
    expect(formatFileSize(1.25 * 1024 * 1024)).toBe("1.3 MB");
  });

  it("reads document rows safely", () => {
    const [document] = parseDocuments([
      { id: "d1", kind: "guest_id", size_bytes: "1200", removed_at: null, guest_name: "Ana" },
    ]);
    expect(document).toMatchObject({
      id: "d1",
      kind: "guest_id",
      sizeBytes: 1200,
      removedAt: null,
    });
    expect(parseDocuments([{ kind: "selfie" }])[0]?.kind).toBe("other");
    expect(parseDocuments(null)).toEqual([]);
  });
});

describe("document title", () => {
  it("uses the typed name, or the older fixed type", () => {
    expect(documentTitle({ kind: "other", notes: "Passport" })).toBe("Passport");
    expect(documentTitle({ kind: "other", notes: "" })).toBe("Other document");
    expect(documentTitle({ kind: "guest_id", notes: "Expired" })).toBe("Guest ID");
  });
});
