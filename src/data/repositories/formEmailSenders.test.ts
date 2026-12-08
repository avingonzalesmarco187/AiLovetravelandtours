import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createOwnBackendSender,
  type FormEmailSender,
  firstWorkingSender,
} from "./formEmailSenders";

const FIELDS = [["Name", "Ana"]] as const;

describe("firstWorkingSender", () => {
  it("uses the next service when one is down", async () => {
    const down: FormEmailSender = vi.fn(() => Promise.reject(new Error("521")));
    const up: FormEmailSender = vi.fn(() => Promise.resolve());
    await firstWorkingSender([down, up])("Subject", FIELDS);
    expect(down).toHaveBeenCalledOnce();
    expect(up).toHaveBeenCalledWith("Subject", FIELDS);
  });

  it("stops at the first service that works", async () => {
    const up: FormEmailSender = vi.fn(() => Promise.resolve());
    const backup: FormEmailSender = vi.fn(() => Promise.resolve());
    await firstWorkingSender([up, backup])("Subject", FIELDS);
    expect(backup).not.toHaveBeenCalled();
  });

  it("fails with the last error when every service fails", async () => {
    const send = firstWorkingSender([
      () => Promise.reject(new Error("first")),
      () => Promise.reject(new Error("second")),
    ]);
    await expect(send("Subject", FIELDS)).rejects.toThrow("second");
    await expect(firstWorkingSender([])("Subject", FIELDS)).rejects.toThrow();
  });
});

describe("createOwnBackendSender", () => {
  afterEach(() => vi.unstubAllGlobals());

  const answer = (body: string, status = 200) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(body, { status }))),
    );

  it("posts the subject and fields and accepts an explicit success", async () => {
    answer(JSON.stringify({ success: true }));
    await createOwnBackendSender("/api/send-form.php")("Subject", FIELDS);
    const [url, init] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(url).toBe("/api/send-form.php");
    expect(JSON.parse(String(init?.body))).toEqual({
      subject: "Subject",
      fields: [["Name", "Ana"]],
      botcheck: "",
    });
  });

  it("treats an HTML page (no PHP on this host) as a failure", async () => {
    answer("<!doctype html><title>AiLove</title>");
    await expect(createOwnBackendSender("/api/send-form.php")("Subject", FIELDS)).rejects.toThrow();
  });

  it("passes on the server's reason when it refuses", async () => {
    answer(JSON.stringify({ success: false, message: "Too many messages." }), 429);
    await expect(createOwnBackendSender("/api/send-form.php")("Subject", FIELDS)).rejects.toThrow(
      "Too many messages.",
    );
  });
});
