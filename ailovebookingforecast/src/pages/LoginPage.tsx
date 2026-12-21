import { type FormEvent, useState } from "react";
import { useServices } from "@forecast/services";
import { assetUrl } from "@shared/lib/assetUrl";
import { toError } from "@shared/types/asyncState";
import { INPUT, LABEL, NOTICE_ERROR, PRIMARY_BUTTON } from "@forecast/components/styles";

export interface LoginPageProps {
  onSignedIn: (email: string) => void;
}

/* Sign-in page. Uses the same staff accounts as the AiLove Command Center. */
export function LoginPage({ onSignedIn }: LoginPageProps) {
  const { auth } = useServices();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSigningIn(true);
    setError(null);
    try {
      const admin = await auth.signIn(email, password);
      onSignedIn(admin.email);
    } catch (caught) {
      setError(toError(caught).message);
      setIsSigningIn(false);
    }
  };

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-ink p-6">
      <img
        src={assetUrl("images/destinations/kayangan-lake.jpg")}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-black/55" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-4 rounded-2xl border border-gold/40"
      />
      <form
        onSubmit={submit}
        className="relative w-full max-w-md space-y-5 rounded-3xl border border-gold/40 bg-[#14120e]/92 p-8 shadow-[0_30px_80px_rgb(0_0_0/0.6)] backdrop-blur-md"
      >
        <div className="text-center">
          <img
            src={assetUrl("images/brand/official-logo.jpg")}
            alt=""
            className="mx-auto size-16 rounded-full"
          />
          <h1 className="mt-4 font-serif text-4xl text-cream">
            AiLove <em className="text-gold">System</em>
          </h1>
          <p className="mt-2 text-sm text-muted">Sign in with your AiLove admin account.</p>
        </div>
        <label className="block">
          <span className={LABEL}>Email</span>
          <input
            type="email"
            autoComplete="username"
            required
            placeholder="you@ailovetravel.ph"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={INPUT}
          />
        </label>
        <label className="block">
          <span className={LABEL}>Password</span>
          <span className="relative block">
            <input
              type={isPasswordShown ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${INPUT} pr-16`}
            />
            <button
              type="button"
              onClick={() => setIsPasswordShown((shown) => !shown)}
              aria-pressed={isPasswordShown}
              className="absolute inset-y-0 right-2 my-auto h-7 rounded px-2 text-xs font-semibold text-gold hover:text-gold-light"
            >
              {isPasswordShown ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        {error && (
          <p role="alert" className={NOTICE_ERROR}>
            {error}
          </p>
        )}
        <button type="submit" className={`${PRIMARY_BUTTON} w-full`} disabled={isSigningIn}>
          {isSigningIn ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-xs text-muted">Coron, Palawan · Staff access only</p>
      </form>
    </main>
  );
}
