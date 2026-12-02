import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { customers as initialCustomers, type Customer } from "../../../services/customerService";

export type NewCustomer = Pick<Customer, "name" | "email" | "phone" | "address" | "area" | "city" | "postalCode" | "source" | "preferredContact"> & Partial<Pick<Customer, "alternatePhone" | "internalNote">>;
type CustomerDirectoryValue = { customers: Customer[]; addCustomer: (input: NewCustomer) => Customer };
const CustomerDirectory = createContext<CustomerDirectoryValue | null>(null);
const STORAGE_KEY = "haven.admin.customer-directory.v1";

function readCustomers(): Customer[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as Customer[];
    }
  } catch {
    // Fall back to the sample customer records when stored data cannot be read.
  }
  return initialCustomers;
}

export function CustomerDirectoryProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(readCustomers);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
    } catch {
      // Keep the customer directory available for this browser session.
    }
  }, [customers]);

  const value = useMemo<CustomerDirectoryValue>(() => ({
    customers,
    addCustomer: (input) => {
      const now = new Date();
      const customer: Customer = {
        ...input,
        id: `CUS-${now.getTime().toString().slice(-6)}`,
        alternatePhone: input.alternatePhone ?? "—",
        joinedAt: now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        status: "New",
        segment: "New customer",
        preferredContact: input.preferredContact || "Phone call",
        lifetimeValue: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        averageRating: 0,
        outstandingBalance: 0,
        internalNote: input.internalNote ?? "",
        upcomingBookings: [],
        serviceHistory: [],
      };
      setCustomers((current) => [customer, ...current]);
      return customer;
    },
  }), [customers]);

  return <CustomerDirectory.Provider value={value}>{children}</CustomerDirectory.Provider>;
}

export function useCustomerDirectory() {
  const context = useContext(CustomerDirectory);
  if (!context) throw new Error("useCustomerDirectory must be used within CustomerDirectoryProvider");
  return context;
}
