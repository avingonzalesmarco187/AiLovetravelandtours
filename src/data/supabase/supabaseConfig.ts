import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Supabase project settings from .env.local or the deploy workflow; null when not set. */
export interface SupabaseConfig {
  url: string;
  /** The project's public "anon" key. Safe in the browser: row-level security guards writes. */
  anonKey: string;
}

export function readSupabaseConfig(): SupabaseConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  return url && anonKey ? { url, anonKey } : null;
}

/**
 * A Supabase client. The public website never signs in (`keepSession: false`); the admin
 * dashboard keeps its session so the owner stays signed in between visits.
 */
export function createSupabase(config: SupabaseConfig, keepSession: boolean): SupabaseClient {
  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: keepSession,
      autoRefreshToken: keepSession,
      detectSessionInUrl: false,
      storageKey: "ailove-admin-session",
    },
  });
}

/** Visitors wait at most this long for prices and packages before seeing "Try again". */
export const READ_TIMEOUT_MS = 10_000;

const OFFLINE = "Couldn't reach the database. Check your internet connection and try again.";

/** True for "no connection" failures (browsers word them differently). */
export function isNetworkFailure(message = ""): boolean {
  return /failed to fetch|fetch failed|networkerror|load failed|network request failed|aborted|timed out/i.test(
    message,
  );
}

/** A database error as a sentence the owner or a visitor can act on. */
export function describeSupabaseError(error: { code?: string; message?: string }): Error {
  if (isNetworkFailure(error.message)) return new Error(OFFLINE);
  switch (error.code) {
    case "42P01":
    case "PGRST205":
      return new Error(
        "The database isn't set up yet. Run admin-backend/schema.sql in Supabase (see admin-backend/README.md).",
      );
    case "42501":
      return new Error("This account isn't allowed to change the website.");
    default:
      return new Error(error.message ? `The database said: ${error.message}` : OFFLINE);
  }
}
