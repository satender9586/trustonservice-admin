import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "../../../services/apiClient";
import { getCurrentUser, login as loginRequest, type AuthUser } from "../api/authApi";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  status: "loading" | "authenticated" | "unauthenticated" | "error";
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkSession: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
  const [error, setError] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);
      setStatus("authenticated");
    } catch (cause) {
      setUser(null);
      setIsAuthenticated(false);
      if (cause instanceof ApiError && [401, 403].includes(cause.status ?? 0)) {
        setStatus("unauthenticated");
        return;
      }

      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Could not verify your login.");
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    const authenticatedUser = await loginRequest({ email, password });
    setUser(authenticatedUser);
    setIsAuthenticated(true);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    setStatus("unauthenticated");
  }, []);
  const value = useMemo(
    () => ({ user, isAuthenticated, status, error, login, logout, checkSession }),
    [user, isAuthenticated, status, error, login, logout, checkSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
