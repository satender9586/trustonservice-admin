import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCustomers } from "../api/customerApi";
import type { ApiCustomer } from "../types/customer";
import type { Customer } from "../../../services/customerService";

type CustomerDirectoryValue = {
  customers: Customer[];
  isLoading: boolean;
  error: string | null;
  reloadCustomers: () => Promise<void>;
};

const CustomerDirectory = createContext<CustomerDirectoryValue | null>(null);

function text(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function mapCustomerAddress(value: unknown) {
  const address = Array.isArray(value) ? value[0] : value;
  if (typeof address === "string") return { address, area: "—", city: "—", postalCode: "" };
  if (!address || typeof address !== "object") return { address: "—", area: "—", city: "—", postalCode: "" };

  const record = address as Record<string, unknown>;
  return {
    address: text(record, "address") || text(record, "line1") || text(record, "addressLine1") || "—",
    area: text(record, "area") || "—",
    city: text(record, "city") || "—",
    postalCode: text(record, "postalCode") || text(record, "postal_code"),
  };
}

function formatJoinedDate(value: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function toCustomer(record: ApiCustomer): Customer {
  const location = mapCustomerAddress(record.address);
  const name = [record.firstName, record.lastname].filter(Boolean).join(" ") || "Unnamed customer";
  const bookingCount = record.metrics.bookings;

  return {
    id: record.id,
    name,
    firstName: record.firstName,
    lastname: record.lastname,
    customerNumber: record.customerNumber,
    email: record.email,
    phone: record.phone,
    alternatePhone: "—",
    joinedAt: formatJoinedDate(record.createdAt),
    status: record.isActive ? "Active" : "Inactive",
    segment: bookingCount > 0 ? "Regular" : "New customer",
    source: record.source || "Unknown",
    preferredContact: "Not specified",
    ...location,
    lifetimeValue: record.metrics.totalSpent,
    completedBookings: 0,
    bookingCount,
    cancelledBookings: 0,
    averageRating: record.metrics.averageRating ?? 0,
    outstandingBalance: record.metrics.outstanding,
    internalNote: "",
    upcomingBookings: [],
    serviceHistory: [],
  };
}

export function CustomerDirectoryProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadCustomers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const records = await getCustomers();
      setCustomers(records.map(toCustomer));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load customers.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadCustomers();
  }, [reloadCustomers]);

  const value = useMemo<CustomerDirectoryValue>(() => ({
    customers,
    isLoading,
    error,
    reloadCustomers,
  }), [customers, isLoading, error, reloadCustomers]);

  return <CustomerDirectory.Provider value={value}>{children}</CustomerDirectory.Provider>;
}

export function useCustomerDirectory() {
  const context = useContext(CustomerDirectory);
  if (!context) throw new Error("useCustomerDirectory must be used within CustomerDirectoryProvider");
  return context;
}
