import { createContext, useCallback, useMemo, useState, type ReactNode } from "react";
import { login as loginRequest, type AuthUser } from "../api/authApi";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    const authenticatedUser = await loginRequest({ email, password });
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(() => setUser(null), []);
  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
