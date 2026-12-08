import { describe, expect, it } from "vitest";
import { describeSupabaseError, isNetworkFailure } from "./supabaseConfig";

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
