import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Supabase project settings from .env.local or the deploy workflow; null when not set. */
export interface SupabaseConfig {
  url: string;
  /** The project's public "anon" key. Safe in the browser: row-level security guards writes. */
  anonKey: string;
}

/** The settings, a sentence saying what's wrong with them, or "missing" when not set. */
export type SupabaseConfigCheck =
  | { status: "ok"; config: SupabaseConfig }
  | { status: "missing" }
  | { status: "invalid"; problem: string };

// Spaces, line breaks and invisible characters that sneak in when copying a key.
const PASTE_NOISE = /[\s\u200B-\u200D\u2060\uFEFF]/g;

// A whole .env line pasted as the value, e.g. "VITE_SUPABASE_ANON_KEY=sb_publishable_...".
const PASTED_NAME = /^[A-Z][A-Z0-9_]*=/;

function _cleanPasted(raw: string | undefined): string {
  return (raw ?? "").replace(PASTE_NOISE, "").replace(PASTED_NAME, "");
}

/** Checks the URL and key as pasted (pure, so it can be tested). */
export function checkSupabaseConfig(
  rawUrl: string | undefined,
  rawKey: string | undefined,
): SupabaseConfigCheck {
  const url = _cleanPasted(rawUrl);
  const anonKey = _cleanPasted(rawKey);
  if (!url && !anonKey) return { status: "missing" };
  if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+\/?$/i.test(url)) {
    return {
      status: "invalid",
      problem: "The Supabase URL should look like https://abcd.supabase.co (nothing else).",
    };
  }
  // Keys are plain letters, digits and _ - . (browsers refuse anything else in a header).
  if (!/^[A-Za-z0-9_.-]{20,}$/.test(anonKey)) {
    return {
      status: "invalid",
      problem: anonKey.includes("…")
        ? 'The Supabase key contains "…": paste the whole key, not the shortened one.'
        : "The Supabase key has a character that doesn't belong in a key. Copy it again from Supabase (Connect → API keys), without spaces or quotes.",
    };
  }
  return { status: "ok", config: { url: url.replace(/\/$/, ""), anonKey } };
}

/** The settings from .env.local or the deploy workflow. */
export function readSupabaseConfigCheck(): SupabaseConfigCheck {
  return checkSupabaseConfig(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
  );
}

/** Valid settings, or null. Broken settings are reported in the console; the site then uses its built-in lists. */
export function readSupabaseConfig(): SupabaseConfig | null {
  const check = readSupabaseConfigCheck();
  if (check.status === "invalid") console.error(`Supabase is not used: ${check.problem}`);
  return check.status === "ok" ? check.config : null;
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
