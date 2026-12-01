import { createContext, useContext, useState, type ReactNode } from "react";

export type PageKey =
  | "dashboard" | "customers" | "crm" | "services" | "bookings" | "jobs"
  | "employees" | "complaints" | "reviews" | "finance" | "reports" | "settings";

type AppContextValue = {
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return <AppContext.Provider value={{ mobileNavOpen, setMobileNavOpen }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
