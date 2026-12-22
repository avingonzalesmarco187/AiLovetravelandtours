import { type FormEvent, useId, useState } from "react";
import type { AdminUser } from "@admin/domain/AdminRepositories";
import { assetUrl } from "@shared/lib/assetUrl";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "@admin/AdminServicesContext";
import { AdminNotice, type Notice } from "./AdminNotice";
import { CcIcon } from "./command-center/CcIcon";
import { LoginBackdrop } from "./animations/LoginBackdrop";

export interface AdminLoginProps {
  onSignedIn: (admin: AdminUser) => void;
}

const INPUT =
  "min-h-12 w-full rounded-xl border border-gold/30 bg-[#0b0a08] px-4 text-sm text-cream placeholder:text-muted/70 focus:border-gold focus:shadow-[0_0_0_3px_rgb(212_175_55/0.18)] focus:outline-none lg:bg-[#0b0a08]";

/* Staff sign-in with email and password: a Coron photo on the left, the form on the right. */
export function AdminLogin({ onSignedIn }: AdminLoginProps) {
  const { auth } = useAdminServices();
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isForgotShown, setIsForgotShown] = useState(false);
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
    <main className="min-h-svh bg-ink lg:grid lg:grid-cols-2">
      {/* Brand photo, desktop only */}
      <section className="relative hidden overflow-hidden lg:block">
        <img
          src={assetUrl("images/destinations/kayangan-lake.jpg")}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-ink/40" />
        <div className="relative flex h-full flex-col justify-between px-[12%] py-24">
          <div>
            <p className="font-serif text-7xl font-bold text-gold-soft">AiLove</p>
            <p className="mt-2 text-sm tracking-[0.2em] text-cream uppercase">
              Travel &amp; Tours · Coron, Palawan
            </p>
          </div>
          <div className="pb-24">
            <p className="text-sm font-semibold tracking-[0.3em] text-gold uppercase">
              Command Center
            </p>
            <p className="mt-6 font-serif text-6xl leading-[1.1] text-cream">
              Manage your website
              <br />
              in one place
            </p>
          </div>
        </div>
      </section>

      <section className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#050403] px-6 py-12">
        <LoginBackdrop />
        <div className="relative w-full max-w-sm lg:max-w-[25rem] lg:rounded-3xl lg:border lg:border-gold/25 lg:bg-[#14120e]/90 lg:p-10 lg:shadow-[0_30px_80px_rgb(0_0_0/0.6)] lg:backdrop-blur-md">
          <div className="mb-14 text-center lg:hidden">
            <p className="font-serif text-4xl font-bold text-gold-soft">AiLove</p>
            <p className="mt-2 text-[0.65rem] tracking-[0.2em] text-cream uppercase">
              Travel &amp; Tours
            </p>
          </div>

          <p className="hidden text-xs font-semibold tracking-[0.2em] text-gold uppercase lg:block">
            Staff sign-in
          </p>
          <h1 className="text-center font-serif text-4xl text-cream lg:mt-3 lg:text-left lg:text-5xl">
            Welcome back
          </h1>
          <p className="mt-3 text-center text-sm text-muted lg:mt-5 lg:text-left lg:text-base">
            <span className="lg:hidden">Sign in to the Command Center</span>
            <span className="hidden lg:inline">Sign in to manage AiLove&apos;s website.</span>
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label htmlFor={`${id}-email`} className="mb-2 block text-sm text-cream">
                Email
              </label>
              <input
                id={`${id}-email`}
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor={`${id}-password`} className="mb-2 block text-sm text-cream">
                Password
              </label>
              <div className="relative">
                <input
                  id={`${id}-password`}
                  type={isPasswordShown ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${INPUT} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordShown((shown) => !shown)}
                  aria-label={isPasswordShown ? "Hide password" : "Show password"}
                  aria-pressed={isPasswordShown}
                  title={isPasswordShown ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2 my-auto grid size-9 place-items-center rounded-full text-gold transition-colors hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <CcIcon name={isPasswordShown ? "eyeOff" : "eye"} className="size-5" />
                </button>
              </div>
              <div className="mt-2 text-right">
                <button
                  type="button"
                  onClick={() => setIsForgotShown((shown) => !shown)}
                  aria-expanded={isForgotShown}
                  className="rounded text-xs font-semibold text-gold hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold"
                >
                  Forgot password?
                </button>
              </div>
              {isForgotShown && (
                <p className="mt-2 rounded-xl border border-gold/20 bg-gold/6 px-3 py-2 text-xs text-parchment">
                  Ask one of the account owners to reset your password for you.
                </p>
              )}
            </div>

            <AdminNotice notice={notice} />

            <button
              type="submit"
              disabled={isSigningIn}
              className="min-h-12 w-full rounded-full bg-linear-90 from-gold-light/90 via-gold-soft to-gold text-base font-semibold text-ink shadow-[0_8px_28px_rgb(212_175_55/0.25)] transition-[translate] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
            >
              {isSigningIn ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-10 text-center text-xs text-muted lg:mt-6">
            Only staff accounts can sign in. Every change goes live on the website.
          </p>
        </div>
      </section>
    </main>
  );
}
