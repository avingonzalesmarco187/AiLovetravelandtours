import { NOTICE_ERROR } from "./adminStyles";

export interface SetupNeededProps {
  /* Describes the problem when the settings are present but invalid. */
  problem?: string;
}

/* Shown when the Supabase settings are missing or invalid and the dashboard cannot connect. */
export function SetupNeeded({ problem }: SetupNeededProps) {
  return (
    <main className="grid min-h-svh place-items-center bg-ink p-6">
      <div className="max-w-xl rounded-3xl border border-gold/25 bg-ink-2 p-8 text-center">
        <h1 className="font-serif text-3xl text-white">
          {problem ? "Check the Supabase settings" : "Connect Supabase first"}
        </h1>
        {problem && (
          <p role="alert" className={`mt-4 ${NOTICE_ERROR}`}>
            {problem}
          </p>
        )}
        <p className="mt-4 text-sm leading-relaxed text-parchment">
          The dashboard needs your Supabase project&apos;s <strong>URL</strong> and{" "}
          <strong>anon key</strong> as <code className="text-gold">VITE_SUPABASE_URL</code> and{" "}
          <code className="text-gold">VITE_SUPABASE_ANON_KEY</code>: in{" "}
          <code className="text-gold">.env.local</code> on your computer, and as GitHub secrets for
          the live website.
        </p>
        <p className="mt-3 text-sm text-muted">
          Step-by-step: <code className="text-gold">ailovecommandcenter/backend/README.md</code>
        </p>
      </div>
    </main>
  );
}
