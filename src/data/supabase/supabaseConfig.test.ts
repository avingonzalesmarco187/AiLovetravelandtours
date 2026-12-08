import { describe, expect, it } from "vitest";
import { checkSupabaseConfig, describeSupabaseError, isNetworkFailure } from "./supabaseConfig";

describe("describeSupabaseError", () => {
  it("explains a missing database setup, a blocked edit and no connection", () => {
    expect(describeSupabaseError({ code: "PGRST205" }).message).toMatch(/schema\.sql/);
    expect(describeSupabaseError({ code: "42501" }).message).toMatch(/isn't allowed/);
    expect(describeSupabaseError({ message: "TypeError: Failed to fetch" }).message).toMatch(
      /internet connection/,
    );
  });

  it("passes other messages on", () => {
    expect(describeSupabaseError({ code: "23514", message: "check failed" }).message).toBe(
      "The database said: check failed",
    );
  });
});

describe("isNetworkFailure", () => {
  it("knows each browser's wording", () => {
    expect(isNetworkFailure("Failed to fetch")).toBe(true);
    expect(isNetworkFailure("NetworkError when attempting to fetch resource.")).toBe(true);
    expect(isNetworkFailure("Load failed")).toBe(true);
    expect(isNetworkFailure("AbortError: signal timed out")).toBe(true);
    expect(isNetworkFailure("duplicate key")).toBe(false);
  });
});

describe("checkSupabaseConfig", () => {
  const URL = "https://wmswijpritfikfmvrjck.supabase.co";
  const KEY = "sb_publishable_AbC123_def-456.ghiJKLmnop";

  it("accepts a normal URL and key, ignoring pasted spaces and invisible characters", () => {
    expect(checkSupabaseConfig(` ${URL}/\n`, `\u200B${KEY} `)).toEqual({
      status: "ok",
      config: { url: URL, anonKey: KEY },
    });
  });

  it("accepts a whole pasted .env line", () => {
    expect(
      checkSupabaseConfig(`NEXT_PUBLIC_SUPABASE_URL=${URL}`, `VITE_SUPABASE_ANON_KEY=${KEY}`),
    ).toEqual({ status: "ok", config: { url: URL, anonKey: KEY } });
  });

  it("is missing when nothing is set", () => {
    expect(checkSupabaseConfig(undefined, "")).toEqual({ status: "missing" });
  });

  it("explains a shortened or broken key", () => {
    const shortened = checkSupabaseConfig(URL, "sb_publishable_…");
    expect(shortened.status === "invalid" && shortened.problem).toMatch(/…/);
    const quoted = checkSupabaseConfig(URL, `“${KEY}”`);
    expect(quoted.status).toBe("invalid");
  });

  it("explains a wrong URL", () => {
    expect(checkSupabaseConfig("wmswijpritfikfmvrjck.supabase.co", KEY).status).toBe("invalid");
  });
});
