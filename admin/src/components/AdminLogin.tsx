import { type FormEvent, useState } from "react";
import type { AdminUser } from "@/domain/repositories/AdminRepositories";
import { assetUrl } from "@/lib/assetUrl";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { FIELD_INPUT, FormField } from "@/presentation/components/ui/FormField";
import { toError } from "@/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { AdminNotice, type Notice } from "./AdminNotice";

export interface AdminLoginProps {
  onSignedIn: (admin: AdminUser) => void;
}

/** Email + password sign-in for the owner. */
export function AdminLogin({ onSignedIn }: AdminLoginProps) {
  const { auth } = useAdminServices();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSigningIn(true);
    setNotice(null);
    try {
      onSignedIn(await auth.signIn(email, password));
    } catch (error) {
      setNotice({ kind: "error", text: toError(error).message });
      setIsSigningIn(false);
    }
  };

  return (
    <main className="grid min-h-svh place-items-center bg-ink bg-[radial-gradient(circle_at_top,rgb(212_175_55/0.12),transparent_60%)] p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-5 rounded-3xl border border-gold/25 bg-ink-2/90 p-8 shadow-[0_30px_80px_rgb(0_0_0/0.5)]"
      >
        <div className="text-center">
          <img
            src={assetUrl("images/brand/official-logo.jpg")}
            alt=""
            className="mx-auto size-16 rounded-full"
          />
          <h1 className="mt-4 font-serif text-3xl text-white">
            Admin <em className="text-gold-gradient">dashboard</em>
          </h1>
          <p className="mt-2 text-sm text-muted">AiLove Travel and Tours</p>
        </div>

        <FormField label="Email" isRequired>
          {({ id, invalidClass }) => (
            <input
              id={id}
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`${FIELD_INPUT} ${invalidClass}`}
            />
          )}
        </FormField>
        <FormField label="Password" isRequired>
          {({ id, invalidClass }) => (
            <div className="relative">
              <input
                id={id}
                type={isPasswordShown ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${FIELD_INPUT} ${invalidClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setIsPasswordShown((shown) => !shown)}
                aria-label={isPasswordShown ? "Hide password" : "Show password"}
                aria-pressed={isPasswordShown}
                title={isPasswordShown ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-lg text-muted transition-colors hover:text-gold focus-visible:text-gold focus-visible:outline-2 focus-visible:outline-gold"
              >
                <EyeIcon isCrossed={isPasswordShown} />
              </button>
            </div>
          )}
        </FormField>

        <AdminNotice notice={notice} />

        <AppButton type="submit" loading={isSigningIn} className="w-full">
          Sign in
        </AppButton>
      </form>
    </main>
  );
}

/** An eye, crossed out when the password is visible (click to hide it again). */
function EyeIcon({ isCrossed }: { isCrossed: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {isCrossed && <path d="M4 4l16 16" />}
    </svg>
  );
}
