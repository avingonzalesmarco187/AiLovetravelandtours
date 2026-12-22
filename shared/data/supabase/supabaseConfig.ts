import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/* Supabase settings from .env.local or the deploy workflow. Null when they are not set. */
export interface SupabaseConfig {
  url: string;
  /*
    The public anon key. It is safe to expose in the browser because row level security protects all
    writes.
  */
  anonKey: string;
}

/* Either the settings, a message describing the problem, or missing when nothing is configured. */
export type SupabaseConfigCheck =
  | { status: "ok"; config: SupabaseConfig }
  | { status: "missing" }
  | { status: "invalid"; problem: string };

/* Spaces, line breaks and invisible characters that are often copied along with a key. */
const PASTE_NOISE = /[\s\u200B-\u200D\u2060\uFEFF]/g;

/* Handles a pasted full line, such as VITE_SUPABASE_ANON_KEY=sb_publishable_... */
const PASTED_NAME = /^[A-Z][A-Z0-9_]*=/;

function _cleanPasted(raw: string | undefined): string {
  return (raw ?? "").replace(PASTE_NOISE, "").replace(PASTED_NAME, "");
}

/* Validates the URL and key as entered. Has no side effects, so it can be unit tested. */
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
  /*
    Keys contain only letters, digits and _ - . characters. Browsers reject other characters in a
    header anyway.
  */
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

/* Settings from .env.local or the deploy workflow. */
export function readSupabaseConfigCheck(): SupabaseConfigCheck {
  return checkSupabaseConfig(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
  );
}

/*
  Valid settings or null. Invalid settings are logged and the site falls back to the built-in lists.
*/
export function readSupabaseConfig(): SupabaseConfig | null {
  const check = readSupabaseConfigCheck();
  if (check.status === "invalid") console.error(`Supabase is not used: ${check.problem}`);
  return check.status === "ok" ? check.config : null;
}

/*
  Supabase client. The website never signs in, so it does not keep a session. The dashboard does, so
  the owner stays signed in.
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

/* Maximum time visitors wait for prices and packages before Try again is shown. */
export const READ_TIMEOUT_MS = 10_000;

const OFFLINE = "Couldn't reach the database. Check your internet connection and try again.";

/* True for connection errors. Each browser words these differently. */
export function isNetworkFailure(message = ""): boolean {
  return /failed to fetch|fetch failed|networkerror|load failed|network request failed|aborted|timed out/i.test(
    message,
  );
}

/* Converts a database error into a message the owner or a visitor can act on. */
export function describeSupabaseError(error: { code?: string; message?: string }): Error {
  if (isNetworkFailure(error.message)) return new Error(OFFLINE);
  switch (error.code) {
    case "42P01":
    case "PGRST205":
      return new Error(
        "The database isn't set up yet. Run ailovecommandcenter/backend/schema.sql in Supabase (see ailovecommandcenter/backend/README.md).",
      );
    case "42501":
      return new Error("This account isn't allowed to change the website.");
    default:
      return new Error(error.message ? `The database said: ${error.message}` : OFFLINE);
  }
}
