import { useEffect, useState } from "react";
import type { AdminUser } from "@admin/domain/AdminRepositories";
import { ErrorState } from "@shared/components/states/ErrorState";
import { toError } from "@shared/types/asyncState";
import { useAdminServices } from "./AdminServicesContext";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdminLogin } from "./components/AdminLogin";

type Session =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "signed-in"; admin: AdminUser }
  | { status: "error"; error: Error };

/* Shows the login screen or the dashboard, depending on whether the owner is already signed in. */
export function AdminApp() {
  const { auth } = useAdminServices();
  const [session, setSession] = useState<Session>({ status: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    auth
      .getCurrentAdmin()
      .then(
        (admin) =>
          isCurrent &&
          setSession(admin ? { status: "signed-in", admin } : { status: "signed-out" }),
      )
      .catch(
        (error: unknown) => isCurrent && setSession({ status: "error", error: toError(error) }),
      );
    const stopListening = auth.onSignedOut(() => setSession({ status: "signed-out" }));
    return () => {
      isCurrent = false;
      stopListening();
    };
  }, [auth, attempt]);

  switch (session.status) {
    case "checking":
      return (
        <main className="grid min-h-svh place-items-center bg-ink" role="status">
          <span className="size-10 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
          <span className="sr-only">Checking your sign-in…</span>
        </main>
      );
    case "error":
      return (
        <main className="grid min-h-svh place-items-center bg-ink p-6">
          <ErrorState
            title="Couldn't reach the database"
            message={session.error.message}
            onRetry={() => {
              setSession({ status: "checking" });
              setAttempt((count) => count + 1);
            }}
          />
        </main>
      );
    case "signed-out":
      return <AdminLogin onSignedIn={(admin) => setSession({ status: "signed-in", admin })} />;
    case "signed-in":
      return <AdminDashboard admin={session.admin} />;
  }
}
