import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status, error, refreshSession } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-page px-5 text-sm text-muted" role="status">
        Checking your session…
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-page px-5 text-center">
        <div className="max-w-md rounded-xl border border-border bg-white p-6 shadow-sm">
          <h1 className="font-heading text-lg font-bold text-ink">Could not verify your session</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button
            className="mt-5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            onClick={() => void refreshSession()}
            type="button"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
