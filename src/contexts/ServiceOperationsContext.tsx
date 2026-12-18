import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Booking } from "../features/bookings/types/booking";
import { initialComplaints, initialJobs, type Complaint, type ComplaintStatus, type Job, type JobStatus } from "../services/operationsService";

type NewComplaint = Pick<Complaint, "bookingId" | "jobId" | "customerId" | "customerName" | "serviceName" | "category" | "title" | "description" | "severity">;
type OperationsValue = {
  jobs: Job[];
  complaints: Complaint[];
  createJobFromBooking: (booking: Booking) => Job;
  updateJob: (id: string, changes: Partial<Job>, actor: string, label: string, note: string) => void;
  createComplaint: (input: NewComplaint) => Complaint;
  updateComplaint: (id: string, changes: Partial<Complaint>, actor: string, label: string, note: string) => void;
};

const OperationsContext = createContext<OperationsValue | null>(null);
const STORAGE_KEY = "haven.admin.service-operations.v1";

function readOperations() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 2 && Array.isArray(parsed[0]) && Array.isArray(parsed[1])) return { jobs: parsed[0] as Job[], complaints: parsed[1] as Complaint[] };
    }
  } catch {
    // Invalid local data falls back to the service operations sample records.
  }
  return { jobs: initialJobs, complaints: initialComplaints };
}

function timestamp() {
  return new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export function ServiceOperationsProvider({ children }: { children: ReactNode }) {
  const [operations, setOperations] = useState(readOperations);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([operations.jobs, operations.complaints]));
    } catch {
      // Service operations remain usable for the current browser session.
    }
  }, [operations]);

  const value = useMemo<OperationsValue>(() => ({
    ...operations,
    createJobFromBooking: (booking) => {
      const existing = operations.jobs.find((job) => job.bookingId === booking.id);
      if (existing) return existing;
      const id = `JB-${Date.now().toString().slice(-6)}`;
      const created: Job = { id, bookingId: booking.id, customerId: booking.customerId, customerName: booking.customerName, serviceName: booking.serviceName, category: booking.category, scheduledAt: booking.scheduledAt, address: `${booking.address}, ${booking.area}, ${booking.city}`, employeeId: booking.assignedEmployeeId, status: "Scheduled", priority: booking.priority, workNotes: booking.customerNotes, createdAt: timestamp(), events: [{ id: `event-${Date.now()}`, at: timestamp(), actor: "Aarav Mehta", label: "Job created", note: `Created from booking ${booking.id}${booking.assignedEmployeeId ? " with its employee assignment" : ""}.` }] };
      setOperations((current) => ({ ...current, jobs: [created, ...current.jobs] }));
      return created;
    },
    updateJob: (id, changes, actor, label, note) => setOperations((current) => ({ ...current, jobs: current.jobs.map((job) => job.id === id ? { ...job, ...changes, events: [{ id: `event-${Date.now()}`, at: timestamp(), actor, label, note }, ...job.events] } : job) })),
    createComplaint: (input) => {
      const id = `CP-${Date.now().toString().slice(-6)}`;
      const created: Complaint = { ...input, id, status: "Open", assignedEmployeeId: "", createdAt: timestamp(), resolution: "", events: [{ id: `event-${Date.now()}`, at: timestamp(), actor: "Aarav Mehta", label: "Complaint opened", note: input.bookingId ? `Linked to booking ${input.bookingId}.` : "Complaint recorded without a linked booking." }] };
      setOperations((current) => ({ ...current, complaints: [created, ...current.complaints] }));
      return created;
    },
    updateComplaint: (id, changes, actor, label, note) => setOperations((current) => ({ ...current, complaints: current.complaints.map((complaint) => complaint.id === id ? { ...complaint, ...changes, events: [{ id: `event-${Date.now()}`, at: timestamp(), actor, label, note }, ...complaint.events] } : complaint) })),
  }), [operations]);

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
}

export function useServiceOperations() {
  const context = useContext(OperationsContext);
  if (!context) throw new Error("useServiceOperations must be used within ServiceOperationsProvider");
  return context;
}

export type { ComplaintStatus, JobStatus };
