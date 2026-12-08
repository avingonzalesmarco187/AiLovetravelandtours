/** Settings read from `.env.local` (locally) or GitHub secrets (in the deploy workflows). */
interface ImportMetaEnv {
  /** Supabase project URL, e.g. https://abcd.supabase.co. Without it the site uses its built-in lists. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase public "anon" key (not the secret service_role key). */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
