/*
  Settings from .env.local during local development, or from GitHub secrets in the deploy workflows.
*/
interface ImportMetaEnv {
  /*
    Supabase project URL, for example https://abcd.supabase.co. Without it the site uses the
    built-in lists.
  */
  readonly VITE_SUPABASE_URL?: string;
  /* Supabase public anon key. Never the secret service_role key. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
