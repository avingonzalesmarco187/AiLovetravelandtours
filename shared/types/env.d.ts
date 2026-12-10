/* Settings from .env.local when running locally, or GitHub secrets in the deploy workflows. */
interface ImportMetaEnv {
  /*
    Supabase project URL, like https://abcd.supabase.co. Without it the site uses the built in
    lists.
  */
  readonly VITE_SUPABASE_URL?: string;
  /* Supabase public anon key. Not the secret service_role one. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
