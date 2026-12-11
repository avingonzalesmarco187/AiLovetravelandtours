import { useEffect, useMemo, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ErrorState } from "@shared/components/states/ErrorState";
import { toError } from "@shared/types/asyncState";
import { BookingDataProvider } from "./components/BookingDataProvider";
import { Layout } from "./components/Layout";
import { appBasename } from "./lib/paths";
import { BookingDetailsPage } from "./pages/BookingDetailsPage";
import { BookingFormPage } from "./pages/BookingFormPage";
import { BookingsPage } from "./pages/BookingsPage";
import { CalendarPage } from "./pages/CalendarPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ForecastPage } from "./pages/ForecastPage";
import { LoginPage } from "./pages/LoginPage";
import { SalesPinGate } from "./components/SalesPinGate";
import { SalesReportPage } from "./pages/SalesReportPage";
import { TourReportPage } from "./pages/TourReportPage";
import { VoucherPage } from "./pages/VoucherPage";
import { useServices } from "./services";

type Session =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "signed-in"; email: string }
  | { status: "error"; error: Error };

function SignedInApp({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const router = useMemo(
    () =>
      createBrowserRouter(
        [
          {
            element: <Layout email={email} onSignOut={onSignOut} />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: "calendar", element: <CalendarPage /> },
              { path: "forecast", element: <ForecastPage /> },
              { path: "bookings", element: <BookingsPage /> },
              { path: "bookings/new", element: <BookingFormPage /> },
              { path: "bookings/:reference", element: <BookingDetailsPage /> },
              { path: "bookings/:reference/edit", element: <BookingFormPage /> },
              { path: "bookings/:reference/voucher", element: <VoucherPage /> },
              { path: "reports/tours", element: <TourReportPage /> },
              {
                path: "reports/sales",
                element: (
                  <SalesPinGate>
                    <SalesReportPage />
                  </SalesPinGate>
                ),
              },
              { path: "*", element: <DashboardPage /> },
            ],
          },
        ],
        { basename: appBasename(import.meta.env.BASE_URL) },
      ),
    [email, onSignOut],
  );
  return (
    <BookingDataProvider>
      <RouterProvider router={router} />
    </BookingDataProvider>
  );
}

/* Shows the sign-in screen or the booking system, depending on whether an admin is signed in. */
export function ForecastApp() {
  const { auth } = useServices();
  const [session, setSession] = useState<Session>({ status: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    auth
      .getCurrentAdmin()
      .then(
        (admin) =>
          isCurrent &&
          setSession(
            admin ? { status: "signed-in", email: admin.email } : { status: "signed-out" },
          ),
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

  const [signOut] = useState(() => () => {
    void auth.signOut().catch(() => setSession({ status: "signed-out" }));
  });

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
      return <LoginPage onSignedIn={(email) => setSession({ status: "signed-in", email })} />;
    case "signed-in":
      return <SignedInApp email={session.email} onSignOut={signOut} />;
  }
}
